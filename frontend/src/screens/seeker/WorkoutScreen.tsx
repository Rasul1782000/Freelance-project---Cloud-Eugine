import React, { useState, useRef } from 'react';
import { ScrollView, Pressable, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@theme';
import { Box, Flex, Body, Caption, Card, Badge, Button } from '@shared';
import { Icon } from '@components/Icon';

type SetData = {
  setNumber: number;
  reps: string;
  weight: string;
  rpe: string;
  completed: boolean;
  isWarmup: boolean;
};

type ExerciseData = {
  name: string;
  targetSets: number;
  targetReps: string;
  restSeconds: number;
  muscleGroup: string;
  equipment: string;
  notes: string;
  sets: SetData[];
  collapsed: boolean;
  completed: boolean;
};

function createExercise(name: string, sets: number, reps: string, rest: number, muscle: string, equip: string, notes: string): ExerciseData {
  return {
    name, targetSets: sets, targetReps: reps, restSeconds: rest,
    muscleGroup: muscle, equipment: equip, notes,
    sets: Array.from({ length: sets }, (_, i) => ({
      setNumber: i + 1, reps: i === 0 ? '8' : '', weight: i === 0 ? '135' : '',
      rpe: '', completed: false, isWarmup: false,
    })),
    collapsed: true, completed: false,
  };
}

const WORKOUT_DATA: ExerciseData[] = [
  createExercise('Barbell Back Squat', 4, '6-8', 180, 'Quads, Glutes', 'Barbell', 'Keep chest up, brace core'),
  createExercise('Romanian Deadlift', 3, '8-10', 150, 'Hamstrings, Glutes', 'Barbell', 'Push hips back, soft knees'),
  createExercise('Walking Lunges', 3, '12/leg', 120, 'Quads, Glutes', 'Dumbbells', '90 degree knees'),
  createExercise('Leg Press', 3, '10-12', 120, 'Quads, Glutes', 'Machine', 'Full ROM'),
  createExercise('Calf Raises', 3, '15-20', 90, 'Calves', 'Smith Machine', 'Slow and controlled'),
  createExercise('Plank', 3, '45s', 60, 'Core', 'Bodyweight', 'Keep hips up'),
];

export default function WorkoutScreen({ navigation }: { navigation: any }) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;
  const [exercises, setExercises] = useState<ExerciseData[]>(WORKOUT_DATA);
  const [restTimer, setRestTimer] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [activeRestEx, setActiveRestEx] = useState(-1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const toggleExercise = (index: number) => {
    setExercises((prev) => prev.map((ex, i) => (i === index ? { ...ex, collapsed: !ex.collapsed } : ex)));
  };

  const updateSet = (exIndex: number, setIndex: number, field: keyof SetData, value: string | boolean) => {
    setExercises((prev) => {
      const updated = prev.map((ex, i) => {
        if (i !== exIndex) return ex;
        const newSets = ex.sets.map((s, j) => (j === setIndex ? { ...s, [field]: value } : s));
        return { ...ex, sets: newSets };
      });
      return updated;
    });
  };

  const completeSet = (exIndex: number, setIndex: number) => {
    updateSet(exIndex, setIndex, 'completed', true);
    setActiveRestEx(exIndex);
    const restSecs = exercises[exIndex].restSeconds;
    setIsResting(true);
    setRestTimer(restSecs);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setRestTimer((prev) => {
        if (prev <= 1) { stopRestTimer(); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const stopRestTimer = () => {
    setIsResting(false);
    setRestTimer(0);
    setActiveRestEx(-1);
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  };

  const currentVolume = exercises.reduce((total, ex) =>
    total + ex.sets.reduce((sum, s) => sum + ((parseInt(s.reps) || 0) * (parseInt(s.weight) || 0)), 0), 0);

  const completedSets = exercises.reduce((t, ex) => t + ex.sets.filter((s) => s.completed).length, 0);
  const totalSets = exercises.reduce((t, ex) => t + ex.targetSets, 0);

  const completedEx = exercises.filter((e) => e.sets.every((s) => s.completed)).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <Box px={4} py={3} style={{ borderBottomWidth: 1, borderBottomColor: colors.border.light }}>
        <Flex justify="space-between" align="center">
          <Flex align="center" gap={3}>
            <Pressable onPress={() => navigation.goBack()}>
              <Icon name="X" size={20} color={colors.text.primary} />
            </Pressable>
            <Box>
              <Body weight="600">Lower Body Strength</Body>
              <Caption>Week 3 Day 2</Caption>
            </Box>
          </Flex>
          <Box alignItems="flex-end">
            <Body weight="700" color="accent">{completedSets}/{totalSets}</Body>
            <Caption>sets</Caption>
          </Box>
        </Flex>
        <Flex gap={2} mt={2} flexWrap="wrap">
          <Badge variant="info" size="sm" label={`${currentVolume.toLocaleString()} lbs`} />
          <Badge variant="success" size="sm" label={`${completedEx}/${exercises.length}`} />
        </Flex>
      </Box>

      {isResting && (
        <Box bg="bg.brand" p={3} style={{ borderBottomWidth: 1, borderBottomColor: colors.border.brand }}>
          <Flex justify="space-between" align="center">
            <Flex align="center" gap={3}>
              <Box w={36} h={36} bg="accent" borderRadius="sm" alignItems="center" justifyContent="center">
                <Icon name="Clock" size={16} color={colors.white} />
              </Box>
              <Box>
                <Body weight="600" color="brand">Rest</Body>
                <Body weight="700" size="xl" color="brand" family="mono">
                  {Math.floor(restTimer / 60)}:{String(restTimer % 60).padStart(2, '0')}
                </Body>
              </Box>
            </Flex>
            <Button variant="ghost" size="sm" onPress={stopRestTimer}>Skip</Button>
          </Flex>
        </Box>
      )}

      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
        <Box px={4} pt={3} pb={100} gap={3}>
          {exercises.map((ex, exIdx) => (
            <Card key={ex.name} elevation="raised" padding={0} borderRadius="lg">
              <Pressable onPress={() => toggleExercise(exIdx)} style={{ padding: spacing[4] }}>
                <Flex align="center" gap={3}>
                  <Box w={36} h={36} bg={ex.sets.every((s) => s.completed) ? 'brand' : 'tertiary'} borderRadius="sm" alignItems="center" justifyContent="center">
                    <Icon name={ex.sets.every((s) => s.completed) ? 'Check' : 'Activity'} size={14} color={ex.sets.every((s) => s.completed) ? colors.text.brand : colors.text.primary} />
                  </Box>
                  <Box flex={1}>
                    <Body weight="600">{ex.name}</Body>
                    <Caption>{ex.targetSets} * {ex.targetReps} | {ex.restSeconds}s</Caption>
                  </Box>
                  <Icon name={ex.collapsed ? 'ChevronDown' : 'ChevronRight'} size={16} color={colors.text.tertiary} />
                </Flex>
              </Pressable>

              {!ex.collapsed && (
                <Box pb={3} px={4}>
                  <Flex gap={2} px={1} mb={2}>
                    <Box w={32}><Caption weight="600">Set</Caption></Box>
                    <Box flex={1}><Caption weight="600">Reps</Caption></Box>
                    <Box flex={1}><Caption weight="600">Wt</Caption></Box>
                    <Box flex={1}><Caption weight="600">RPE</Caption></Box>
                    <Box w={32} />
                  </Flex>

                  {ex.sets.map((set, setIdx) => (
                    <Flex key={set.setNumber} align="center" gap={2} mb={2}>
                      <Box w={32} alignItems="center">
                        <Body weight="600">{set.setNumber}</Body>
                      </Box>
                      <Box flex={1}>
                        <TextInput
                          value={set.reps}
                          onChangeText={(v) => updateSet(exIdx, setIdx, 'reps', v)}
                          style={{
                            backgroundColor: set.completed ? colors.bg.brand : colors.bg.secondary,
                            borderRadius: radii.sm, paddingVertical: 8, paddingHorizontal: 8,
                            fontSize: 14, fontWeight: '600', color: colors.text.primary, textAlign: 'center',
                            borderWidth: 1, borderColor: set.completed ? colors.border.brand : colors.border.light,
                          }}
                          keyboardType="numeric"
                          editable={!set.completed}
                        />
                      </Box>
                      <Box flex={1}>
                        <TextInput
                          value={set.weight}
                          onChangeText={(v) => updateSet(exIdx, setIdx, 'weight', v)}
                          style={{
                            backgroundColor: set.completed ? colors.bg.brand : colors.bg.secondary,
                            borderRadius: radii.sm, paddingVertical: 8, paddingHorizontal: 8,
                            fontSize: 14, fontWeight: '600', color: colors.text.primary, textAlign: 'center',
                            borderWidth: 1, borderColor: set.completed ? colors.border.brand : colors.border.light,
                          }}
                          keyboardType="numeric"
                          editable={!set.completed}
                        />
                      </Box>
                      <Box flex={1}>
                        <TextInput
                          value={set.rpe}
                          onChangeText={(v) => updateSet(exIdx, setIdx, 'rpe', v)}
                          placeholder="8"
                          placeholderTextColor={colors.text.tertiary}
                          style={{
                            backgroundColor: set.completed ? colors.bg.brand : colors.bg.secondary,
                            borderRadius: radii.sm, paddingVertical: 8, paddingHorizontal: 8,
                            fontSize: 14, fontWeight: '600', color: colors.text.primary, textAlign: 'center',
                            borderWidth: 1, borderColor: set.completed ? colors.border.brand : colors.border.light,
                          }}
                          keyboardType="decimal-pad"
                          editable={!set.completed}
                        />
                      </Box>
                      <Box w={32} alignItems="center">
                        {set.completed ? (
                          <Icon name="CheckCircle" size={18} color={colors.accent} />
                        ) : (
                          <Pressable
                            onPress={() => completeSet(exIdx, setIdx)}
                            style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: colors.border.medium, alignItems: 'center', justifyContent: 'center' }}
                          >
                            <Icon name="Check" size={12} color={colors.text.tertiary} />
                          </Pressable>
                        )}
                      </Box>
                    </Flex>
                  ))}

                  <Flex gap={2} mt={2}>
                    <Button variant="outline" size="sm" onPress={() => {
                      setExercises((prev) => {
                        const updated = prev.map((ex2, i) => {
                          if (i !== exIdx) return ex2;
                          const last = ex2.sets[ex2.sets.length - 1];
                          return {
                            ...ex2,
                            sets: [...ex2.sets, {
                              setNumber: ex2.sets.length + 1, reps: last.reps, weight: last.weight,
                              rpe: '', completed: false, isWarmup: false,
                            }],
                          };
                        });
                        return updated;
                      });
                    }}>
                      + Add Set
                    </Button>
                  </Flex>
                </Box>
              )}
            </Card>
          ))}
        </Box>
      </ScrollView>

      <Box position="absolute" bottom={0} left={0} right={0} bg="bg.primary" style={{ borderTopWidth: 1, borderTopColor: colors.border.light }} p={4}>
        <Flex gap={3}>
          <Button variant="ghost" size="md" onPress={() => navigation.goBack()}>Save Draft</Button>
          <Button variant="primary" size="md" fullWidth onPress={() => { stopRestTimer(); navigation.goBack(); }}>
            Complete ({completedSets}/{totalSets})
          </Button>
        </Flex>
      </Box>
    </SafeAreaView>
  );
}
