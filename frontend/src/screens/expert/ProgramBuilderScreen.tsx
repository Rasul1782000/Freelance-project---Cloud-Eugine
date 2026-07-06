import React, { useState } from 'react';
import { ScrollView, Pressable, View, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Caption, Card, Badge, Overline, Button, Input } from '@shared';
import { Icon } from '@components/Icon';

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest: number;
  muscle: string;
  equipment: string;
}

interface Day {
  id: string;
  name: string;
  exercises: Exercise[];
}

interface Week {
  id: string;
  weekNumber: number;
  focus: string;
  days: Day[];
}

function createWeek(num: number): Week {
  return {
    id: `week-${num}`,
    weekNumber: num,
    focus: '',
    days: [
      { id: `wk${num}-d1`, name: '', exercises: [] },
      { id: `wk${num}-d2`, name: '', exercises: [] },
    ],
  };
}

const EXERCISE_LIBRARY = [
  { name: 'Barbell Back Squat', muscle: 'Quads', equipment: 'Barbell' },
  { name: 'Bench Press', muscle: 'Chest', equipment: 'Barbell' },
  { name: 'Deadlift', muscle: 'Back', equipment: 'Barbell' },
  { name: 'Overhead Press', muscle: 'Shoulders', equipment: 'Barbell' },
  { name: 'Pull-ups', muscle: 'Back', equipment: 'Bodyweight' },
  { name: 'Romanian Deadlift', muscle: 'Hamstrings', equipment: 'Barbell' },
  { name: 'Barbell Row', muscle: 'Back', equipment: 'Barbell' },
  { name: 'Dips', muscle: 'Chest', equipment: 'Bodyweight' },
  { name: 'Walking Lunges', muscle: 'Quads', equipment: 'Dumbbells' },
  { name: 'Plank', muscle: 'Core', equipment: 'Bodyweight' },
];

const MUSCLE_GROUPS = ['All', 'Chest', 'Back', 'Quads', 'Shoulders', 'Hamstrings', 'Core', 'Triceps', 'Biceps'];

