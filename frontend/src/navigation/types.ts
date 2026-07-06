import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import type { CompositeScreenProps, NavigatorScreenParams } from "@react-navigation/native";

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ExpertApplication: undefined;
};

export type SeekerTabParamList = {
  Home: undefined;
  Programs: undefined;
  Progress: undefined;
  Bookings: undefined;
  Profile: undefined;
};

export type SeekerStackParamList = {
  SeekerTabs: NavigatorScreenParams<SeekerTabParamList>;
  HomeMain: undefined;
  Search: undefined;
  ExpertDetail: { expertId: number };
  ProgramDetail: { programId: number };
  TrainerDetail: { trainerId: number };
  Booking: { expertId: number; expertName: string; type: string; price: number };
  Workout: undefined;
  Messages: { conversationId: number; otherUserName: string; otherUserAvatar?: string };
  Review: { consultationId: number; expertName: string; expertAvatar?: string };
  Notifications: undefined;
};

export type ProgramsStackParamList = {
  ProgramsMain: undefined;
  Search: undefined;
  ExpertDetail: { expertId: number };
  ProgramDetail: { programId: number };
  Workout: undefined;
  TrainerDetail: { trainerId: number };
};

export type ExpertTabParamList = {
  Dashboard: undefined;
  Availability: undefined;
  Earnings: undefined;
  Notifications: undefined;
  Profile: undefined;
};

export type ExpertStackParamList = {
  ExpertTabs: NavigatorScreenParams<ExpertTabParamList>;
  DashboardMain: undefined;
  ProgramBuilder: undefined;
  AvailabilityMain: undefined;
  EarningsMain: undefined;
  Messages: { conversationId: number; otherUserName: string; otherUserAvatar?: string };
  Review: { consultationId: number; expertName: string; expertAvatar?: string };
  NotificationsList: undefined;
  ProfileMain: undefined;
};

export type AdminStackParamList = {
  AdminDashboard: undefined;
};

export type SeekerScreenProps<T extends keyof SeekerStackParamList> = NativeStackScreenProps<SeekerStackParamList, T>;
export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<AuthStackParamList, T>;
export type ExpertScreenProps<T extends keyof ExpertStackParamList> = NativeStackScreenProps<ExpertStackParamList, T>;
