import { prisma } from "../../config/prisma.js";
import { AppError, NotFoundError, ForbiddenError } from "../../shared/errors.js";

export const createReview = async (
  userId: number,
  data: { consultationId: number; rating: number; description?: string }
) => {
  const consultation = await prisma.consultation.findUnique({
    where: { id: data.consultationId },
  });

  if (!consultation) throw new NotFoundError("Consultation");
  if (consultation.seekerId !== userId) {
    throw new ForbiddenError("Only the seeker can review this consultation");
  }
  if (consultation.status !== "COMPLETED") {
    throw new AppError("Can only review completed consultations", 400);
  }

  const existing = await prisma.review.findUnique({
    where: { consultationId: data.consultationId },
  });
  if (existing) {
    throw new AppError("Already reviewed this consultation", 409);
  }

  const review = await prisma.review.create({
    data: {
      consultationId: data.consultationId,
      seekerId: userId,
      expertId: consultation.expertId,
      rating: data.rating,
      description: data.description,
    },
  });

  const reviews = await prisma.review.aggregate({
    where: { expertId: consultation.expertId },
    _avg: { rating: true },
    _count: true,
  });

  await prisma.expertProfile.update({
    where: { id: consultation.expertId },
    data: {
      rating: reviews._avg.rating || 0,
      totalReviews: reviews._count,
    },
  });

  return review;
};

export const flagReview = async (reviewId: number) => {
  const review = await prisma.review.update({
    where: { id: reviewId },
    data: { isFlagged: true },
  });
  return review;
};
