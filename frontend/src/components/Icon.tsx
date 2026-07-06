import React from "react";
import { Feather } from "@expo/vector-icons";

const iconMap: Record<string, keyof typeof Feather.glyphMap> = {
  Briefcase: "briefcase",
  Search: "search",
  ArrowLeft: "arrow-left",
  Star: "star",
  X: "x",
  CheckCircle: "check-circle",
  AlertCircle: "alert-circle",
  Info: "info",
  AlertTriangle: "alert-triangle",
  Bell: "bell",
  MessageSquare: "message-square",
  CheckSquare: "check-square",
  DollarSign: "dollar-sign",
  Shield: "shield",
  Calendar: "calendar",
  Clock: "clock",
  ChevronRight: "chevron-right",
  Home: "home",
  User: "user",
  Grid: "grid",
  Wallet: "credit-card",
  Award: "award",
  MapPin: "map-pin",
  Monitor: "monitor",
  TrendingUp: "trending-up",
  Scale: "scale",
  Heart: "heart",
  Target: "target",
  Activity: "activity",
  Video: "video",
  Send: "send",
  Users: "users",
  Circle: "circle",
};

export const Icon: React.FC<{
  name: string;
  size?: number;
  color?: string;
  style?: any;
}> = ({ name, size = 24, color = "#111827", style }) => {
  const iconName = iconMap[name] || "circle";
  return <Feather name={iconName} size={size} color={color} style={style} />;
};
