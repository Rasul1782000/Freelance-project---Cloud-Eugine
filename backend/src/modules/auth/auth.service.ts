import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { prisma } from "../../config/prisma.js";
import { env } from "../../config/env.js";
import { AppError, ConflictError, UnauthorizedError } from "../../shared/errors.js";
import { sendEmail } from "../../shared/email.js";

const generateTokens = (userId: number, email: string, role: string) => {
  const accessToken = jwt.sign(
    { userId, email, role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as any }
  );

  const refreshToken = jwt.sign(
    { userId, email, role },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN as any }
  );

  return { accessToken, refreshToken };
};

export const register = async (data: {
  email: string;
  password: string;
  name: string;
  role: string;
  accessCode?: string;
}) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new ConflictError("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);
  const verificationToken = crypto.randomBytes(32).toString("hex");

  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashedPassword,
      name: data.name,
      role: data.role,
      accessCode: data.accessCode,
      emailVerificationToken: verificationToken,
    },
    select: { id: true, email: true, name: true, role: true },
  });

  const verificationUrl = `${env.APP_URL}/verify-email/${verificationToken}`;
  await sendEmail({
    to: data.email,
    subject: "Verify your email",
    html: `<p>Click <a href="${verificationUrl}">here</a> to verify your email.</p>`,
  });

  const tokens = generateTokens(user.id, user.email, user.role);

  return { user, ...tokens };
};

export const login = async (data: { email: string; password: string }) => {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }

  if (!user.isActive) {
    throw new UnauthorizedError("Account is deactivated");
  }

  const isValid = await bcrypt.compare(data.password, user.password);
  if (!isValid) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const tokens = generateTokens(user.id, user.email, user.role);

  return {
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
    ...tokens,
  };
};

export const socialLogin = async (provider: string, token: string) => {
  // In production, verify the token with Google/Apple
  // For MVP, create or find user by email extracted from token
  throw new AppError(`${provider} login not yet configured`, 501);
};

export const forgotPassword = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;

  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetExpires = new Date(Date.now() + 3600000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetPasswordToken: resetToken,
      resetPasswordExpires: resetExpires,
    },
  });

  const resetUrl = `${env.APP_URL}/reset-password/${resetToken}`;
  await sendEmail({
    to: email,
    subject: "Password Reset",
    html: `<p>Click <a href="${resetUrl}">here</a> to reset your password.</p>`,
  });
};

export const resetPassword = async (token: string, newPassword: string) => {
  const user = await prisma.user.findFirst({
    where: {
      resetPasswordToken: token,
      resetPasswordExpires: { gt: new Date() },
    },
  });

  if (!user) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    },
  });

  return { message: "Password reset successfully" };
};

export const verifyEmail = async (token: string) => {
  const user = await prisma.user.findFirst({
    where: { emailVerificationToken: token },
  });

  if (!user) {
    throw new AppError("Invalid verification token", 400);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      isVerified: true,
      emailVerifiedAt: new Date(),
      emailVerificationToken: null,
    },
  });

  return { message: "Email verified successfully" };
};

export const getCurrentUser = async (userId: number) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isVerified: true,
      timezone: true,
      phone: true,
      avatar: true,
      bio: true,
      expertProfile: {
        select: {
          id: true,
          bio: true,
          rating: true,
          totalReviews: true,
          totalConsultations: true,
          verification: {
            select: { status: true },
          },
        },
      },
    },
  });

  if (!user) throw new UnauthorizedError("User not found");
  return user;
};

export const refreshToken = async (refreshToken: string) => {
  try {
    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as any;
    const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
    if (!user || !user.isActive) {
      throw new UnauthorizedError("Invalid refresh token");
    }
    return generateTokens(user.id, user.email, user.role);
  } catch {
    throw new UnauthorizedError("Invalid or expired refresh token");
  }
};

export default {
  register,
  login,
  socialLogin,
  forgotPassword,
  resetPassword,
  verifyEmail,
  getCurrentUser,
  refreshToken,
};
