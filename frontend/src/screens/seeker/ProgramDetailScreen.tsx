import React, { useState } from 'react';
import { ScrollView, Pressable, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Caption, Card, Badge, Overline, Button, Avatar, ProgressRing } from '@shared';
import { Icon } from '@components/Icon';

const WEEK_DATA = [
  { week: 1, focus: 'Foundation', days: [
    { day: 1, name: 'Lower Body Strength', exercises: 6, duration: '55 min', completed: true },
    { day: 2, name: 'Upper Body Strength', exercises: 5, duration: '50 min', completed: true },
    { day: 3, name: 'Active Recovery', exercises: 4, duration: '30 min', completed: true },
    { day: 4, name: 'Full Body Push', exercises: 6, duration: '55 min', completed: false },
  ]},
  { week: 2, focus: 'Volume Building', days: [
    { day: 1, name: 'Lower Body Hypertrophy', exercises: 7, duration: '60 min', completed: true },
    { day: 2, name: 'Upper Body Hypertrophy', exercises: 6, duration: '55 min', completed: false },
    { day: 3, name: 'Conditioning', exercises: 5, duration: '40 min', completed: false },
  ]},
  { week: 3, focus: 'Intensification', days: [
    { day: 1, name: 'Lower Body Strength', exercises: 5, duration: '55 min', completed: false },
    { day: 2, name: 'Upper Body Strength', exercises: 5, duration: '50 min', completed: false },
  ]},
];

const EXERCISE_PREVIEW = [
  { name: 'Barbell Back Squat', sets: 4, reps: '6-8', weight: '225', muscle: 'Quads, Glutes', equipment: 'Barbell' },
  { name: 'Romanian Deadlift', sets: 3, reps: '8-10', weight: '185', muscle: 'Hamstrings, Glutes', equipment: 'Barbell' },
  { name: 'Walking Lunges', sets: 3, reps: '12/leg', weight: 'BW', muscle: 'Quads, Glutes', equipment: 'Bodyweight' },
  { name: 'Leg Press', sets: 3, reps: '10-12', weight: '360', muscle: 'Quads, Glutes', equipment: 'Machine' },
  { name: 'Calf Raises', sets: 3, reps: '15-20', weight: '135', muscle: 'Calves', equipment: 'Smith Machine' },
  { name: 'Plank', sets: 3, reps: '45s', weight: 'BW', muscle: 'Core', equipment: 'Bodyweight' },
];

