import { z } from "zod";
import { ConsultationType, DayOfWeek, UserRole } from "./enums.js";

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  role: z.nativeEnum(UserRole).default(UserRole.SEEKER),
  accessCode: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  bio: z.string().max(500).optional(),
  phone: z.string().optional(),
  timezone: z.string().optional(),
  avatar: z.string().optional(),
});

export const expertApplicationSchema = z.object({
  bio: z.string().min(10, "Bio must be at least 10 characters"),
  yearsOfExperience: z.number().min(0),
  company: z.string().optional(),
  location: z.string().optional(),
  categoryIds: z.array(z.number()).min(1, "At least one category is required"),
  languages: z.array(z.string()).min(1, "At least one language is required"),
  website: z.string().url().optional().or(z.literal("")),
  linkedIn: z.string().url().optional().or(z.literal("")),
  certifications: z.array(z.object({
    title: z.string(),
    issuer: z.string(),
    year: z.number(),
  })).optional(),
});

export const weeklyAvailabilitySchema = z.object({
  slots: z.array(z.object({
    dayOfWeek: z.nativeEnum(DayOfWeek),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:mm format"),
    endTime: z.string().regex(/^\d{2}:\d{2}$/, "Must be HH:mm format"),
  })),
});

export const customAvailabilitySchema = z.object({
  slots: z.array(z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Must be YYYY-MM-DD format"),
    startTime: z.string().regex(/^\d{2}:\d{2}$/),
    endTime: z.string().regex(/^\d{2}:\d{2}$/),
  })),
});

export const createConsultationSchema = z.object({
  expertId: z.number(),
  type: z.nativeEnum(ConsultationType),
  scheduledAt: z.string().datetime().optional(),
  message: z.string().max(1000).optional(),
});

export const reviewSchema = z.object({
  consultationId: z.number(),
  rating: z.number().min(1).max(5),
  description: z.string().max(1000).optional(),
});

export const commissionSchema = z.object({
  name: z.string(),
  percentage: z.number().min(0).max(100),
  flatFee: z.number().min(0).default(0),
  isGlobal: z.boolean().default(false),
  expertId: z.number().optional(),
});

export const circleSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  description: z.string().max(1000).optional(),
  isPaid: z.boolean().default(false),
  price: z.number().min(0).optional(),
});

export const eventSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  ticketPrice: z.number().min(0),
  capacity: z.number().min(1),
  coverImage: z.string().optional(),
});
