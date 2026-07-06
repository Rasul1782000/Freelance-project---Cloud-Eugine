import React, { useEffect, useState, useCallback } from 'react';
import { ScrollView, RefreshControl, View, Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Caption, Overline, Card, Button, Badge, Avatar, ProgressRing } from '@shared';
import { Icon } from '@components/Icon';

const CATEGORIES = [
  { name: 'Strength', icon: 'Dumbbell', color: '#4ADE80' },
  { name: 'Cardio', icon: 'Heart', color: '#F97316' },
  { name: 'Yoga', icon: 'Sun', color: '#A855F7' },
  { name: 'HIIT', icon: 'Zap', color: '#EF4444' },
  { name: 'Mobility', icon: 'Activity', color: '#3B82F6' },
  { name: 'Nutrition', icon: 'Apple', color: '#22C55E' },
];

const QUICK_STATS = [
  { label: 'Workouts', value: '12', unit: 'this week' },
  { label: 'Streak', value: '7', unit: 'days' },
  { label: 'Volume', value: '24.5k', unit: 'lbs total' },
  { label: 'Recovery', value: '92%', unit: 'sleep score' },
];

const RECOMMENDED_TRAINERS = [
  { id: 1, name: 'Sarah Chen', specialty: 'Strength & HIIT', rating: 4.9, sessions: 342, rate: 49, location: 'SOMA, SF' },
  { id: 2, name: 'Marcus Johnson', specialty: 'Powerlifting', rating: 4.8, sessions: 256, rate: 59, location: 'Mission, SF' },
  { id: 3, name: 'Emma Williams', specialty: 'Yoga & Mobility', rating: 4.9, sessions: 412, rate: 44, location: 'Online' },
];

export default function HomeScreen({ navigation }: { navigation: any }) {
  const { theme } = useTheme();
  const { colors, spacing, radii, shadows } = theme;
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => setLoading(false), 1000);
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setRefreshing(false);
    }, 1000);
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <Box px={4} pt={2} pb={6}>
          <LinearGradient
            colors={['#14532D', '#166534', '#15803D']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: radii['2xl'],
              padding: spacing[5],
              gap: spacing[3],
            }}
          >
            <Flex justify="space-between" align="flex-start">
              <Box>
                <Overline color="inverse" mb={1}>WELCOME BACK</Overline>
                <Heading variant="title" color="inverse">Ready to crush it?</Heading>
              </Box>
              <Avatar name="Alex Rivera" size="md" showBadge badgeColor="#F59E0B" />
            </Flex>

            <Box bg="rgba(255,255,255,0.1)" borderRadius="md" p={3} mt={2}>
              <Flex justify="space-between" align="center">
                <Box>
                  <Caption color="inverse" opacity={0.8}>Today's Training</Caption>
                  <Body color="inverse" weight="600">Upper Body Strength</Body>
                  <Caption color="inverse" opacity={0.7} mt={1}>Week 3 • Day 2 • 60 min</Caption>
                </Box>
                <Button variant="primary" size="md" onPress={() => navigation.navigate('Workout')}>
                  Start
                </Button>
              </Flex>
            </Box>

            <Flex gap={3} mt={1}>
              <ProgressRing progress={0.71} size={48} variant="primary" showLabel label="Week" value="3/5" />
              <Box>
                <Body color="inverse" weight="600">Next Session</Body>
                <Caption color="inverse" opacity={0.7}>Tomorrow 6:00 AM • Sarah Chen</Caption>
              </Box>
            </Flex>
          </LinearGradient>
        </Box>

        {/* Quick Stats */}
        <Box px={4} mb={5}>
          <Box flexDirection="row" gap={2}>
            {QUICK_STATS.map((stat, i) => (
              <Card key={i} elevation="raised" padding={3} borderRadius="lg" style={{ flex: 1 }}>
                <Caption mb={1}>{stat.label}</Caption>
                <Body weight="700" size={20}>{stat.value}</Body>
                <Caption mt={1}>{stat.unit}</Caption>
              </Card>
            ))}
          </Box>
        </Box>

        {/* Categories */}
        <Box px={4} mb={5}>
          <Flex justify="space-between" align="center" mb={3}>
            <Heading variant="heading">Explore Training</Heading>
            <Button variant="ghost" size="sm" onPress={() => navigation.navigate('Search' as never)}>
              View All
            </Button>
          </Flex>
          <Box flexDirection="row" flexWrap="wrap" gap={2}>
            {CATEGORIES.map((cat, i) => (
              <Pressable
                key={cat.name}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 999,
                  backgroundColor: '#F0FDF4',
                  borderWidth: 1,
                  borderColor: '#BBF7D0',
                }}
                onPress={() => navigation.navigate('Search' as never)}
              >
                <Icon name={cat.icon as any} size={14} color={cat.color} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: '#15803D' }}>{cat.name}</Text>
              </Pressable>
            ))}
          </Box>
        </Box>

        {/* Continue Program */}
        <Box px={4} mb={5}>
          <Flex justify="space-between" align="center" mb={3}>
            <Heading variant="heading">Your Programs</Heading>
            <Button variant="ghost" size="sm" onPress={() => navigation.navigate('Programs')}>
              Browse
            </Button>
          </Flex>
          <Card elevation="floating" padding={0} borderRadius="lg">
            <Box flexDirection="row">
              <Box
                w={100}
                h={140}
                bg="brand"
                style={{
                  borderTopLeftRadius: radii.lg,
                  borderBottomLeftRadius: radii.lg,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="Dumbbell" size={32} color="#4ADE80" />
              </Box>
              <Box flex={1} p={3} justify="center">
                <Badge variant="success" size="sm" label="In Progress" dot />
                <Body weight="600" mt={2}>Build Strength</Body>
                <Caption mb={2}>Week 3 of 8 • Intermediate</Caption>
                <Box style={{ height: 4, backgroundColor: colors.border.light, borderRadius: 2 }}>
                  <Box style={{ width: '37%', height: 4, backgroundColor: colors.accent, borderRadius: 2 }} />
                </Box>
                <Caption mt={1}>37% complete</Caption>
              </Box>
            </Box>
          </Card>
        </Box>

        {/* Recommended Trainers */}
        <Box px={4} mb={6}>
          <Flex justify="space-between" align="center" mb={3}>
            <Heading variant="heading">Top Trainers</Heading>
            <Button variant="ghost" size="sm" onPress={() => navigation.navigate('Search' as never)}>
              See All
            </Button>
          </Flex>
          <Box gap={3}>
            {RECOMMENDED_TRAINERS.map((trainer) => (
              <Card
                key={trainer.id}
                elevation="raised"
                padding={3}
                borderRadius="lg"
                onPress={() => navigation.navigate('TrainerDetail', { trainerId: trainer.id })}
              >
                <Flex gap={3}>
                  <Avatar name={trainer.name} size="lg" />
                  <Box flex={1}>
                    <Body weight="600">{trainer.name}</Body>
                    <Caption>{trainer.specialty}</Caption>
                    <Flex gap={2} mt={1}>
                      <Flex align="center" gap={1}>
                        <Icon name="Star" size={12} color="#F59E0B" />
                        <Caption>{trainer.rating}</Caption>
                      </Flex>
                      <Caption>•</Caption>
                      <Caption>{trainer.sessions} sessions</Caption>
                    </Flex>
                  </Box>
                  <Box align="flex-end" justify="center">
                    <Body weight="700" color="brand">${trainer.rate}</Body>
                    <Caption>/session</Caption>
                  </Box>
                </Flex>
              </Card>
            ))}
          </Box>
        </Box>
      </ScrollView>
    </SafeAreaView>
  );
}

