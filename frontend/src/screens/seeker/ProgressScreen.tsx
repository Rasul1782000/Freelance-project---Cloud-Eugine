import React, { useState } from 'react';
import { ScrollView, Pressable, View, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Caption, Card, Badge, Overline, Button, ProgressRing, Avatar } from '@shared';
import { Icon } from '@components/Icon';

type TimeRange = 'week' | 'month' | 'year';
type MetricType = 'volume' | 'frequency' | 'weight_avg';

const WEEKLY_DATA = [
  { day: 'Mon', volume: 8500, sessions: 1, weightAvg: 185 },
  { day: 'Tue', volume: 0, sessions: 0, weightAvg: 0 },
  { day: 'Wed', volume: 7200, sessions: 1, weightAvg: 190 },
  { day: 'Thu', volume: 0, sessions: 0, weightAvg: 0 },
  { day: 'Fri', volume: 9200, sessions: 1, weightAvg: 195 },
  { day: 'Sat', volume: 5400, sessions: 1, weightAvg: 180 },
  { day: 'Sun', volume: 0, sessions: 0, weightAvg: 0 },
];

const STREAK_DATA = [
  { date: '2026-06-24', completed: true },
  { date: '2026-06-25', completed: true },
  { date: '2026-06-26', completed: true },
  { date: '2026-06-27', completed: false },
  { date: '2026-06-28', completed: false },
  { date: '2026-06-29', completed: true },
  { date: '2026-06-30', completed: true },
];

const MEASUREMENTS = [
  { date: 'Jun 1', weight: 185, bodyFat: 18.5, chest: 42, waist: 34, bicep: 15.5 },
  { date: 'Jun 8', weight: 183, bodyFat: 17.8, chest: 42.5, waist: 33.5, bicep: 15.8 },
  { date: 'Jun 15', weight: 182, bodyFat: 17.2, chest: 43, waist: 33, bicep: 16 },
  { date: 'Jun 22', weight: 181, bodyFat: 16.8, chest: 43.5, waist: 32.5, bicep: 16.2 },
];

const EXERCISE_PRS = [
  { name: 'Barbell Back Squat', pr: 315, unit: 'lbs', date: 'Jun 15', improvement: '+15' },
  { name: 'Bench Press', pr: 225, unit: 'lbs', date: 'Jun 10', improvement: '+10' },
  { name: 'Deadlift', pr: 405, unit: 'lbs', date: 'Jun 20', improvement: '+20' },
  { name: 'Pull-ups', pr: 15, unit: 'reps', date: 'Jun 18', improvement: '+3' },
];

