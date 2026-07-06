import React, { useState, useCallback } from 'react';
import { FlatList, Pressable, View, Text, ListRenderItemInfo } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Caption, Card, Badge, Button, Input } from '@shared';
import { Icon } from '@components/Icon';

interface Program {
  id: number;
  name: string;
  goal: string;
  level: string;
  weeks: number;
  sessionsPerWeek: number;
  price: number;
  enrolled: number;
  rating: number;
  trainer: string;
  thumbnail: string;
  color: string;
}

const PROGRAMS: Program[] = [
  { id: 1, name: 'Build Strength', goal: 'Strength', level: 'Intermediate', weeks: 8, sessionsPerWeek: 4, price: 49, enrolled: 1247, rating: 4.8, trainer: 'Marcus Johnson', thumbnail: '\uD83C\uDFCB', color: '#22C55E' },
  { id: 2, name: 'Lean Body Transformation', goal: 'Fat Loss', level: 'All Levels', weeks: 12, sessionsPerWeek: 5, price: 79, enrolled: 3421, rating: 4.9, trainer: 'Sarah Chen', thumbnail: '\uD83D\uDD25', color: '#F97316' },
  { id: 3, name: 'Yoga Flow Mastery', goal: 'Flexibility', level: 'Beginner', weeks: 6, sessionsPerWeek: 3, price: 39, enrolled: 892, rating: 4.7, trainer: 'Emma Williams', thumbnail: '\uD83E\uDDD8', color: '#A855F7' },
  { id: 4, name: 'HIIT Inferno', goal: 'Endurance', level: 'Advanced', weeks: 4, sessionsPerWeek: 6, price: 29, enrolled: 2156, rating: 4.8, trainer: 'Alex Rivera', thumbnail: '\u26A1', color: '#EF4444' },
  { id: 5, name: 'Mobility & Recovery', goal: 'Mobility', level: 'Beginner', weeks: 4, sessionsPerWeek: 2, price: 19, enrolled: 563, rating: 4.6, trainer: 'David Kim', thumbnail: '\uD83E\uDDD8', color: '#3B82F6' },
  { id: 6, name: 'Powerlifting Peak', goal: 'Strength', level: 'Advanced', weeks: 16, sessionsPerWeek: 4, price: 99, enrolled: 789, rating: 4.9, trainer: 'Marcus Johnson', thumbnail: '\uD83D\uDCAA', color: '#6366F1' },
];

const GOALS = ['All', 'Strength', 'Fat Loss', 'Endurance', 'Flexibility', 'Mobility'];
const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function ProgramsScreen({ navigation }: { navigation: any }) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;
  const [activeGoal, setActiveGoal] = useState('All');
  const [activeLevel, setActiveLevel] = useState('All');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = React.useMemo(() =>
    PROGRAMS.filter((p) => {
      if (activeGoal !== 'All' && p.goal !== activeGoal) return false;
      if (activeLevel !== 'All' && p.level !== activeLevel) return false;
      if (searchQuery && !p.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    }),
    [activeGoal, activeLevel, searchQuery]
  );

  const renderProgram = useCallback(({ item }: ListRenderItemInfo<Program>) => (
    <Card
      elevation="raised"
      padding={0}
      borderRadius="lg"
      onPress={() => navigation.navigate('ProgramDetail', { programId: item.id })}
    >
      <Flex>
        <Box
          w={100}
          h={140}
          alignItems="center"
          justifyContent="center"
        >
          <Text style={{ fontSize: 40 }}>{item.thumbnail}</Text>
        </Box>
        <Box flex={1} p={3} justify="space-between">
          <Box>
            <Flex justify="space-between" align="flex-start">
              <Box flex={1}>
                <Body weight="600">{item.name}</Body>
                <Caption mb={1}>{item.trainer}</Caption>
              </Box>
              <Body weight="700" color="brand">${item.price}</Body>
            </Flex>
            <Flex gap={2} mt={1}>
              <Badge variant="success" size="sm" label={item.level} />
              <Badge variant="neutral" size="sm" label={`${item.weeks} wks`} />
              <Badge variant="neutral" size="sm" label={`${item.sessionsPerWeek}/wk`} />
            </Flex>
          </Box>
          <Flex justify="space-between" align="center" mt={2}>
            <Flex align="center" gap={1}>
              <Icon name="Star" size={12} color="#F59E0B" />
              <Caption weight="600">{item.rating}</Caption>
              <Caption>({item.enrolled})</Caption>
            </Flex>
            <Icon name="ChevronRight" size={16} color={colors.text.tertiary} />
          </Flex>
        </Box>
      </Flex>
    </Card>
  ), [navigation, colors.text.tertiary]);

  const renderGoalItem = useCallback(({ item }: ListRenderItemInfo<string>) => (
    <Pressable
      onPress={() => setActiveGoal(item)}
      style={{
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: activeGoal === item ? colors.accent : colors.bg.secondary,
        borderWidth: 1,
        borderColor: activeGoal === item ? colors.accent : colors.border.light,
      }}
    >
      <Body color={activeGoal === item ? 'inverse' : 'primary'} weight="600" size="sm">
        {item}
      </Body>
    </Pressable>
  ), [activeGoal, colors]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderProgram}
        numColumns={1}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListHeaderComponent={
          <Box>
            <Box px={4} pt={2} pb={3}>
              <Flex justify="space-between" align="center" mb={3}>
                <Heading variant="title">Programs</Heading>
                <Button variant="ghost" size="sm" leftIcon={<Icon name="Filter" size={16} />}>
                  Filter
                </Button>
              </Flex>
              <Input
                placeholder="Search programs..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                leftIcon={<Icon name="Search" size={16} color={colors.text.tertiary} />}
                containerStyle={{ marginBottom: 0 }}
              />
            </Box>

            <Box px={4} mb={3}>
              <FlatList
                data={GOALS}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item}
                contentContainerStyle={{ gap: 8 }}
                renderItem={renderGoalItem}
              />
            </Box>

            <Box px={4} mb={4}>
              <Flex gap={2}>
                {LEVELS.map((level) => (
                  <Pressable
                    key={level}
                    onPress={() => setActiveLevel(level)}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 999,
                      backgroundColor: activeLevel === level ? colors.bg.brand : 'transparent',
                      borderWidth: 1,
                      borderColor: activeLevel === level ? colors.border.brand : colors.border.light,
                    }}
                  >
                    <Caption color={activeLevel === level ? 'brand' : 'secondary'} weight="600">
                      {level}
                    </Caption>
                  </Pressable>
                ))}
              </Flex>
            </Box>

            {loading && (
              <Box px={4} gap={3}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Box key={i} h={140} bg={colors.bg.secondary} borderRadius="lg" />
                ))}
              </Box>
            )}
          </Box>
        }
        ListEmptyComponent={
          !loading ? (
            <Box px={4} pt={8} alignItems="center">
              <Body color="secondary">No programs found matching your filters.</Body>
            </Box>
          ) : null
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}