export default function ProgramBuilderScreen({ navigation }: { navigation: any }) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;
  const [programName, setProgramName] = useState('Build Strength');
  const [goal, setGoal] = useState('Strength');
  const [level, setLevel] = useState('Intermediate');
  const [duration, setDuration] = useState('8');
  const [price, setPrice] = useState('49');
  const [weeks, setWeeks] = useState<Week[]>(
    Array.from({ length: 4 }, (_, i) => createWeek(i + 1))
  );
  const [expandedWeek, setExpandedWeek] = useState(1);
  const [expandedDay, setExpandedDay] = useState('');
  const [showExerciseLib, setShowExerciseLib] = useState(false);
  const [exerciseFilter, setExerciseFilter] = useState('All');
  const [libSearch, setLibSearch] = useState('');

  const addWeek = () => {
    setWeeks([...weeks, createWeek(weeks.length + 1)]);
  };

  const addExercise = (dayId: string, exercise: typeof EXERCISE_LIBRARY[0]) => {
    setWeeks(weeks.map((w) => ({
      ...w,
      days: w.days.map((d) =>
        d.id === dayId ? {
          ...d,
          exercises: [...d.exercises, {
            id: `ex-${Date.now()}`,
            name: exercise.name,
            sets: 3, reps: '8-10', rest: 90,
            muscle: exercise.muscle,
            equipment: exercise.equipment,
          }],
        } : d
      ),
    })));
  };

  const removeExercise = (dayId: string, exId: string) => {
    setWeeks(weeks.map((w) => ({
      ...w,
      days: w.days.map((d) =>
        d.id === dayId ? { ...d, exercises: d.exercises.filter((e) => e.id !== exId) } : d
      ),
    })));
  };

  const updateDayName = (dayId: string, name: string) => {
    setWeeks(weeks.map((w) => ({
      ...w,
      days: w.days.map((d) => d.id === dayId ? { ...d, name } : d),
    })));
  };

  const updateWeekFocus = (weekId: string, focus: string) => {
    setWeeks(weeks.map((w) => w.id === weekId ? { ...w, focus } : w));
  };

  const addDay = (weekId: string) => {
    setWeeks(weeks.map((w) => w.id === weekId ? {
      ...w,
      days: [...w.days, { id: `${weekId}-d${w.days.length + 1}`, name: '', exercises: [] }],
    } : w));
  };

  const filteredExercises = EXERCISE_LIBRARY.filter((ex) => {
    if (exerciseFilter !== 'All' && ex.muscle !== exerciseFilter) return false;
    if (libSearch && !ex.name.toLowerCase().includes(libSearch.toLowerCase())) return false;
    return true;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <Box px={4} py={3} style={{ borderBottomWidth: 1, borderBottomColor: colors.border.light }}>
        <Flex justify="space-between" align="center">
          <Flex align="center" gap={3}>
            <Pressable onPress={() => navigation.goBack()}>
              <Icon name="X" size={20} color={colors.text.primary} />
            </Pressable>
            <Heading variant="subheading">Program Builder</Heading>
          </Flex>
          <Flex align="center" gap={2}>
            <Button variant="ghost" size="sm" onPress={() => navigation.goBack()}>Preview</Button>
            <Button variant="primary" size="md" onPress={() => navigation.goBack()}>
              Save
            </Button>
          </Flex>
        </Flex>
      </Box>

      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
        <Box px={4} pt={3} pb={100}>
          {/* Program Basics */}
          <Card elevation="flat" padding={4} borderRadius="lg" mb={4}>
            <Overline mb={3}>PROGRAM BASICS</Overline>

            <Input
              label="Program Name"
              value={programName}
              onChangeText={setProgramName}
              containerStyle={{ marginBottom: spacing[3] }}
            />

            <Flex gap={3} mb={3}>
              <Box style={{ flex: 1 }}>
                <Caption mb={2} weight="600">Goal</Caption>
                <Flex gap={1} flexWrap="wrap">
                  {['Strength', 'Hypertrophy', 'Fat Loss', 'Endurance'].map((g) => (
                    <Pressable key={g} onPress={() => setGoal(g)}
                      style={{
                        paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.sm,
                        backgroundColor: goal === g ? colors.accent : colors.bg.secondary,
                        borderWidth: 1, borderColor: goal === g ? colors.accent : colors.border.light,
                      }}
                    >
                      <Caption color={goal === g ? 'inverse' : 'primary'} weight="600">{g}</Caption>
                    </Pressable>
                  ))}
                </Flex>
              </Box>
            </Flex>

            <Flex gap={3} mb={3}>
              <Box style={{ flex: 1 }}>
                <Caption mb={2} weight="600">Level</Caption>
                <Flex gap={1}>
                  {['Beginner', 'Intermediate', 'Advanced'].map((l) => (
                    <Pressable key={l} onPress={() => setLevel(l)}
                      style={{
                        paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.sm,
                        backgroundColor: level === l ? colors.accent : colors.bg.secondary,
                        borderWidth: 1, borderColor: level === l ? colors.accent : colors.border.light,
                      }}
                    >
                      <Caption color={level === l ? 'inverse' : 'primary'} weight="600">{l}</Caption>
                    </Pressable>
                  ))}
                </Flex>
              </Box>
            </Flex>

            <Flex gap={3}>
              <Box style={{ flex: 1 }}>
                <Input label="Duration (weeks)" value={duration} onChangeText={setDuration} keyboardType="numeric" containerStyle={{ marginBottom: 0 }} />
              </Box>
              <Box style={{ flex: 1 }}>
                <Input label="Price ($)" value={price} onChangeText={setPrice} keyboardType="numeric" containerStyle={{ marginBottom: 0 }} />
              </Box>
            </Flex>
          </Card>

          {/* Program Structure */}
          <Overline mb={3}>WEEKS & DAYS</Overline>

          {weeks.map((week) => (
            <Card key={week.id} elevation="raised" padding={0} borderRadius="lg" mb={2}>
              <Pressable onPress={() => setExpandedWeek(expandedWeek === week.weekNumber ? -1 : week.weekNumber)}
                style={{ padding: spacing[4] }}
              >
                <Flex justify="space-between" align="center">
                  <Flex align="center" gap={3}>
                    <Box w={36} h={36} bg="tertiary" borderRadius="sm" alignItems="center" justifyContent="center">
                      <Body weight="700">{week.weekNumber}</Body>
                    </Box>
                    <Box>
                      <TextInput
                        value={week.focus}
                        onChangeText={(v) => updateWeekFocus(week.id, v)}
                        placeholder="Week focus"
                        placeholderTextColor={colors.text.tertiary}
                        style={{ fontSize: 15, fontWeight: '600', color: colors.text.primary }}
                      />
                      <Caption>{week.days.length} days · {week.days.reduce((t, d) => t + d.exercises.length, 0)} exercises</Caption>
                    </Box>
                  </Flex>
                  <Icon name={expandedWeek === week.weekNumber ? 'ChevronDown' : 'ChevronRight'} size={16} color={colors.text.tertiary} />
                </Flex>
              </Pressable>

              {expandedWeek === week.weekNumber && (
                <Box pb={3} px={4} gap={3}>
                  {week.days.map((day) => (
                    <Card key={day.id} elevation="flat" padding={3} borderRadius="md">
                      <Pressable onPress={() => setExpandedDay(expandedDay === day.id ? '' : day.id)}>
                        <Flex justify="space-between" align="center" mb={expandedDay === day.id ? 2 : 0}>
                          <Flex align="center" gap={2} flex={1}>
                            <Body weight="600">Day {week.days.indexOf(day) + 1}</Body>
                            <TextInput
                              value={day.name}
                              onChangeText={(v) => updateDayName(day.id, v)}
                              placeholder="Day name"
                              placeholderTextColor={colors.text.tertiary}
                              style={{ fontSize: 14, color: colors.text.secondary, flex: 1 }}
                            />
                          </Flex>
                          <Icon name={expandedDay === day.id ? 'ChevronDown' : 'ChevronRight'} size={14} color={colors.text.tertiary} />
                        </Flex>
                      </Pressable>

                      {expandedDay === day.id && (
                        <Box mt={2}>
                          {day.exercises.length > 0 && (
                            <Box mb={2} gap={2}>
                              {day.exercises.map((ex) => (
                                <Flex key={ex.id} align="center" gap={2} style={{
                                  backgroundColor: colors.bg.secondary, borderRadius: radii.sm, padding: spacing[2],
                                }}>
                                  <Box flex={1}>
                                    <Flex align="center" gap={2}>
                                      <Icon name="Activity" size={12} color={colors.accent} />
                                      <Body weight="600" size="sm">{ex.name}</Body>
                                    </Flex>
                                    <Caption>{ex.sets}x{ex.reps} · {ex.rest}s · {ex.muscle}</Caption>
                                  </Box>
                                  <Pressable onPress={() => removeExercise(day.id, ex.id)}>
                                    <Icon name="Trash" size={14} color={colors.text.tertiary} />
                                  </Pressable>
                                </Flex>
                              ))}
                            </Box>
                          )}

                          <Button variant="outline" size="sm" fullWidth onPress={() => setShowExerciseLib(true)}>
                            + Add Exercise
                          </Button>
                        </Box>
                      )}
                    </Card>
                  ))}

                  <Button variant="ghost" size="sm" onPress={() => addDay(week.id)} leftIcon={<Icon name="Plus" size={14} />}>
                    Add Day
                  </Button>
                </Box>
              )}
            </Card>
          ))}

          <Button variant="outline" size="md" fullWidth onPress={addWeek} leftIcon={<Icon name="Plus" size={16} />}>
            Add Week
          </Button>
        </Box>
      </ScrollView>

      {/* Exercise Library Modal */}
      {showExerciseLib && (
        <Box position="absolute" top={0} right={0} bottom={0} left={0} bg="overlay.light">
          <Card elevation="floating" borderRadius="2xl" style={{ position: 'absolute', bottom: 0, left: 0, right: 0, maxHeight: '70%' }}>
            <Box p={4}>
              <Flex justify="space-between" align="center" mb={3}>
                <Heading variant="subheading">Exercise Library</Heading>
                <Pressable onPress={() => setShowExerciseLib(false)}>
                  <Icon name="X" size={20} color={colors.text.primary} />
                </Pressable>
              </Flex>

              <Input
                placeholder="Search exercises..."
                value={libSearch}
                onChangeText={setLibSearch}
                leftIcon={<Icon name="Search" size={16} color={colors.text.tertiary} />}
                containerStyle={{ marginBottom: spacing[3] }}
              />

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                <Flex gap={2}>
                  {MUSCLE_GROUPS.map((m) => (
                    <Pressable key={m} onPress={() => setExerciseFilter(m)}
                      style={{
                        paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999,
                        backgroundColor: exerciseFilter === m ? colors.accent : colors.bg.secondary,
                      }}
                    >
                      <Caption color={exerciseFilter === m ? 'inverse' : 'primary'} weight="600">{m}</Caption>
                    </Pressable>
                  ))}
                </Flex>
              </ScrollView>

              <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator={false}>
                {filteredExercises.map((ex, i) => (
                  <Pressable
                    key={ex.name}
                    onPress={() => {
                      const dayId = weeks.find((w) => expandedWeek === w.weekNumber)?.days[0]?.id;
                      if (dayId) { addExercise(dayId, ex); }
                    }}
                    style={{
                      flexDirection: 'row', alignItems: 'center',
                      paddingVertical: 12, paddingHorizontal: 4,
                      borderTopWidth: i > 0 ? 1 : 0, borderTopColor: colors.border.light,
                    }}
                  >
                    <Box flex={1}>
                      <Body weight="600">{ex.name}</Body>
                      <Caption>{ex.muscle} · {ex.equipment}</Caption>
                    </Box>
                    <Icon name="Plus" size={16} color={colors.accent} />
                  </Pressable>
                ))}
              </ScrollView>
            </Box>
          </Card>
        </Box>
      )}
    </SafeAreaView>
  );
}

