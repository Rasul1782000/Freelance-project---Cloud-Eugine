import { prisma } from "../../config/prisma.js";
import { NotFoundError } from "../../shared/errors.js";

export const getProfile = async (userId: number) => {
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
      createdAt: true,
    },
  });

  if (!user) throw new NotFoundError("User");
  return user;
};

export const updateProfile = async (userId: number, data: any) => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      name: data.name,
      bio: data.bio,
      phone: data.phone,
      timezone: data.timezone,
      avatar: data.avatar,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      bio: true,
      phone: true,
      timezone: true,
      avatar: true,
    },
  });

  return user;
};
