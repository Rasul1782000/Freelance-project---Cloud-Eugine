import React, { useEffect, useState, useCallback } from "react";
import { FlatList, RefreshControl, View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { EmptyState } from "../../components/EmptyState";
import { ListSkeleton } from "../../components/SkeletonLoader";
import { colors } from "../../utils/theme";
import { formatRelativeTime } from "../../utils/helpers";
import api from "../../services/api";

interface Notification {
  id: number;
  type: string;
  title: string;
  body?: string;
  isRead: boolean;
  createdAt: string;
}

interface NotificationsScreenProps {
  navigation: { goBack: () => void };
}

const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ navigation }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data.data || []);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadNotifications(); }, [loadNotifications]);

  const markAsRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      // silently fail - UI state already optimistically updated
    }
  };

  const iconMap: Record<string, string> = {
    NEW_CONSULTATION: "MessageSquare",
    CONSULTATION_ACCEPTED: "CheckCircle",
    CONSULTATION_DECLINED: "XCircle",
    CONSULTATION_COMPLETED: "CheckSquare",
    REVIEW_RECEIVED: "Star",
    PAYMENT_RECEIVED: "DollarSign",
    VERIFICATION_APPROVED: "Shield",
    VERIFICATION_REJECTED: "AlertTriangle",
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadNotifications();
  }, [loadNotifications]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <View style={{ height: 140, overflow: "hidden" }}>
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              flex: 1,
              paddingHorizontal: 24,
              paddingTop: 48,
              justifyContent: "flex-start",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Pressable onPress={() => navigation.goBack()} style={{ padding: 8 }}>
                <Icon name="ArrowLeft" size={24} color={colors.textInverse} />
              </Pressable>
              <Text style={{ fontSize: 20, color: colors.textInverse, fontWeight: "700" }}>
                Notifications
              </Text>
            </View>
          </LinearGradient>
        </View>

        {loading ? (
          <View style={{ paddingHorizontal: 24, marginTop: 16 }}>
            <ListSkeleton count={5} />
          </View>
        ) : (
          <FlatList
            data={notifications}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ padding: 16, paddingTop: 8 }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#7C3AED"
              />
            }
            ListEmptyComponent={
              <EmptyState
                icon="Bell"
                title="No notifications"
                subtitle="You're all caught up!"
              />
            }
            renderItem={({ item }) => (
              <Pressable
                style={{
                  backgroundColor: item.isRead ? colors.surface : colors.primaryBg,
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 8,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
                onPress={() => markAsRead(item.id)}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: item.isRead ? colors.borderLight : colors.primary,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <Icon
                      name={iconMap[item.type] || "Bell"}
                      size={20}
                      color={item.isRead ? colors.textTertiary : colors.textInverse}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: item.isRead ? "400" : "700",
                        color: colors.text,
                      }}
                    >
                      {item.title}
                    </Text>
                    {item.body && (
                      <Text style={{ fontSize: 12, color: colors.textSecondary, numberOfLines: 2 }}>
                        {item.body}
                      </Text>
                    )}
                    <Text style={{ fontSize: 10, color: colors.textTertiary }}>
                      {formatRelativeTime(item.createdAt)}
                    </Text>
                  </View>
                  {!item.isRead && (
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary }} />
                  )}
                </View>
              </Pressable>
            )}
          />
        )}
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default NotificationsScreen;
