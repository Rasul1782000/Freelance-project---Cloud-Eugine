import React, { useState, useRef, useEffect } from 'react';
import { Animated, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Caption, Card, Button, Input } from '@shared';
import { useAuthStore } from '../../store/authStore';

export default function LoginScreen({ navigation }: { navigation: any }) {
  const { theme } = useTheme();
  const { colors } = theme;
  const login = useAuthStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      Animated.spring(logoScale, { toValue: 1, damping: 8, stiffness: 100, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 2000, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      const msg = error?.response?.data?.message || error?.message || 'Login failed';
      Alert.alert('Login Failed', msg);
    } finally {
      setLoading(false);
    }
  };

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
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 24 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Box w="100%" maxW={440} alignSelf="center">
              {/* Logo */}
              <Box alignItems="center" mb={6}>
                <Animated.View style={{ transform: [{ scale: logoScale }] }}>
                  <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                    <Box
                      w={80} h={80} borderRadius="full"
                      bg="brand" alignItems="center" justifyContent="center"
                      shadow="brand"
                    >
                      <Feather name="calendar" size={34} color={colors.text.brand} />
                    </Box>
                  </Animated.View>
                </Animated.View>
              </Box>

              {/* Hero */}
              <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                <Box alignItems="center" mb={6}>
                  <Heading variant="headline" textAlign="center" mb={1}>Welcome Back</Heading>
                  <Box w={44} h={3} borderRadius="full" mb={2} style={{ backgroundColor: colors.accent }} />
                  <Body color="secondary" textAlign="center">
                    Log in to book your next appointment
                  </Body>
                </Box>

                {/* Form Card */}
                <Card elevation="floating" padding={5} mb={5}>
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
                    placeholder="Enter your password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    leftIcon={
                      <Feather name="lock" size={18} color={colors.accent} />
                    }
                  />

                  <Box alignItems="flex-end" mb={2}>
                    <Button variant="tertiary" size="sm" onPress={() => navigation.navigate('ForgotPassword')}>
                      Forgot Password?
                    </Button>
                  </Box>

                  <Button
                    variant="primary"
                    size="xl"
                    fullWidth
                    loading={loading}
                    onPress={handleLogin}
                  >
                    Sign In
                  </Button>
                </Card>

                {/* Divider */}
                <Flex align="center" gap={3} mt={3} mb={5}>
                  <Box flex={1} h={1} borderRadius="full" style={{ backgroundColor: colors.border.medium }} />
                  <Caption color="tertiary">or continue with</Caption>
                  <Box flex={1} h={1} borderRadius="full" style={{ backgroundColor: colors.border.medium }} />
                </Flex>

                {/* Social Buttons */}
                <Flex gap={4} align="stretch">
                  <Box flex={1}>
                    <Button variant="outline" size="md" fullWidth onPress={() => {}}>
                      <Flex gap={2} justify="center">
                        <Feather name="box" size={18} color={colors.text.primary} />
                        <Body weight="600">Apple</Body>
                      </Flex>
                    </Button>
                  </Box>
                  <Box flex={1}>
                    <Button variant="outline" size="md" fullWidth onPress={() => {}}>
                      <Flex gap={2} justify="center">
                        <Body size={16} weight="700" color="secondary">G</Body>
                        <Body weight="600">Google</Body>
                      </Flex>
                    </Button>
                  </Box>
                </Flex>

                {/* Register Link */}
                <Flex justify="center" align="center" gap={1} mt={6} mb={2}>
                  <Body color="secondary">Don't have an account?</Body>
                  <Button variant="tertiary" size="sm" onPress={() => navigation.navigate('Register')}>
                    Sign Up
                  </Button>
                </Flex>
              </Animated.View>
            </Box>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}
