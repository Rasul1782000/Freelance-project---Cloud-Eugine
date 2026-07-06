import React, { useState, useRef, useEffect } from 'react';
import { Pressable, Animated, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Card, Button, Input } from '@shared';
import { showToast } from '../../components/Toast';
import { authService } from '../../services/endpoints';

const ForgotPasswordScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { colors, radii } = theme;
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (sent) {
      Animated.spring(scaleAnim, {
        toValue: 1, damping: 6, stiffness: 100, useNativeDriver: true,
      }).start();
    }
  }, [sent]);

  const handleSend = async () => {
    if (!email.trim()) {
      showToast({ type: 'error', title: 'Email required' });
      return;
    }
    setLoading(true);
    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch {
      setSent(true);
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
            contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24 }}
            keyboardShouldPersistTaps="handled"
          >
            <Box pt={4}>
              <Pressable
                onPress={() => navigation.goBack()}
                style={{
                  width: 40, height: 40, borderRadius: radii.full,
                  backgroundColor: colors.bg.tertiary,
                  justifyContent: 'center', alignItems: 'center',
                  marginBottom: 24,
                }}
              >
                <Feather name="arrow-left" size={20} color={colors.text.primary} />
              </Pressable>
            </Box>

            <Box alignItems="center" mb={6}>
              <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                <Box
                  w={80} h={80} borderRadius="full"
                  bg="brand" alignItems="center" justifyContent="center"
                  shadow="brand"
                >
                  <Feather name="key" size={32} color={colors.text.brand} />
                </Box>
              </Animated.View>
            </Box>

            {!sent ? (
              <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
                <Box alignItems="center" mb={5}>
                  <Heading variant="headline" mb={1}>Reset Password</Heading>
                  <Body color="secondary" textAlign="center">
                    Enter your email and we'll send you a reset link
                  </Body>
                </Box>

                <Card elevation="floating" padding={5}>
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

                  <Button
                    variant="primary"
                    size="xl"
                    fullWidth
                    loading={loading}
                    onPress={handleSend}
                  >
                    Send Reset Link
                  </Button>
                </Card>

                <Flex justify="center" gap={1} mt={5}>
                  <Body color="secondary">Remember your password?</Body>
                  <Body color="link" weight="600" onPress={() => navigation.navigate('Login')}>
                    Sign In
                  </Body>
                </Flex>
              </Animated.View>
            ) : (
              <Box alignItems="center" pt={4}>
                <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                  <Box
                    w={88} h={88} borderRadius="full"
                    bg="brand" alignItems="center" justifyContent="center"
                    shadow="brand" mb={5}
                  >
                    <Feather name="check-circle" size={40} color={colors.text.brand} />
                  </Box>
                </Animated.View>

                <Animated.View style={{ opacity: fadeAnim }}>
                  <Heading variant="headline" mb={1} textAlign="center">Check your email</Heading>
                  <Body color="secondary" textAlign="center" mb={6}>
                    If an account exists with that email, we've sent a password reset link.
                  </Body>

                  <Button
                    variant="outline"
                    size="xl"
                    fullWidth
                    onPress={() => navigation.navigate('Login')}
                  >
                    Back to Sign In
                  </Button>
                </Animated.View>
              </Box>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
};

export default ForgotPasswordScreen;