const DAYS_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function ProgressScreen({ navigation }: { navigation: any }) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;
  const [range, setRange] = useState<TimeRange>('week');
  const [activeMetric, setActiveMetric] = useState<MetricType>('volume');
  const [showMeasurementForm, setShowMeasurementForm] = useState(false);

  const maxVolume = Math.max(...WEEKLY_DATA.map((d) => d.volume));

  const currentStreak = STREAK_DATA.filter((d) => d.completed).length;

  const weightChange = MEASUREMENTS[0].weight - MEASUREMENTS[MEASUREMENTS.length - 1].weight;
  const bicepChange = MEASUREMENTS[MEASUREMENTS.length - 1].bicep - MEASUREMENTS[0].bicep;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <Box px={4} pt={3} mb={4}>
          <Flex justify="space-between" align="center" mb={3}>
            <Heading variant="title">Your Progress</Heading>
            <Avatar name="Alex Rivera" size="md" showBadge />
          </Flex>
        </Box>

        {/* Quick Stat Cards */}
        <Box px={4} mb={5}>
          <Flex gap={2}>
            <Card elevation="raised" padding={3} borderRadius="lg" style={{ flex: 1 }}>
              <Caption mb={1}>Current Streak</Caption>
              <Flex align="center" gap={1}>
                <Icon name="TrendingUp" size={16} color={colors.accent} />
                <Body weight="700" size="xl">{currentStreak}</Body>
                <Caption>days</Caption>
              </Flex>
            </Card>

            <Card elevation="raised" padding={3} borderRadius="lg" style={{ flex: 1 }}>
              <Caption mb={1}>Weight</Caption>
              <Flex align="center" gap={1}>
                <Body weight="700" size="xl">{MEASUREMENTS[MEASUREMENTS.length - 1].weight}</Body>
                <Body size="sm" color={weightChange > 0 ? 'error' : 'brand'} weight="600">
                  {weightChange > 0 ? '+' : ''}{weightChange}
                </Body>
              </Flex>
              <Caption>lbs</Caption>
            </Card>

            <Card elevation="raised" padding={3} borderRadius="lg" style={{ flex: 1 }}>
              <Caption mb={1}>Body Fat</Caption>
              <Body weight="700" size="xl">{MEASUREMENTS[MEASUREMENTS.length - 1].bodyFat}</Body>
              <Caption>%</Caption>
            </Card>
          </Flex>
        </Box>

        {/* Weekly Streak Calendar */}
        <Box px={4} mb={5}>
          <Heading variant="subheading" mb={3}>This Week</Heading>
          <Card elevation="raised" padding={4} borderRadius="lg">
            <Flex justify="space-between" align="center" mb={3}>
              <Body weight="600">Streak Calendar</Body>
              <Badge variant="success" size="sm" label={`${currentStreak} day streak`} icon={<Icon name="Award" size={12} color="#15803D" />} />
            </Flex>
            <Flex justify="space-between">
              {WEEKLY_DATA.map((day, i) => {
                const hasWorkout = day.sessions > 0;
                return (
                  <Box key={i} alignItems="center" gap={1}>
                    <Caption>{DAYS_SHORT[(new Date().getDay() + i) % 7]}</Caption>
                    <Box
                      w={36} h={36}
                      bg={hasWorkout ? 'accent' : 'tertiary'}
                      borderRadius="lg"
                      alignItems="center"
                      justifyContent="center"
                      opacity={hasWorkout ? 1 : 0.4}
                    >
                      {hasWorkout ? (
                        <Icon name="Check" size={16} color={colors.white} />
                      ) : (
                        <Icon name="Minus" size={14} color={colors.text.tertiary} />
                      )}
                    </Box>
                    <Caption size={9}>{day.sessions > 0 ? `${day.sessions}` : '-'}</Caption>
                  </Box>
                );
              })}
            </Flex>
          </Card>
        </Box>

        {/* Weekly Volume Chart */}
        <Box px={4} mb={5}>
          <Heading variant="subheading" mb={3}>Training Volume</Heading>
          <Card elevation="raised" padding={4} borderRadius="lg">
            <Flex justify="space-between" align="center" mb={4}>
              <Flex gap={1}>
                {(['volume', 'frequency', 'weight_avg'] as MetricType[]).map((m) => (
                  <Pressable key={m} onPress={() => setActiveMetric(m)}
                    style={{
                      paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999,
                      backgroundColor: activeMetric === m ? colors.accent : colors.bg.secondary,
                    }}
                  >
                    <Caption color={activeMetric === m ? 'inverse' : 'primary'} weight="600">
                      {m === 'volume' ? 'Volume' : m === 'frequency' ? 'Sessions' : 'Avg Wt'}
                    </Caption>
                  </Pressable>
                ))}
              </Flex>
            </Flex>

            <Flex justify="space-between" style={{ height: 120 }}>
              {WEEKLY_DATA.map((day, i) => {
                const value = activeMetric === 'volume' ? day.volume : activeMetric === 'frequency' ? day.sessions * 100 : day.weightAvg;
                const h = maxVolume > 0 ? (value / maxVolume) * 100 : 0;
                return (
                  <Box key={i} alignItems="center" style={{ flex: 1 }}>
                    <Body>{activeMetric === 'volume' ? (day.volume / 1000).toFixed(1) + 'k' : value > 0 ? value.toString() : ''}</Body>
                    <Box w={20} h={h > 0 ? h : 2} style={{
                      backgroundColor: day.volume > 0 ? colors.accent : colors.border.light,
                      borderRadius: 3, marginTop: 4,
                    }} />
                    <Caption mt={2}>{DAYS_SHORT[(new Date().getDay() + i) % 7]}</Caption>
                  </Box>
                );
              })}
            </Flex>
          </Card>
        </Box>

        {/* Body Measurements Chart */}
        <Box px={4} mb={5}>
          <Heading variant="subheading" mb={3}>Body Measurements</Heading>
          <Card elevation="raised" padding={4} borderRadius="lg">
            <Flex justify="space-between" align="center" mb={3}>
              <Body weight="600">Weight Trend</Body>
              <Button variant="ghost" size="sm" onPress={() => setShowMeasurementForm(true)} leftIcon={<Icon name="Edit" size={14} />}>
                Log
              </Button>
            </Flex>

            <Flex justify="space-between" style={{ height: 100, position: 'relative' }}>
              {MEASUREMENTS.map((m, i) => {
                const minW = Math.min(...MEASUREMENTS.map((x) => x.weight));
                const maxW = Math.max(...MEASUREMENTS.map((x) => x.weight));
                const range = maxW - minW || 1;
                const h = ((m.weight - minW) / range) * 80;
                return (
                  <Box key={m.date} alignItems="center" style={{ flex: 1 }}>
                    <Body weight="600">{m.weight}</Body>
                    <Box w={8} h={Math.max(4, 80 - h)} style={{ backgroundColor: colors.accent, borderRadius: 4, marginTop: 4 }} />
                    <Caption mt={2} size={9}>{m.date}</Caption>
                  </Box>
                );
              })}
            </Flex>

            <Flex gap={2} mt={4} flexWrap="wrap">
              {[
                { label: 'Weight', value: `${MEASUREMENTS[MEASUREMENTS.length - 1].weight} lbs` },
                { label: 'Body Fat', value: `${MEASUREMENTS[MEASUREMENTS.length - 1].bodyFat}%` },
                { label: 'Chest', value: `${MEASUREMENTS[MEASUREMENTS.length - 1].chest} in` },
                { label: 'Waist', value: `${MEASUREMENTS[MEASUREMENTS.length - 1].waist} in` },
                { label: 'Biceps', value: `${MEASUREMENTS[MEASUREMENTS.length - 1].bicep} in` },
              ].map((m) => (
                <Box key={m.label} style={{ flex: 1, minWidth: '30%' }}>
                  <Caption>{m.label}</Caption>
                  <Body weight="600">{m.value}</Body>
                </Box>
              ))}
            </Flex>
          </Card>
        </Box>

        {/* Personal Records */}
        <Box px={4} mb={5}>
          <Heading variant="subheading" mb={3}>Personal Records</Heading>
          <Card elevation="raised" padding={0} borderRadius="lg">
            {EXERCISE_PRS.map((pr, i) => (
              <Box key={pr.name} p={3} style={{ borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.border.light }}>
                <Flex justify="space-between" align="center">
                  <Box flex={1}>
                    <Flex align="center" gap={2}>
                      <Icon name="Award" size={14} color="#F59E0B" />
                      <Body weight="600">{pr.name}</Body>
                    </Flex>
                    <Flex align="center" gap={1} mt={1}>
                      <Body weight="700" size="lg" color="brand">{pr.pr}</Body>
                      <Caption>{pr.unit}</Caption>
                      <Caption>|</Caption>
                      <Badge variant="success" size="sm" label={pr.improvement} />
                      <Caption>{pr.date}</Caption>
                    </Flex>
                  </Box>
                  <Icon name="ChevronRight" size={14} color={colors.text.tertiary} />
                </Flex>
              </Box>
            ))}
          </Card>
        </Box>

        {/* Overall Progress Rings */}
        <Box px={4} mb={5}>
          <Heading variant="subheading" mb={3}>Program Progress</Heading>
          <Card elevation="raised" padding={4} borderRadius="lg">
            <Flex justify="space-between">
              {[
                { label: 'Build Strength', value: '37%', progress: 0.37 },
                { label: 'Weekly Goal', value: '71%', progress: 0.71 },
                { label: 'Overall', value: '48%', progress: 0.48 },
              ].map((p) => (
                <Box key={p.label} alignItems="center" gap={1}>
                  <ProgressRing progress={p.progress} size={64} variant="primary" showLabel value={p.value} />
                  <Caption textAlign="center">{p.label}</Caption>
                </Box>
              ))}
            </Flex>
          </Card>
        </Box>
      </ScrollView>
    </SafeAreaView>
  );
}