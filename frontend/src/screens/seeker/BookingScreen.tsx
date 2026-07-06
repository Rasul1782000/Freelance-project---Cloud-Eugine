import React, { useState, useEffect } from "react";
import { ScrollView, Alert, ActivityIndicator, View, Text, Pressable, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { expertService, consultationService, paymentService } from "../../services/endpoints";
import { Avatar } from "../../components/Avatar";
import { Button } from "../../components/Button";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { StepIndicator } from "../../components/StepIndicator";
import { showToast } from "../../components/Toast";
import { TimeSlot } from "../../types";
import { colors } from "../../utils/theme";

const BookingScreen: React.FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { expertId, expertName, type, price } = route.params;
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [message, setMessage] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [loading, setLoading] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [step, setStep] = useState(0);

  const steps = ["Pick Time", "Review", "Confirm"];

  useEffect(() => {
    if (type === "VIDEO_CALL") loadSlots();
  }, [selectedDate]);

  const loadSlots = async () => {
    setLoadingSlots(true);
    try {
      const res = await expertService.getAvailableSlots(expertId, selectedDate);
      setSlots(res.data.data || []);
    } catch (error) {
      console.error("Failed to load slots:", error);
    } finally {
      setLoadingSlots(false);
    }
  };

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      label: i === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" }),
      value: d.toISOString().split("T")[0],
      dayNum: d.getDate(),
    };
  });

  const handleBooking = async () => {
    if (type === "VIDEO_CALL" && !selectedSlot) {
      showToast({ type: "error", title: "Please select a time slot" });
      return;
    }
    if (step === 0 && type === "VIDEO_CALL") {
      setStep(1);
      return;
    }
    if (step === 1) {
      setStep(2);
      return;
    }
    setLoading(true);
    try {
      const payload: any = { expertId, type, message: message || undefined };
      if (type === "VIDEO_CALL" && selectedSlot) {
        payload.scheduledAt = new Date(
          `${selectedSlot.date}T${selectedSlot.startTime}:00`
        ).toISOString();
      }
      const res = await consultationService.create(payload);
      await paymentService.createPaymentIntent(res.data.data.id);
      Alert.alert(
        "Booking Submitted!",
        `Your request has been sent to ${expertName}. You'll be notified when they respond.`,
        [{ text: "OK", onPress: () => navigation.navigate("HomeMain") }]
      );
    } catch (error: any) {
      showToast({
        type: "error",
        title: "Booking failed",
        message: error.response?.data?.message || "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: "row", paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8, alignItems: "center", gap: 12 }}>
            <Pressable onPress={() => navigation.goBack()}>
              <Icon name="ArrowLeft" size={24} color={colors.text} />
            </Pressable>
            <Text style={{ fontSize: 20, color: colors.text }}>Book Consultation</Text>
          </View>

          <StepIndicator steps={steps} currentStep={step} />

          <View
            style={{
              marginHorizontal: 24,
              backgroundColor: colors.surface,
              borderRadius: 12,
              padding: 16,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Avatar name={expertName} size="lg" />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontSize: 16, fontWeight: "700", color: colors.text }}>
                {expertName}
              </Text>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>
                {type === "TEXT_AUDIO" ? "Text/Audio Response" : "Video Call"}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ fontSize: 12, color: colors.textSecondary }}>Price</Text>
              <Text style={{ fontSize: 20, fontWeight: "700", color: colors.primary }}>
                ${price}
              </Text>
            </View>
          </View>

          {type === "VIDEO_CALL" && (
            <>
              <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
                <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 12 }}>Select Date</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={{ flexDirection: "row", gap: 8 }}>
                    {days.map((day) => (
                      <Pressable
                        key={day.value}
                        style={{
                          backgroundColor: selectedDate === day.value ? colors.primary : colors.surface,
                          borderWidth: 1,
                          borderColor: selectedDate === day.value ? colors.primary : colors.border,
                          borderRadius: 12,
                          paddingVertical: 12,
                          paddingHorizontal: 16,
                          alignItems: "center",
                          minWidth: 70,
                        }}
                        onPress={() => setSelectedDate(day.value)}
                      >
                        <Text
                          style={{
                            fontSize: 12,
                            color: selectedDate === day.value ? colors.textInverse : colors.textSecondary,
                          }}
                        >
                          {day.label}
                        </Text>
                        <Text
                          style={{
                            fontSize: 18,
                            fontWeight: "700",
                            color: selectedDate === day.value ? colors.textInverse : colors.text,
                          }}
                        >
                          {day.dayNum}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                </ScrollView>
              </View>

              <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
                <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 12 }}>Select Time</Text>
                {loadingSlots ? (
                  <View style={{ height: 60, justifyContent: "center", alignItems: "center" }}>
                    <ActivityIndicator size="small" color="#7C3AED" />
                  </View>
                ) : slots.length === 0 ? (
                  <View
                    style={{
                      backgroundColor: colors.surface,
                      borderRadius: 12,
                      padding: 32,
                      alignItems: "center",
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <Icon name="Clock" size={32} color={colors.borderDark} />
                    <Text style={{ fontSize: 14, color: colors.textTertiary, marginTop: 8 }}>
                      No available slots for this date
                    </Text>
                  </View>
                ) : (
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
                    {slots.map((slot, i) => (
                      <Pressable
                        key={i}
                        style={{
                          backgroundColor: selectedSlot?.startTime === slot.startTime ? colors.primary : colors.surface,
                          borderWidth: 1,
                          borderColor: selectedSlot?.startTime === slot.startTime ? colors.primary : colors.border,
                          borderRadius: 12,
                          paddingHorizontal: 16,
                          paddingVertical: 8,
                        }}
                        onPress={() => setSelectedSlot(slot)}
                      >
                        <Text
                          style={{
                            fontSize: 14,
                            fontWeight: "600",
                            color: selectedSlot?.startTime === slot.startTime ? colors.textInverse : colors.text,
                          }}
                        >
                          {slot.startTime} — {slot.endTime}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            </>
          )}

          <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
            <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text700, marginBottom: 8 }}>
              Message to Expert (Optional)
            </Text>
            <View
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 12,
                height: 100,
              }}
            >
              <TextInput
                style={{
                  flex: 1,
                  fontSize: 14,
                  color: colors.text,
                  padding: 12,
                  textAlignVertical: "top",
                }}
                value={message}
                onChangeText={setMessage}
                placeholder="Describe what you'd like to discuss..."
                placeholderTextColor={colors.textTertiary}
                multiline
              />
            </View>
            <Text style={{ fontSize: 12, color: colors.textTertiary, textAlign: "right", marginTop: 4 }}>
              {message.length}/500
            </Text>
          </View>

          <View style={{ paddingHorizontal: 24, paddingVertical: 24 }}>
            <Button
              title={
                type === "VIDEO_CALL" && !selectedSlot
                  ? "Select a Time Slot"
                  : step < 2
                    ? "Continue"
                    : `Confirm Booking — $${price}`
              }
              onPress={handleBooking}
              loading={loading}
              disabled={type === "VIDEO_CALL" && !selectedSlot && step === 0}
            />
          </View>
        </ScrollView>
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default BookingScreen;
