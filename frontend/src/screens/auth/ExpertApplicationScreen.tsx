import React, { useState } from "react";
import { ScrollView, Alert, View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { Icon } from "../../components/Icon";
import { expertService } from "../../services/endpoints";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { AnimatedScreen } from "../../components/AnimatedScreen";
import { showToast } from "../../components/Toast";
import { colors } from "../../utils/theme";

const CATEGORIES = [
  { id: 1, name: "Technology" },
  { id: 2, name: "Finance" },
  { id: 3, name: "Marketing" },
  { id: 4, name: "Legal" },
  { id: 5, name: "Health & Wellness" },
  { id: 6, name: "Career & Coaching" },
];

const LANGUAGES = ["English", "Spanish", "French", "German", "Chinese", "Arabic", "Portuguese", "Russian"];

const ExpertApplicationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [step, setStep] = useState(0);
  const [bio, setBio] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [linkedIn, setLinkedIn] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const toggleCategory = (id: number) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const toggleLanguage = (lang: string) => {
    setSelectedLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleSubmit = async () => {
    if (!bio || !yearsOfExperience || selectedCategories.length === 0 || selectedLanguages.length === 0) {
      showToast({ type: "error", title: "Please fill in all required fields" });
      return;
    }
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("bio", bio);
      formData.append("yearsOfExperience", yearsOfExperience);
      formData.append("company", company || "");
      formData.append("location", location || "");
      formData.append("website", website || "");
      formData.append("linkedIn", linkedIn || "");
      selectedCategories.forEach((id) => formData.append("categoryIds", String(id)));
      selectedLanguages.forEach((lang) => formData.append("languages", lang));
      await expertService.apply(formData);
      Alert.alert(
        "Application Submitted!",
        "Your expert application is under review. We'll notify you once it's approved.",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (err: any) {
      showToast({
        type: "error",
        title: "Submission failed",
        message: err?.response?.data?.message || "Something went wrong",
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
                paddingTop: 16,
                justifyContent: "flex-start",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <Pressable onPress={() => navigation.goBack()}>
                  <Icon name="ArrowLeft" size={24} color={colors.textInverse} />
                </Pressable>
                <View>
                  <Text style={{ fontSize: 20, color: colors.textInverse, fontWeight: "700" }}>
                    Apply as Expert
                  </Text>
                  <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.7)" }}>
                    Step {step + 1} of 3
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
            {step === 0 && (
              <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: colors.border }}>
                <View style={{ gap: 16 }}>
                  <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>Basic Information</Text>
                  <Input
                    label="Bio *"
                    value={bio}
                    onChangeText={setBio}
                    placeholder="Tell us about your expertise..."
                    multiline
                  />
                  <Input
                    label="Years of Experience *"
                    value={yearsOfExperience}
                    onChangeText={setYearsOfExperience}
                    placeholder="e.g. 5"
                    keyboardType="numeric"
                  />
                  <Input
                    label="Company"
                    value={company}
                    onChangeText={setCompany}
                    placeholder="Your company name"
                  />
                  <Input
                    label="Location"
                    value={location}
                    onChangeText={setLocation}
                    placeholder="City, Country"
                  />
                </View>
              </View>
            )}

            {step === 1 && (
              <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: colors.border }}>
                <View style={{ gap: 16 }}>
                  <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>Categories & Languages</Text>
                  <Text style={{ fontSize: 14, color: colors.textSecondary }}>Select your expertise categories *</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {CATEGORIES.map((cat) => {
                      const selected = selectedCategories.includes(cat.id);
                      return (
                        <Pressable
                          key={cat.id}
                          style={{
                            paddingHorizontal: 16,
                            paddingVertical: 8,
                            borderRadius: 9999,
                            backgroundColor: selected ? colors.primary : colors.background,
                            borderWidth: 1,
                            borderColor: selected ? colors.primary : colors.border,
                          }}
                          onPress={() => toggleCategory(cat.id)}
                        >
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: "600",
                              color: selected ? colors.textInverse : colors.textSecondary,
                            }}
                          >
                            {cat.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={{ fontSize: 14, color: colors.textSecondary, marginTop: 8 }}>Languages you speak *</Text>
                  <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                    {LANGUAGES.map((lang) => {
                      const selected = selectedLanguages.includes(lang);
                      return (
                        <Pressable
                          key={lang}
                          style={{
                            paddingHorizontal: 16,
                            paddingVertical: 8,
                            borderRadius: 9999,
                            backgroundColor: selected ? colors.primary : colors.background,
                            borderWidth: 1,
                            borderColor: selected ? colors.primary : colors.border,
                          }}
                          onPress={() => toggleLanguage(lang)}
                        >
                          <Text
                            style={{
                              fontSize: 14,
                              fontWeight: "600",
                              color: selected ? colors.textInverse : colors.textSecondary,
                            }}
                          >
                            {lang}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}

            {step === 2 && (
              <View style={{ backgroundColor: colors.surface, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: colors.border }}>
                <View style={{ gap: 16 }}>
                  <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>Links & Social</Text>
                  <Input
                    label="Website"
                    value={website}
                    onChangeText={setWebsite}
                    placeholder="https://yourwebsite.com"
                    autoCapitalize="none"
                  />
                  <Input
                    label="LinkedIn"
                    value={linkedIn}
                    onChangeText={setLinkedIn}
                    placeholder="https://linkedin.com/in/yourprofile"
                    autoCapitalize="none"
                  />
                  <Text style={{ fontSize: 14, color: colors.textSecondary }}>
                    You'll need to upload identity documents after your application is reviewed.
                  </Text>
                </View>
              </View>
            )}

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 24, marginBottom: 32, gap: 12 }}>
              {step > 0 ? (
                <Button
                  title="Back"
                  variant="outline"
                  onPress={() => setStep(step - 1)}
                  style={{ flex: 1 }}
                />
              ) : (
                <View style={{ flex: 1 }} />
              )}
              {step < 2 ? (
                <Button
                  title="Next"
                  onPress={() => setStep(step + 1)}
                  style={{ flex: 1 }}
                />
              ) : (
                <Button
                  title="Submit Application"
                  onPress={handleSubmit}
                  loading={submitting}
                  style={{ flex: 1 }}
                />
              )}
            </View>
          </View>
        </ScrollView>
      </AnimatedScreen>
    </SafeAreaView>
  );
};

export default ExpertApplicationScreen;
