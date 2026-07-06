import React, { useState, useEffect } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { useAuthStore } from "../../store/authStore";
import { authService } from "../../services/endpoints";
import { Avatar } from "../../components/Avatar";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { showToast } from "../../components/Toast";
import { colors } from "../../utils/theme";

const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, setUser, logout } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authService.updateProfile({ name, phone });
      setUser(res.data.data);
      showToast({ type: "success", title: "Profile updated successfully" });
    } catch {
      showToast({ type: "error", title: "Failed to update profile" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    setLoggingOut(false);
  };

  if (!user) return null;

  const roleLabel =
    user.role === "SEEKER"
      ? "Seeker"
      : user.role === "BUYER"
        ? "Buyer"
        : user.role === "EXPERT"
          ? "Expert"
          : user.role === "ADMIN"
            ? "Administrator"
            : user.role;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ height: 160, overflow: "hidden" }}>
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
                  Profile
                </Text>
              </View>
            </LinearGradient>
          </View>

          <View style={{ alignItems: "center", marginTop: -40 }}>
            <View
              style={{
                borderWidth: 4,
                borderColor: colors.surface,
                borderRadius: 100,
                backgroundColor: colors.surface,
              }}
            >
              <Avatar name={user.name} uri={user.avatar} size="2xl" />
            </View>
            <Text style={{ fontSize: 20, fontWeight: "700", color: colors.text, marginTop: 12 }}>
              {user.name}
            </Text>
            <View style={{ backgroundColor: colors.primaryBg, paddingHorizontal: 16, paddingVertical: 4, borderRadius: 9999, marginTop: 4 }}>
              <Text style={{ fontSize: 12, fontWeight: "600", color: colors.primary }}>
                {roleLabel}
              </Text>
            </View>
            <Text style={{ fontSize: 14, color: colors.textTertiary, marginTop: 4 }}>{user.email}</Text>
          </View>

          <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
            <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 16 }}>Edit Profile</Text>
              <View style={{ gap: 12 }}>
                <Input label="Full Name" value={name} onChangeText={setName} />
                <Input label="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                <Button title="Save Changes" onPress={handleSave} loading={saving} />
              </View>
            </View>
          </View>

          <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 24, marginVertical: 32 }} />

          <View style={{ paddingHorizontal: 24, paddingBottom: 32 }}>
            <Button
              title="Log Out"
              variant="outline"
              onPress={handleLogout}
              loading={loggingOut}
              textStyle={{ color: colors.error }}
              style={{ borderColor: "#FECACA" }}
            />
          </View>
        </ScrollView>
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default ProfileScreen;
