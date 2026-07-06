import React, { useEffect, useState } from "react";
import { ScrollView, Alert, ActivityIndicator, View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { expertService } from "../../services/endpoints";
import { Avatar } from "../../components/Avatar";
import { StarRating } from "../../components/StarRating";
import { Button } from "../../components/Button";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { AnimatedCounter } from "../../components/AnimatedCounter";
import { colors } from "../../utils/theme";
import { ExpertProfile } from "../../types";

const ExpertDetailScreen: React.FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { expertId } = route.params;
  const [expert, setExpert] = useState<ExpertProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState<"TEXT_AUDIO" | "VIDEO_CALL">("TEXT_AUDIO");

  useEffect(() => {
    (async () => {
      try {
        const res = await expertService.getProfile(expertId);
        setExpert(res.data.data as unknown as ExpertProfile);
      } catch {
        Alert.alert("Error", "Failed to load expert profile");
        navigation.goBack();
      } finally {
        setLoading(false);
      }
    })();
  }, [expertId]);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#7C3AED" />
      </SafeAreaView>
    );
  }

  if (!expert) return null;

  const prices = { TEXT_AUDIO: 50, VIDEO_CALL: 100 };
  const selectedPrice = prices[selectedType];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <AnimatedScreen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={{ height: 240, overflow: "hidden" }}>
            <LinearGradient
              colors={[colors.gradientStart, colors.gradientEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ flex: 1, justifyContent: "flex-end", padding: 24 }}
            >
              <Pressable
                style={{
                  position: "absolute",
                  top: 8,
                  left: 16,
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: "rgba(255,255,255,0.2)",
                  justifyContent: "center",
                  alignItems: "center",
                }}
                onPress={() => navigation.goBack()}
              >
                <Icon name="ArrowLeft" size={22} color={colors.textInverse} />
              </Pressable>
              <View style={{ position: "absolute", bottom: -44, left: 24 }}>
                <Avatar name={expert.user.name} uri={expert.user.avatar} size="2xl" />
              </View>
            </LinearGradient>
          </View>

          <View style={{ paddingTop: 48, paddingHorizontal: 24, paddingBottom: 16, backgroundColor: colors.surface, gap: 4 }}>
            <Text style={{ fontSize: 20, color: colors.text }}>{expert.user.name}</Text>
            {expert.company && (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Icon name="Briefcase" size={14} color={colors.textSecondary} />
                <Text style={{ fontSize: 14, color: colors.textSecondary }}>{expert.company}</Text>
              </View>
            )}
            {expert.location && (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Icon name="MapPin" size={14} color={colors.textSecondary} />
                <Text style={{ fontSize: 14, color: colors.textSecondary }}>{expert.location}</Text>
              </View>
            )}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 }}>
              <StarRating rating={expert.rating} size={14} />
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>
                {expert.rating.toFixed(1)} ({expert.totalReviews} reviews)
              </Text>
            </View>

            <View style={{ flexDirection: "row", justifyContent: "space-around", marginTop: 16, paddingVertical: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
              <View style={{ alignItems: "center", gap: 4 }}>
                <AnimatedCounter value={expert.totalConsultations} fontSize={18} fontWeight="700" />
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>Sessions</Text>
              </View>
              <View style={{ alignItems: "center", gap: 4 }}>
                <Text style={{ fontSize: 18, fontWeight: "700", color: colors.text }}>{expert.responseTime}h</Text>
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>Response</Text>
              </View>
              <View style={{ alignItems: "center", gap: 4 }}>
                <AnimatedCounter value={expert.yearsOfExperience} fontSize={18} fontWeight="700" suffix="+" />
                <Text style={{ fontSize: 12, color: colors.textSecondary }}>Years Exp</Text>
              </View>
            </View>
          </View>

          {expert.bio && (
            <View style={{ paddingHorizontal: 24, marginTop: 16 }}>
              <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 8 }}>About</Text>
              <Text style={{ fontSize: 14, color: colors.text600, lineHeight: 22 }}>{expert.bio}</Text>
            </View>
          )}

          <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
            <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text, marginBottom: 12 }}>Consultation Type</Text>
            {(["TEXT_AUDIO", "VIDEO_CALL"] as const).map((type) => (
              <Pressable
                key={type}
                style={{
                  backgroundColor: selectedType === type ? colors.primaryBg : colors.surface,
                  borderWidth: 2,
                  borderColor: selectedType === type ? colors.primary : colors.border,
                  borderRadius: 12,
                  padding: 16,
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 12,
                }}
                onPress={() => setSelectedType(type)}
              >
                <View
                  style={{
                    backgroundColor: selectedType === type ? colors.primary : colors.border,
                    borderRadius: 12,
                    width: 44,
                    height: 44,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  <Icon
                    name={type === "TEXT_AUDIO" ? "MessageSquare" : "Video"}
                    size={22}
                    color={selectedType === type ? colors.textInverse : colors.textSecondary}
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 12, gap: 4 }}>
                  <Text
                    style={{
                      fontSize: 16,
                      fontWeight: "700",
                      color: selectedType === type ? colors.primary : colors.text,
                    }}
                  >
                    {type === "TEXT_AUDIO" ? "Text/Audio Response" : "Video Call"}
                  </Text>
                  <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                    {type === "TEXT_AUDIO"
                      ? "Get a detailed written or voice response"
                      : "Live 1-on-1 video consultation"}
                  </Text>
                </View>
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: "700",
                    color: selectedType === type ? colors.primary : colors.text,
                  }}
                >
                  ${prices[type]}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ paddingHorizontal: 24, paddingVertical: 24 }}>
            <Button
              title={`Book ${selectedType === "TEXT_AUDIO" ? "Q&A" : "Video Call"} — $${selectedPrice}`}
              onPress={() =>
                navigation.navigate("Booking", {
                  expertId: expert.id,
                  expertName: expert.user.name,
                  type: selectedType,
                  price: selectedPrice,
                })
              }
            />
          </View>
        </ScrollView>
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default ExpertDetailScreen;
