import React, { useEffect, useState } from "react";
import { ScrollView, Alert, View, Text, Pressable, Switch } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { expertService } from "../../services/endpoints";
import { Button } from "../../components/Button";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { colors } from "../../utils/theme";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const HOURS = Array.from({ length: 12 }, (_, i) => `${i + 8}:00`);

const ExpertAvailabilityScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [availability, setAvailability] = useState<
    Record<string, { enabled: boolean; slots: string[] }>
  >({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await expertService.getAvailability();
        const data = res.data.data || {};
        const init: any = {};
        DAYS.forEach((day) => {
          init[day] = data[day] || { enabled: false, slots: ["09:00", "10:00"] };
        });
        setAvailability(init);
      } catch {
        setAvailability(
          DAYS.reduce((acc, d) => ({ ...acc, [d]: { enabled: false, slots: ["09:00"] } }), {})
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggleDay = (day: string) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], enabled: !prev[day].enabled },
    }));
  };

  const toggleSlot = (day: string, slot: string) => {
    setAvailability((prev) => {
      const current = prev[day];
      const exists = current.slots.includes(slot);
      return {
        ...prev,
        [day]: {
          ...current,
          slots: exists
            ? current.slots.filter((s) => s !== slot)
            : [...current.slots, slot].sort(),
        },
      };
    });
  };

  const DAY_MAP: Record<string, string> = {
    Monday: "MONDAY",
    Tuesday: "TUESDAY",
    Wednesday: "WEDNESDAY",
    Thursday: "THURSDAY",
    Friday: "FRIDAY",
    Saturday: "SATURDAY",
    Sunday: "SUNDAY",
  };

  const save = async () => {
    setSaving(true);
    try {
      const slots: { dayOfWeek: string; startTime: string; endTime: string }[] = [];
      DAYS.forEach((day) => {
        const info = availability[day];
        if (info?.enabled && info.slots.length > 0) {
          info.slots.forEach((startTime) => {
            const endHour = parseInt(startTime) + 1;
            slots.push({
              dayOfWeek: DAY_MAP[day],
              startTime,
              endTime: `${endHour}:00`,
            });
          });
        }
      });
      await expertService.updateAvailability(slots);
      Alert.alert("Saved", "Your availability has been updated");
    } catch {
      Alert.alert("Error", "Failed to save availability");
    } finally {
      setSaving(false);
    }
  };

  const totalEnabledDays = DAYS.filter((d) => availability[d]?.enabled).length;
  const totalSlots = DAYS.reduce((sum, d) => sum + (availability[d]?.slots?.length || 0), 0);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <Text>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ height: 140, overflow: "hidden" }}>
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
                <View>
                  <Text style={{ fontSize: 20, color: colors.textInverse, fontWeight: "700" }}>
                    Manage Availability
                  </Text>
                  <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.7)" }}>
                    {totalEnabledDays} days · {totalSlots} time slots
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          <View style={{ paddingHorizontal: 24, paddingVertical: 16 }}>
            {DAYS.map((day) => (
              <View key={day} style={{ marginBottom: 16, backgroundColor: colors.surface, borderRadius: 12, padding: 16, borderWidth: 1, borderColor: colors.border }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <Text style={{ fontSize: 16, fontWeight: "700", color: colors.text }}>{day}</Text>
                  <Switch
                    value={availability[day]?.enabled}
                    onValueChange={() => toggleDay(day)}
                    trackColor={{ true: "#7C3AED", false: "#E5E7EB" }}
                    thumbColor="#FFFFFF"
                  />
                </View>
                {availability[day]?.enabled && (
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {HOURS.map((hour) => {
                      const selected = availability[day]?.slots.includes(hour);
                      return (
                        <Pressable
                          key={hour}
                          style={{
                            paddingHorizontal: 12,
                            paddingVertical: 4,
                            borderRadius: 12,
                            backgroundColor: selected ? colors.primary : colors.background,
                            borderWidth: 1,
                            borderColor: selected ? colors.primary : colors.border,
                          }}
                          onPress={() => toggleSlot(day, hour)}
                        >
                          <Text
                            style={{
                              fontSize: 12,
                              fontWeight: "600",
                              color: selected ? colors.textInverse : colors.textSecondary,
                            }}
                          >
                            {hour}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            ))}
          </View>

          <View style={{ paddingHorizontal: 24, paddingVertical: 24 }}>
            <Button title="Save Availability" onPress={save} loading={saving} />
          </View>
        </ScrollView>
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default ExpertAvailabilityScreen;
