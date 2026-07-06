import { prisma } from "../../config/prisma.js";
import { stripe } from "../../config/stripe.js";
import { env } from "../../config/env.js";
import { AppError, NotFoundError } from "../../shared/errors.js";

export const createPaymentIntent = async (userId: number, consultationId: number) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: {
      expert: { include: { user: true } },
      seeker: true,
    },
  });

  if (!consultation) throw new NotFoundError("Consultation");
  if (consultation.seekerId !== userId) {
    throw new AppError("Not authorized", 403);
  }

  if (consultation.stripePaymentIntentId) {
    return { paymentIntentId: consultation.stripePaymentIntentId, amount: consultation.price };
  }

  const expertUser = await prisma.user.findUnique({
    where: { id: consultation.expert.userId },
  });
  if (!expertUser) throw new NotFoundError("Expert user");

  const commission = consultation.price * env.PLATFORM_COMMISSION_RATE;

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(consultation.price * 100),
      currency: "usd",
      capture_method: "manual",
      metadata: {
        consultationId: String(consultation.id),
        expertId: String(consultation.expertId),
        seekerId: String(consultation.seekerId),
      },
    });

    await prisma.consultation.update({
      where: { id: consultationId },
      data: {
        stripePaymentIntentId: paymentIntent.id,
        commission,
      },
    });

    await prisma.payment.create({
      data: {
        consultationId,
        amount: consultation.price,
        commission,
        commissionRate: env.PLATFORM_COMMISSION_RATE,
        netAmount: consultation.price - commission,
        stripePaymentIntentId: paymentIntent.id,
        status: "PRE_AUTHORIZED",
      },
    });

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amount: consultation.price,
    };
  } catch (error: any) {
    throw new AppError(`Stripe error: ${error.message}`, 500);
  }
};

export const confirmPayment = async (userId: number, paymentIntentId: string) => {
  const consultation = await prisma.consultation.findFirst({
    where: {
      stripePaymentIntentId: paymentIntentId,
      seekerId: userId,
    },
  });

  if (!consultation) throw new NotFoundError("Consultation");

  const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

  if (paymentIntent.status === "requires_capture") {
    return { status: "PRE_AUTHORIZED", message: "Payment pre-authorized successfully" };
  }

  throw new AppError(`Payment status: ${paymentIntent.status}`, 400);
};

export const capturePayment = async (consultationId: number) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: consultationId },
    include: { payment: true, expert: { include: { user: true } } },
  });

  if (!consultation || !consultation.stripePaymentIntentId) {
    throw new NotFoundError("Payment intent");
  }

  try {
    const paymentIntent = await stripe.paymentIntents.capture(
      consultation.stripePaymentIntentId
    );

    // Transfer to expert's Stripe Connect account
    if (consultation.payment) {
      const netAmount = Math.round((consultation.payment.netAmount) * 100);
      if (netAmount > 0) {
        try {
          const transfer = await stripe.transfers.create({
            amount: netAmount,
            currency: "usd",
            destination: consultation.expert.user.id.toString(),
            transfer_group: `consultation_${consultationId}`,
          });

          await prisma.payment.update({
            where: { consultationId },
            data: {
              status: "CAPTURED",
              stripeTransferId: transfer.id,
              paidAt: new Date(),
            },
          });

          await prisma.consultation.update({
            where: { id: consultationId },
            data: { stripeTransferId: transfer.id },
          });
        } catch (transferError: any) {
          console.error("Transfer failed:", transferError);
          // Payment is captured but transfer failed - handle manually
        }
      }
    }

    return paymentIntent;
  } catch (error: any) {
    throw new AppError(`Capture failed: ${error.message}`, 500);
  }
};

export const refundPayment = async (consultationId: number, amount?: number) => {
  const payment = await prisma.payment.findUnique({
    where: { consultationId },
  });

  if (!payment || !payment.stripePaymentIntentId) {
    throw new NotFoundError("Payment");
  }

  try {
    const refund = await stripe.refunds.create({
      payment_intent: payment.stripePaymentIntentId,
      amount: amount ? Math.round(amount * 100) : undefined,
    });

    const refundAmount = amount || payment.amount;
    const isPartial = refundAmount < payment.amount;

    await prisma.payment.update({
      where: { consultationId },
      data: {
        status: isPartial ? "PARTIALLY_REFUNDED" : "REFUNDED",
        refundAmount,
        refundReason: "Consultation cancelled",
      },
    });

    return refund;
  } catch (error: any) {
    throw new AppError(`Refund failed: ${error.message}`, 500);
  }
};

export const createAccountLink = async (userId: number) => {
  const expert = await prisma.expertProfile.findUnique({
    where: { userId },
    include: { user: true },
  });

  if (!expert) throw new NotFoundError("Expert profile");

  try {
    const account = await stripe.accounts.create({
      type: "express",
      country: "US",
      email: expert.user.email,
      capabilities: {
        transfers: { requested: true },
      },
    });

    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: `${env.APP_URL}/stripe-refresh`,
      return_url: `${env.APP_URL}/stripe-return`,
      type: "account_onboarding",
    });

    return { url: accountLink.url, accountId: account.id };
  } catch (error: any) {
    throw new AppError(`Stripe Connect error: ${error.message}`, 500);
  }
};

export const getAccountStatus = async (userId: number) => {
  // In production, return the Stripe account status
  return { status: "not_connected" };
};

export const getPaymentHistory = async (userId: number) => {
  const payments = await prisma.payment.findMany({
    where: {
      consultation: {
        OR: [
          { seekerId: userId },
          { expert: { userId } },
        ],
      },
    },
    include: {
      consultation: {
        include: {
          seeker: { select: { name: true } },
          expert: { include: { user: { select: { name: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return payments;
};

export const handleWebhook = async (body: any, signature: string) => {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    console.log("Webhook received (no verification):", body.type);
    return { handled: true };
  }

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      env.STRIPE_WEBHOOK_SECRET
    );

    switch (event.type) {
      case "payment_intent.succeeded":
        console.log("Payment succeeded:", event.data.object.id);
        break;
      case "payment_intent.payment_failed":
        console.log("Payment failed:", event.data.object.id);
        break;
    }

    return { handled: true, event: event.type };
  } catch (error: any) {
    throw new AppError(`Webhook error: ${error.message}`, 400);
  }
};