export default function ProgramDetailScreen({ navigation, route }: { navigation: any; route: any }) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;
  const [expandedWeek, setExpandedWeek] = useState(3);
  const [isEnrolled, setIsEnrolled] = useState(false);

  const toggleWeek = (week: number) => {
    setExpandedWeek(expandedWeek === week ? -1 : week);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero */}
        <Box px={4} pt={2} mb={4}>
          <LinearGradient
            colors={['#0F172A', '#1E293B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: radii['2xl'], overflow: 'hidden' }}
          >
            <Box p={5}>
              <Flex justify="space-between" align="flex-start" mb={3}>
                <Pressable onPress={() => navigation.goBack()}>
                  <Icon name="ArrowLeft" size={20} color={colors.white} />
                </Pressable>
                <Flex align="center" gap={1}>
                  <Icon name="Star" size={14} color="#F59E0B" />
                  <Body color="inverse" weight="600">4.8</Body>
                  <Caption color="inverse" opacity={0.7}>(1,247)</Caption>
                </Flex>
              </Flex>

              <Heading variant="title" color="inverse">Build Strength</Heading>
              <Flex gap={2} mt={2} mb={3}>
                <Badge variant="info" size="sm" label="Intermediate" />
                <Badge variant="success" size="sm" label="8 Weeks" />
                <Badge variant="brand" size="sm" label="4x/Week" />
              </Flex>

              <Flex align="center" gap={3}>
                <Avatar name="Marcus Johnson" size="md" />
                <Box>
                  <Body color="inverse" weight="600">Marcus Johnson</Body>
                  <Caption color="inverse" opacity={0.7}>Certified Strength Coach • CSCS</Caption>
                </Box>
              </Flex>

              <Flex gap={4} mt={4}>
                <Box>
                  <Overline color="inverse" opacity={0.6}>PROGRAM GOAL</Overline>
                  <Body color="inverse" weight="600">Build functional strength & muscle mass</Body>
                </Box>
                <Box>
                  <Overline color="inverse" opacity={0.6}>DESCRIPTION</Overline>
                  <Body color="inverse" opacity={0.85}>
                    A comprehensive 8-week program designed to build raw strength through progressive overload. 
                    Each phase targets different adaptations, from neural efficiency to muscle hypertrophy.
                  </Body>
                </Box>
              </Flex>
            </Box>
          </LinearGradient>
        </Box>

        {/* Stats Row */}
        <Box px={4} mb={5}>
          <Flex gap={2}>
            {[
              { label: 'Duration', value: '8 wks' },
              { label: 'Sessions', value: '32' },
              { label: 'Est. Time', value: '28 hrs' },
              { label: 'Difficulty', value: '4.2' },
            ].map((stat, i) => (
              <Card key={i} elevation="flat" padding={3} borderRadius="md" style={{ flex: 1 }}>
                <Caption mb={1}>{stat.label}</Caption>
                <Body weight="700">{stat.value}</Body>
              </Card>
            ))}
          </Flex>
        </Box>

        {/* Progress (if enrolled) */}
        {isEnrolled && (
          <Box px={4} mb={5}>
            <Card elevation="raised" padding={4} borderRadius="lg">
              <Flex justify="space-between" align="center">
                <Box>
                  <Overline>YOUR PROGRESS</Overline>
                  <Body weight="600" mt={1}>Week 3 of 8</Body>
                  <Caption>37% complete</Caption>
                  <Box mt={2} style={{ width: 200, height: 6, backgroundColor: colors.border.light, borderRadius: 3 }}>
                    <Box style={{ width: '37%', height: 6, backgroundColor: colors.accent, borderRadius: 3 }} />
                  </Box>
                </Box>
                <ProgressRing progress={0.37} size={64} variant="primary" showLabel value="12/32" />
              </Flex>
            </Card>
          </Box>
        )}

        {/* Week Breakdown */}
        <Box px={4} mb={5}>
          <Overline mb={3} weight="600">PROGRAM STRUCTURE</Overline>
          {WEEK_DATA.map((week) => (
            <Card key={week.week} elevation="flat" padding={0} borderRadius="lg" mb={2}>
              <Pressable onPress={() => toggleWeek(week.week)} style={{ padding: spacing[4] }}>
                <Flex justify="space-between" align="center">
                  <Flex align="center" gap={3}>
                    <Box w={40} h={40} bg={expandedWeek === week.week ? 'accent' : 'tertiary'} borderRadius="lg" alignItems="center" justifyContent="center">
                      <Body weight="700" color={expandedWeek === week.week ? 'inverse' : 'primary'}>{week.week}</Body>
                    </Box>
                    <Box>
                      <Body weight="600">Week {week.week}</Body>
                      <Caption>{week.focus} • {week.days.length} sessions</Caption>
                    </Box>
                  </Flex>
                  <Icon name={expandedWeek === week.week ? 'ChevronDown' : 'ChevronRight'} size={18} color={colors.text.tertiary} />
                </Flex>
              </Pressable>

              {expandedWeek === week.week && (
                <Box pb={2} px={4}>
                  {week.days.map((day, i) => {
                    const isToday = week.week === 3 && day.day === 2;
                    return (
                      <Pressable
                        key={i}
                        onPress={() => {
                          if (isEnrolled) navigation.navigate('Workout', { week: week.week, day: day.day });
                        }}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingVertical: 12,
                          borderTopWidth: i > 0 ? 1 : 0,
                          borderTopColor: colors.border.light,
                          gap: 12,
                        }}
                      >
                        <Box
                          w={36} h={36}
                          bg={day.completed ? 'brand' : isToday ? 'accent' : 'tertiary'}
                          borderRadius="full"
                          alignItems="center"
                          justifyContent="center"
                        >
                          {day.completed ? (
                            <Icon name="Check" size={16} color={colors.text.brand} />
                          ) : isToday ? (
                            <Icon name="Play" size={14} color={colors.white} />
                          ) : (
                            <Caption weight="600">{day.day}</Caption>
                          )}
                        </Box>
                        <Box flex={1}>
                          <Body weight="600" mt={1}>{day.name}</Body>
                          <Caption>{day.exercises} exercises • {day.duration}</Caption>
                        </Box>
                        {isToday && (
                          <Badge variant="brand" size="sm" label="Today" dot />
                        )}
                      </Pressable>
                    );
                  })}
                </Box>
              )}
            </Card>
          ))}
        </Box>

        {/* Exercise Preview */}
        <Box px={4} mb={5}>
          <Overline mb={3} weight="600">SAMPLE EXERCISES</Overline>
          <Card elevation="raised" padding={0} borderRadius="lg">
            {EXERCISE_PREVIEW.map((ex, i) => (
              <Box key={ex.name} p={3} style={{ borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.border.light }}>
                <Flex justify="space-between" align="center">
                  <Box flex={1}>
                    <Flex align="center" gap={2}>
                      <Icon name="Activity" size={14} color={colors.accent} />
                      <Body weight="600">{ex.name}</Body>
                    </Flex>
                    <Flex gap={2} mt={1}>
                      <Caption>{ex.sets}×{ex.reps}</Caption>
                      <Caption>•</Caption>
                      <Caption>{ex.weight} lbs</Caption>
                      <Caption>•</Caption>
                      <Caption>{ex.muscle}</Caption>
                    </Flex>
                  </Box>
                  <Icon name="ChevronRight" size={14} color={colors.text.tertiary} />
                </Flex>
              </Box>
            ))}
          </Card>
        </Box>
      </ScrollView>

      {/* Sticky CTA */}
      <Box
        position="absolute"
        bottom={0}
        left={0}
        right={0}
        bg="bg.primary"
        style={{ borderTopWidth: 1, borderTopColor: colors.border.light }}
        p={4}
      >
        <Flex gap={3}>
          <Box flex={1}>
            <Caption>One-time payment</Caption>
            <Body weight="700" size="xl" mt={1}>$49</Body>
          </Box>
          <Button
            variant="primary"
            size="sm"
            onPress={() => { setIsEnrolled(true); }}
          >
            {isEnrolled ? 'Continue Program' : 'Enroll Now'}
          </Button>
        </Flex>
      </Box>
    </SafeAreaView>
  );
}