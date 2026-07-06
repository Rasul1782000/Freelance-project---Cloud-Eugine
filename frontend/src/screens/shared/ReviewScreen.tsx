import React, { useState } from "react";
import { ScrollView, View, Text, Pressable, TextInput } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { reviewService } from "../../services/endpoints";
import { Avatar } from "../../components/Avatar";
import { Button } from "../../components/Button";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { showToast } from "../../components/Toast";
import { colors } from "../../utils/theme";

const ReviewScreen: React.FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { consultationId, expertName, expertAvatar } = route.params;
  const [rating, setRating] = useState(0);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      showToast({ type: "error", title: "Please select a rating" });
      return;
    }
    setSubmitting(true);
    try {
      await reviewService.create({ consultationId, rating, description: description || undefined });
      showToast({ type: "success", title: "Review submitted!" });
      navigation.goBack();
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Failed to submit review",
        message: err?.response?.data?.message || "Please try again",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ height: 160, overflow: "hidden" }}>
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
                <Pressable onPress={() => navigation.goBack()}>
                  <Icon name="ArrowLeft" size={24} color={colors.textInverse} />
                </Pressable>
                <Text style={{ fontSize: 20, color: colors.textInverse, fontWeight: "700" }}>
                  Leave a Review
                </Text>
              </View>
            </LinearGradient>
          </View>

          <View style={{ alignItems: "center", marginTop: -24, paddingHorizontal: 24 }}>
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 16,
                padding: 24,
                alignItems: "center",
                width: "100%",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 12,
                elevation: 5,
              }}
            >
              <Avatar name={expertName} uri={expertAvatar} size="2xl" />
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginTop: 12 }}>
                {expertName}
              </Text>
              <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 16 }}>
                How was your consultation?
              </Text>

              <View style={{ flexDirection: "row", gap: 12, marginBottom: 24 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Pressable key={star} onPress={() => setRating(star)}>
                    <Icon
                      name="Star"
                      size={36}
                      color={star <= rating ? colors.warning : colors.borderDark}
                    />
                  </Pressable>
                ))}
              </View>

              <Text style={{ fontSize: 14, fontWeight: "500", color: colors.text700, marginBottom: 8, alignSelf: "flex-start" }}>
                Write your review (optional)
              </Text>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  height: 120,
                  width: "100%",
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
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Share your experience..."
                  placeholderTextColor={colors.textTertiary}
                  multiline
                />
              </View>
              <Text style={{ fontSize: 12, color: colors.textTertiary, alignSelf: "flex-end", marginTop: 4 }}>
                {description.length}/500
              </Text>

              <Button
                title="Submit Review"
                onPress={handleSubmit}
                loading={submitting}
                disabled={rating === 0}
                style={{ width: "100%", marginTop: 24 }}
              />
            </View>
          </View>
        </ScrollView>
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default ReviewScreen;
