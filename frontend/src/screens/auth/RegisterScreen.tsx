import React, { useState, useRef, useEffect } from 'react';
import { View, Pressable, Animated, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Caption, Card, Button, Input } from '@shared';
import { useAuthStore } from '../../store/authStore';

type AccountType = 'seeker' | 'buyer' | 'trainer';

const CATEGORIES = [
  { name: 'Business Consulting', icon: 'briefcase' },
  { name: 'Legal Advice', icon: 'shield' },
  { name: 'Health & Wellness', icon: 'heart' },
  { name: 'Technology', icon: 'monitor' },
  { name: 'Design & Creative', icon: 'edit-2' },
  { name: 'Finance', icon: 'trending-up' },
  { name: 'Personal Development', icon: 'target' },
  { name: 'Home & Lifestyle', icon: 'home' },
] as const;

export default function RegisterScreen({ navigation }: { navigation: any }) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;
  const register = useAuthStore((s) => s.register);
  const [step, setStep] = useState(1);
  const [accountType, setAccountType] = useState<AccountType>('seeker');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const stepFade = useRef(new Animated.Value(1)).current;
  const stepSlide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    stepFade.setValue(0);
    stepSlide.setValue(20);
    Animated.parallel([
      Animated.timing(stepFade, { toValue: 1, duration: 250, useNativeDriver: true }),
      Animated.timing(stepSlide, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start();
  }, [step]);

  const handleNext = () => {
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
    else handleRegister();
  };

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      const role = accountType === 'trainer' ? 'EXPERT' : accountType === 'buyer' ? 'BUYER' : 'SEEKER';
      await register({ name: name.trim(), email: email.trim(), password, role, accessCode: accountType === 'buyer' ? 'BUYER2024' : undefined });
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Registration failed';
      Alert.alert('Registration Failed', msg);
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (name: string) => {
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const renderStepIndicator = () => (
    <Flex justify="center" gap={2} mb={6}>
      {[1, 2, 3].map((s) => (
        <Box
          key={s}
          w={s === step ? 24 : 8}
          h={8}
          bg={s <= step ? 'accent' : 'border.light'}
          borderRadius="full"
        />
      ))}
    </Flex>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <LinearGradient
        colors={[colors.bg.brand, colors.bg.primary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24 }}
            keyboardShouldPersistTaps="handled"
          >
            <Box flex={1} pt={4}>
              {/* Header */}
              <Flex justify="space-between" align="center" mb={4}>
                <Pressable
                  onPress={() => step > 1 ? setStep(step - 1) : navigation.goBack()}
                  style={{
                    width: 40, height: 40, borderRadius: radii.full,
                    backgroundColor: colors.bg.tertiary,
                    justifyContent: 'center', alignItems: 'center',
                  }}
                >
                  <Feather name="arrow-left" size={20} color={colors.text.primary} />
                </Pressable>
                <Caption>{step} of 3</Caption>
              </Flex>

              {renderStepIndicator()}

              {/* Step Content */}
              <Animated.View
                key={step}
                style={{ opacity: stepFade, transform: [{ translateY: stepSlide }], flex: 1 }}
              >
                {step === 1 && (
                  <>
                    <Heading variant="title" mb={2}>Choose your role</Heading>
                    <Body color="secondary" mb={6}>
                      How would you like to use this platform?
                    </Body>

                    <Pressable
                      onPress={() => setAccountType('seeker')}
                      style={{
                        padding: spacing[5],
                        borderRadius: radii.lg,
                        borderWidth: 2,
                        borderColor: accountType === 'seeker' ? colors.accent : colors.border.light,
                        backgroundColor: accountType === 'seeker' ? colors.bg.brand : colors.card.bg,
                        marginBottom: spacing[4],
                        ...(accountType === 'seeker' ? theme.shadows.brand : theme.shadows.sm),
                      }}
                    >
                      <Flex direction="row" align="center" gap={4}>
                        <Box
                          w={56} h={56}
                          bg={accountType === 'seeker' ? 'accent' : 'tertiary'}
                          borderRadius="xl"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Feather
                            name="search"
                            size={24}
                            color={accountType === 'seeker' ? colors.black : colors.text.secondary}
                          />
                        </Box>
                        <Box flex={1}>
                          <Body weight="600" size="lg">Find Experts</Body>
                          <Caption>Browse experts, get advice, book consultations</Caption>
                        </Box>
                        <Box
                          w={24} h={24} borderRadius="full" borderWidth={2}
                          borderColor={accountType === 'seeker' ? colors.accent : colors.border.medium}
                          alignItems="center" justifyContent="center"
                        >
                          {accountType === 'seeker' && (
                            <Box w={14} h={14} borderRadius="full" bg="accent" />
                          )}
                        </Box>
                      </Flex>
                    </Pressable>

                    <Pressable
                      onPress={() => setAccountType('buyer')}
                      style={{
                        padding: spacing[5],
                        borderRadius: radii.lg,
                        borderWidth: 2,
                        borderColor: accountType === 'buyer' ? colors.accent : colors.border.light,
                        backgroundColor: accountType === 'buyer' ? colors.bg.brand : colors.card.bg,
                        marginBottom: spacing[4],
                        ...(accountType === 'buyer' ? theme.shadows.brand : theme.shadows.sm),
                      }}
                    >
                      <Flex direction="row" align="center" gap={4}>
                        <Box
                          w={56} h={56}
                          bg={accountType === 'buyer' ? 'accent' : 'tertiary'}
                          borderRadius="xl"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Feather
                            name="shopping-bag"
                            size={24}
                            color={accountType === 'buyer' ? colors.black : colors.text.secondary}
                          />
                        </Box>
                        <Box flex={1}>
                          <Body weight="600" size="lg">Purchase Services</Body>
                          <Caption>Buy expert services, access exclusive deals</Caption>
                        </Box>
                        <Box
                          w={24} h={24} borderRadius="full" borderWidth={2}
                          borderColor={accountType === 'buyer' ? colors.accent : colors.border.medium}
                          alignItems="center" justifyContent="center"
                        >
                          {accountType === 'buyer' && (
                            <Box w={14} h={14} borderRadius="full" bg="accent" />
                          )}
                        </Box>
                      </Flex>
                    </Pressable>

                    <Pressable
                      onPress={() => setAccountType('trainer')}
                      style={{
                        padding: spacing[5],
                        borderRadius: radii.lg,
                        borderWidth: 2,
                        borderColor: accountType === 'trainer' ? colors.accent : colors.border.light,
                        backgroundColor: accountType === 'trainer' ? colors.bg.brand : colors.card.bg,
                        ...(accountType === 'trainer' ? theme.shadows.brand : theme.shadows.sm),
                      }}
                    >
                      <Flex direction="row" align="center" gap={4}>
                        <Box
                          w={56} h={56}
                          bg={accountType === 'trainer' ? 'accent' : 'tertiary'}
                          borderRadius="xl"
                          alignItems="center"
                          justifyContent="center"
                        >
                          <Feather
                            name="briefcase"
                            size={24}
                            color={accountType === 'trainer' ? colors.black : colors.text.secondary}
                          />
                        </Box>
                        <Box flex={1}>
                          <Body weight="600" size="lg">Offer Your Services</Body>
                          <Caption>List your expertise, manage clients, grow your reach</Caption>
                        </Box>
                        <Box
                          w={24} h={24} borderRadius="full" borderWidth={2}
                          borderColor={accountType === 'trainer' ? colors.accent : colors.border.medium}
                          alignItems="center" justifyContent="center"
                        >
                          {accountType === 'trainer' && (
                            <Box w={14} h={14} borderRadius="full" bg="accent" />
                          )}
                        </Box>
                      </Flex>
                    </Pressable>
                  </>
                )}

                {step === 2 && (
                  <>
                    <Heading variant="title" mb={2}>Create your account</Heading>
                    <Body color="secondary" mb={6}>
                      {accountType === 'trainer' ? 'Set up your expert profile' : 'Tell us about yourself'}
                    </Body>

                    <Card elevation="floating" padding={5}>
                      <Input
                        label="Full name"
                        placeholder="John Doe"
                        value={name}
                        onChangeText={setName}
                        leftIcon={
                          <Feather name="user" size={18} color={colors.accent} />
                        }
                      />

                      <Input
                        label="Email"
                        placeholder="your@email.com"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        leftIcon={
                          <Feather name="mail" size={18} color={colors.accent} />
                        }
                      />

                      <Input
                        label="Password"
                        placeholder="Min. 8 characters"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        leftIcon={
                          <Feather name="lock" size={18} color={colors.accent} />
                        }
                      />

                      <Caption mt={2}>
                        By signing up, you agree to our{' '}
                        <Caption
                          color="link"
                          weight="600"
                          onPress={() => {}}
                        >
                          Terms of Service
                        </Caption>
                        {' '}and{' '}
                        <Caption
                          color="link"
                          weight="600"
                          onPress={() => {}}
                        >
                          Privacy Policy
                        </Caption>
                      </Caption>
                    </Card>
                  </>
                )}

                {step === 3 && (
                  <>
                    <Heading variant="title" mb={2}>
                      {accountType === 'trainer' ? 'Your Expertise' : 'Your Interests'}
                    </Heading>
                    <Body color="secondary" mb={6}>
                      {accountType === 'trainer'
                        ? 'Select the categories you offer services in'
                        : "Choose topics you'd like to explore"}
                    </Body>

                    <Card elevation="floating" padding={5}>
                      <Flex gap={2} flexWrap="wrap">
                        {CATEGORIES.map((category) => {
                          const selected = selectedCategories.includes(category.name);
                          return (
                            <Pressable
                              key={category.name}
                              onPress={() => toggleCategory(category.name)}
                              style={{
                                flexDirection: 'row', alignItems: 'center', gap: 8,
                                paddingHorizontal: 16, paddingVertical: 10,
                                borderRadius: radii.full,
                                backgroundColor: selected ? colors.bg.brand : colors.bg.secondary,
                                borderWidth: 1.5,
                                borderColor: selected ? colors.border.brand : colors.border.light,
                              }}
                            >
                              <Feather
                                name={category.icon as any}
                                size={16}
                                color={selected ? colors.text.brand : colors.text.secondary}
                              />
                              <Body
                                weight={selected ? '600' : '400'}
                                color={selected ? 'brand' : 'secondary'}
                              >
                                {category.name}
                              </Body>
                            </Pressable>
                          );
                        })}
                      </Flex>
                    </Card>
                  </>
                )}
              </Animated.View>

              {/* Bottom Action */}
              <Box mt="auto" mb={4}>
                <Button
                  variant="primary"
                  size="xl"
                  fullWidth
                  loading={loading}
                  onPress={handleNext}
                >
                  {step === 3 ? 'Create Account' : 'Continue'}
                </Button>

                <Flex justify="center" gap={1} mt={3}>
                  <Body color="secondary">Already have an account?</Body>
                  <Button variant="tertiary" size="sm" onPress={() => navigation.navigate('Login')}>
                    Log In
                  </Button>
                </Flex>
              </Box>
            </Box>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}
