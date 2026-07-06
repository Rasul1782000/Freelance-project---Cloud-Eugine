export type UserRole = 'SEEKER' | 'BUYER' | 'EXPERT' | 'ADMIN' | 'STAFF';

export type VerificationStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED';

export type ConsultationType = 'TEXT_AUDIO' | 'VIDEO_CALL';

export type ConsultationStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'DECLINED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED';

export type PaymentStatus =
  | 'PENDING'
  | 'PRE_AUTHORIZED'
  | 'CAPTURED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'
  | 'FAILED';

export type DayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY';

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  isVerified: boolean;
  timezone: string;
  phone?: string;
  avatar?: string;
  bio?: string;
  expertProfile?: ExpertProfileSummary;
}

export interface ExpertProfileSummary {
  id: number;
  bio?: string;
  rating: number;
  totalReviews: number;
  totalConsultations: number;
  verification?: { status: VerificationStatus };
}

export interface ExpertProfile {
  id: number;
  userId: number;
  user: { id: number; name: string; avatar?: string; bio?: string };
  bio?: string;
  yearsOfExperience: number;
  company?: string;
  location?: string;
  languages: string[];
  website?: string;
  linkedIn?: string;
  certifications: string[];
  categories: number[];
  rating: number;
  totalReviews: number;
  totalConsultations: number;
  responseTime: number;
  coverImage?: string;
  verification?: { status: VerificationStatus };
  weeklyAvailability: WeeklyAvailability[];
}

export interface WeeklyAvailability {
  id: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
}

export interface Consultation {
  id: number;
  seekerId: number;
  expertId: number;
  type: ConsultationType;
  status: ConsultationStatus;
  message?: string;
  price: number;
  commission: number;
  scheduledAt?: string;
  completedAt?: string;
  cancelReason?: string;
  seeker: { id: number; name: string; avatar?: string };
  expert: {
    id: number;
    user: { id: number; name: string; avatar?: string };
    rating: number;
    totalReviews: number;
  };
  review?: Review;
  payment?: Payment;
  createdAt: string;
}

export interface Payment {
  id: number;
  consultationId: number;
  amount: number;
  commission: number;
  netAmount: number;
  status: PaymentStatus;
  paidAt?: string;
}

export interface Review {
  id: number;
  consultationId: number;
  seekerId: number;
  expertId: number;
  rating: number;
  description?: string;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  sortOrder: number;
  children?: Category[];
}

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  type: string;
  content?: string;
  fileUrl?: string;
  readAt?: string;
  createdAt: string;
}

export interface Conversation {
  id: number;
  seekerId: number;
  expertId: number;
  consultationId?: number;
  messages: Message[];
  createdAt: string;
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  body?: string;
  data?: string;
  isRead: boolean;
  createdAt: string;
}

export interface TimeSlot {
  date: string;
  startTime: string;
  endTime: string;
  type: 'weekly' | 'custom';
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
