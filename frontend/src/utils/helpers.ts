export const formatCurrency = (amount: number): string => {
  return `$${amount.toFixed(2)}`;
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const formatTime = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatDateTime = (dateString: string): string => {
  return `${formatDate(dateString)} at ${formatTime(dateString)}`;
};

export const formatRelativeTime = (dateString: string): string => {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateString);
};

export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + "...";
};

export const getInitials = (name: string): string => {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export const getInitialsFromEmail = (email: string): string => {
  return email.charAt(0).toUpperCase();
};

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    PENDING: "#F59E0B",
    ACCEPTED: "#3B82F6",
    DECLINED: "#EF4444",
    COMPLETED: "#10B981",
    CANCELLED: "#6B7280",
    EXPIRED: "#9CA3AF",
    PRE_AUTHORIZED: "#F59E0B",
    CAPTURED: "#10B981",
    REFUNDED: "#6B7280",
    UNDER_REVIEW: "#3B82F6",
    APPROVED: "#10B981",
    REJECTED: "#EF4444",
  };
  return colors[status] || "#6B7280";
};

export const getStatusBg = (status: string): string => {
  const colors: Record<string, string> = {
    PENDING: "#FEF3C7",
    ACCEPTED: "#DBEAFE",
    DECLINED: "#FEE2E2",
    COMPLETED: "#D1FAE5",
    CANCELLED: "#F3F4F6",
    EXPIRED: "#F3F4F6",
    APPROVED: "#D1FAE5",
    REJECTED: "#FEE2E2",
  };
  return colors[status] || "#F3F4F6";
};

export const getStatusLabel = (status: string): string => {
  return status
    .replace(/_/g, " ")
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
};

export const DAY_LABELS: Record<string, string> = {
  MONDAY: "Mon",
  TUESDAY: "Tue",
  WEDNESDAY: "Wed",
  THURSDAY: "Thu",
  FRIDAY: "Fri",
  SATURDAY: "Sat",
  SUNDAY: "Sun",
};

export const DAY_FULL_LABELS: Record<string, string> = {
  MONDAY: "Monday",
  TUESDAY: "Tuesday",
  WEDNESDAY: "Wednesday",
  THURSDAY: "Thursday",
  FRIDAY: "Friday",
  SATURDAY: "Saturday",
  SUNDAY: "Sunday",
};

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
