import React, { useEffect, useState } from "react";
import { FlatList, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { consultationService } from "../../services/endpoints";
import { Avatar } from "../../components/Avatar";
import { StatusBadge } from "../../components/StatusBadge";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { EmptyState } from "../../components/EmptyState";
import { ListSkeleton } from "../../components/SkeletonLoader";
import { formatDateTime, formatCurrency, formatRelativeTime } from "../../utils/helpers";
import { Consultation } from "../../types";
import { colors } from "../../utils/theme";

const BookingsScreen: React.FC = () => {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "pending" | "completed">("all");

  useEffect(() => {
    (async () => {
      try {
        const res = await consultationService.getAll({ limit: 50 });
        setConsultations(res.data.data || []);
      } catch (error) {
        console.error("Failed to load consultations:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered =
    activeTab === "all"
      ? consultations
      : activeTab === "pending"
        ? consultations.filter((c) => ["PENDING", "ACCEPTED"].includes(c.status))
        : consultations.filter((c) => c.status === "COMPLETED");

  const tabs = [
    { key: "all", label: "All" },
    { key: "pending", label: "Active" },
    { key: "completed", label: "Completed" },
  ] as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8, gap: 12 }}>
          <Text style={{ fontSize: 24, color: colors.text }}>My Bookings</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {tabs.map((t) => (
              <Pressable
                key={t.key}
                style={{
                  paddingHorizontal: 20,
                  paddingVertical: 8,
                  borderRadius: 9999,
                  backgroundColor: activeTab === t.key ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: activeTab === t.key ? colors.primary : colors.border,
                }}
                onPress={() => setActiveTab(t.key)}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "600",
                    color: activeTab === t.key ? colors.textInverse : colors.textSecondary,
                  }}
                >
                  {t.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {loading ? (
          <View style={{ paddingHorizontal: 24 }}>
            <ListSkeleton count={4} />
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={{ padding: 24, paddingTop: 4 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <EmptyState
                icon="Calendar"
                title="No bookings found"
                subtitle={
                  activeTab === "pending"
                    ? "You don't have any active consultations"
                    : activeTab === "completed"
                      ? "No completed consultations yet"
                      : "Start by booking an expert"
                }
              />
            }
            renderItem={({ item }) => (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Avatar name={item.expert.user.name} uri={item.expert.user.avatar} size="md" />
                    <View style={{ gap: 4 }}>
                      <Text style={{ fontSize: 16, fontWeight: "700", color: colors.text }}>
                        {item.expert.user.name}
                      </Text>
                      <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                        {item.type === "TEXT_AUDIO" ? "Text/Audio" : "Video Call"}
                      </Text>
                    </View>
                  </View>
                  <StatusBadge status={item.status} />
                </View>

                <View style={{ flexDirection: "row", gap: 12, marginBottom: 8 }}>
                  {item.scheduledAt && (
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                      <Icon name="Calendar" size={14} color={colors.textSecondary} />
                      <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                        {formatDateTime(item.scheduledAt)}
                      </Text>
                    </View>
                  )}
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <Icon name="Clock" size={14} color={colors.textTertiary} />
                    <Text style={{ fontSize: 12, color: colors.textTertiary }}>
                      {formatRelativeTime(item.createdAt)}
                    </Text>
                  </View>
                </View>

                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }}>
                  <Text style={{ fontSize: 18, fontWeight: "700", color: colors.primary }}>
                    {formatCurrency(item.price)}
                  </Text>
                  {item.completedAt && (
                    <Text style={{ fontSize: 12, color: colors.textTertiary }}>
                      Completed {formatRelativeTime(item.completedAt)}
                    </Text>
                  )}
                </View>
              </View>
            )}
          />
        )}
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default BookingsScreen;
