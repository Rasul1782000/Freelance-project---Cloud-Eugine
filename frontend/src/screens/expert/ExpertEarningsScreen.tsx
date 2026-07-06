import React, { useEffect, useState } from "react";
import { ScrollView, ActivityIndicator, View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { consultationService, expertService } from "../../services/endpoints";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { AnimatedCounter } from "../../components/AnimatedCounter";
import { EmptyState } from "../../components/EmptyState";
import { formatRelativeTime } from "../../utils/helpers";
import { colors } from "../../utils/theme";

const ExpertEarningsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [data, setData] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<"weekly" | "monthly" | "yearly">("monthly");

  useEffect(() => {
    (async () => {
      try {
        const [dashRes, earnRes, consRes] = await Promise.all([
          consultationService.getExpertStats(),
          expertService.getEarnings(),
          consultationService.getAll({ limit: 100, role: "expert", status: "COMPLETED" }),
        ]);
        const dash = dashRes.data.data;
        const earn = earnRes.data.data;
        setData({
          totalEarnings: earn?.totalEarnings || 0,
          totalConsultations: dash?.stats?.totalConsultations || 0,
          averageRating: dash?.stats?.rating || 0,
          averagePrice: earn?.totalEarnings && dash?.stats?.totalConsultations
            ? earn.totalEarnings / dash.stats.totalConsultations
            : 0,
        });
        setHistory(consRes.data.data || []);
      } catch (error) {
        console.error("Failed to load earnings:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const periods = [
    { key: "weekly", label: "Weekly" },
    { key: "monthly", label: "Monthly" },
    { key: "yearly", label: "Yearly" },
  ] as const;

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ height: 180, overflow: "hidden" }}>
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, paddingHorizontal: 24, paddingTop: 48, justifyContent: "flex-start" }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Pressable onPress={() => navigation.goBack()}>
                  <Icon name="ArrowLeft" size={24} color={colors.textInverse} />
                </Pressable>
                <Text style={{ fontSize: 20, color: colors.textInverse, fontWeight: "700" }}>
                  Earnings
                </Text>
              </View>
            </LinearGradient>
          </View>

          <View style={{ marginHorizontal: 24, marginTop: -32, backgroundColor: colors.primary, borderRadius: 16, padding: 24, marginBottom: 24, shadowColor: "#7C3AED", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 8 }}>
            <View style={{ gap: 4 }}>
              <Text style={{ fontSize: 14, color: colors.textInverse, opacity: 0.8 }}>Total Earnings</Text>
              <Text style={{ fontSize: 36, fontWeight: "700", color: colors.textInverse }}>
                ${data?.totalEarnings?.toFixed(2) || "0.00"}
              </Text>
              <View style={{ flexDirection: "row", gap: 24, marginTop: 8 }}>
                <View>
                  <Text style={{ fontSize: 12, color: colors.textInverse, opacity: 0.8 }}>Sessions</Text>
                  <AnimatedCounter value={data?.totalConsultations || 0} fontSize={18} fontWeight="700" color={colors.textInverse} />
                </View>
                <View>
                  <Text style={{ fontSize: 12, color: colors.textInverse, opacity: 0.8 }}>Avg. Rating</Text>
                  <Text style={{ fontSize: 18, fontWeight: "700", color: colors.textInverse }}>
                    {data?.averageRating?.toFixed(1) || "0.0"}
                  </Text>
                </View>
                <View>
                  <Text style={{ fontSize: 12, color: colors.textInverse, opacity: 0.8 }}>Avg. Price</Text>
                  <Text style={{ fontSize: 18, fontWeight: "700", color: colors.textInverse }}>
                    ${data?.averagePrice?.toFixed(0) || "0"}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={{ flexDirection: "row", paddingHorizontal: 24, marginBottom: 16, gap: 8 }}>
            {periods.map((p) => (
              <Pressable
                key={p.key}
                style={{
                  paddingHorizontal: 20,
                  paddingVertical: 8,
                  borderRadius: 9999,
                  backgroundColor: period === p.key ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: period === p.key ? colors.primary : colors.border,
                }}
                onPress={() => setPeriod(p.key)}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "600",
                    color: period === p.key ? colors.textInverse : colors.textSecondary,
                  }}
                >
                  {p.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 12 }}>Transaction History</Text>
            {history.length === 0 ? (
              <View style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 32, alignItems: "center", borderWidth: 1, borderColor: colors.border }}>
                <Icon name="DollarSign" size={36} color={colors.borderDark} />
                <Text style={{ fontSize: 14, color: colors.textTertiary, marginTop: 8 }}>No completed transactions</Text>
              </View>
            ) : (
              history.map((c: any) => (
                <View
                  key={c.id}
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 12,
                    padding: 16,
                    marginBottom: 8,
                    borderWidth: 1,
                    borderColor: colors.border,
                  }}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={{ fontSize: 14, fontWeight: "700", color: colors.text }}>
                        {c.seeker?.user?.name || "Unknown"}
                      </Text>
                      <View style={{ flexDirection: "row", gap: 8 }}>
                        <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                          {c.type === "TEXT_AUDIO" ? "Text/Audio" : "Video Call"}
                        </Text>
                        <Text style={{ fontSize: 12, color: colors.textTertiary }}>·</Text>
                        <Text style={{ fontSize: 12, color: colors.textTertiary }}>
                          {c.completedAt ? formatRelativeTime(c.completedAt) : "N/A"}
                        </Text>
                      </View>
                    </View>
                    <Text style={{ fontSize: 18, fontWeight: "700", color: colors.success }}>
                      +${c.price?.toFixed(2) || "0.00"}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default ExpertEarningsScreen;
