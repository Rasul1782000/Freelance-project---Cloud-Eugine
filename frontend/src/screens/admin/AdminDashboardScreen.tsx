import React, { useEffect, useState } from "react";
import { ScrollView, ActivityIndicator, View, Text, RefreshControl, TouchableOpacity, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { adminService } from "../../services/endpoints";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { AnimatedCounter } from "../../components/AnimatedCounter";
import { colors } from "../../utils/theme";
import { useAuthStore } from "../../store/authStore";

const AdminDashboardScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: () => logout() },
    ]);
  };

  const fetchData = async () => {
    try {
      const res = await adminService.getDashboard();
      setData(res.data.data);
    } catch (error) {
      console.error("Failed to load admin dashboard:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </SafeAreaView>
    );
  }

  const overview = data?.overview || {};
  const stats = [
    { label: "Total Users", value: overview.totalUsers || 0, icon: "Users", color: colors.primary },
    { label: "Total Experts", value: overview.totalExperts || 0, icon: "Award", color: colors.warning },
    { label: "Consultations", value: overview.totalConsultations || 0, icon: "MessageSquare", color: colors.success },
    { label: "Revenue", value: "$" + (overview.totalRevenue || 0), icon: "DollarSign", color: colors.warning, isCurrency: true },
    { label: "Completions", value: (overview.completionRate || 0) + "%", icon: "CheckCircle", color: colors.success },
    { label: "Completed", value: overview.completedConsultations || 0, icon: "CheckCircle", color: colors.info },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor="#7C3AED" />
          }
        >
          <View style={{ height: 160, overflow: "hidden" }}>
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, paddingHorizontal: 24, paddingTop: 48, justifyContent: "flex-start" }}
            >
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View>
                  <Text style={{ fontSize: 24, color: colors.textInverse, fontWeight: "700" }}>
                    Admin Dashboard
                  </Text>
                  <Text style={{ fontSize: 16, color: "rgba(255,255,255,0.7)", marginTop: 4 }}>
                    Platform overview and management
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={handleLogout}
                  style={{
                    backgroundColor: "#DC2626",
                    borderRadius: 10,
                    paddingHorizontal: 16,
                    paddingVertical: 10,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: "#FFF", fontWeight: "700", fontSize: 14 }}>Logout</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>

          <View style={{ paddingHorizontal: 24, marginTop: 16, marginBottom: 24 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {stats.map((s, i) => (
                <View key={i} style={{ width: "47%", backgroundColor: colors.surface, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <View style={{ backgroundColor: s.color + "20", borderRadius: 12, width: 36, height: 36, justifyContent: "center", alignItems: "center" }}>
                      <Icon name={s.icon} size={18} color={s.color} />
                    </View>
                    <Text style={{ fontSize: 12, color: colors.textSecondary }}>{s.label}</Text>
                  </View>
                  {s.isCurrency ? (
                    <Text style={{ fontSize: 24, fontWeight: "700", color: colors.text }}>{s.value}</Text>
                  ) : (
                    <AnimatedCounter
                      value={Number(s.value)}
                      fontSize={24}
                      fontWeight="700"
                    />
                  )}
                </View>
              ))}
            </View>
          </View>

          <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 12 }}>Recent Activity</Text>
            <View style={{ backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
              {data?.recentActivity?.length ? (
                data.recentActivity.map((a: any, i: number) => (
                  <View key={i} style={{ padding: 16, borderBottomWidth: i < data.recentActivity.length - 1 ? 1 : 0, borderBottomColor: colors.border }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: a.type === "user" ? colors.primary : a.type === "consultation" ? colors.success : colors.warning,
                        }}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 14, color: colors.text }}>{a.title}</Text>
                        <Text style={{ fontSize: 12, color: colors.textSecondary }}>{a.time}</Text>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <View style={{ padding: 32, alignItems: "center" }}>
                  <Icon name="Activity" size={36} color={colors.borderDark} />
                  <Text style={{ fontSize: 14, color: colors.textTertiary, marginTop: 8 }}>No recent activity</Text>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default AdminDashboardScreen;
