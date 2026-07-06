import React, { useState } from 'react';
import { ScrollView, Pressable, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Caption, Card, Badge, Overline, Button, Avatar, ProgressRing } from '@shared';
import { Icon } from '@components/Icon';

const TRAINER = {
  name: 'Marcus Johnson',
  title: 'Certified Strength & Conditioning Coach',
  rating: 4.9,
  sessions: 342,
  clients: 48,
  rate: 59,
  location: 'Mission District, San Francisco',
  availability: ['Mon 6-10 AM', 'Wed 6-10 AM', 'Fri 6-10 AM'],
  specializations: ['Powerlifting', 'Strength & Conditioning', 'Bodybuilding'],
  certifications: ['CSCS', 'USAW Level 1', 'NASM-CPT'],
  bio: 'Former D1 strength coach with 8+ years experience. I specialize in helping intermediate lifters break through plateaus using science-based programming and evidence-based periodization.',
  programs: [
    { id: 1, name: 'Build Strength', price: 49, weeks: 8, enrolled: 1247, rating: 4.8 },
    { id: 2, name: 'Powerlifting Peak', price: 99, weeks: 16, enrolled: 789, rating: 4.9 },
    { id: 3, name: 'Strength Foundations', price: 29, weeks: 4, enrolled: 2341, rating: 4.7 },
  ],
};

const REVIEWS = [
  { name: 'Alex R.', rating: 5, text: 'Best coach I have ever worked with. My squat went from 225 to 315 in 12 weeks.', date: '2 weeks ago' },
  { name: 'Jamie L.', rating: 5, text: 'Marcus really knows his stuff. The programming is challenging but sustainable.', date: '1 month ago' },
  { name: 'Taylor K.', rating: 4, text: 'Great programming, would love more personalized feedback in sessions.', date: '2 months ago' },
];

export default function TrainerProfileScreen({ navigation, route }: { navigation: any; route: any }) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;
  const [showFullBio, setShowFullBio] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero */}
        <Box px={4} pt={2} mb={4}>
          <LinearGradient
            colors={['#0F172A', '#1E293B']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: radii['2xl'], padding: spacing[5] }}
          >
            <Pressable onPress={() => navigation.goBack()} style={{ marginBottom: spacing[4] }}>
              <Icon name="ArrowLeft" size={20} color={colors.white} />
            </Pressable>

            <Flex align="center" gap={4}>
              <Avatar name={TRAINER.name} size="2xl" showBadge />
              <Box flex={1}>
                <Heading variant="title" color="inverse">{TRAINER.name}</Heading>
                <Body color="inverse" opacity={0.8} mt={1}>{TRAINER.title}</Body>
                <Flex align="center" gap={2} mt={2}>
                  <Flex align="center" gap={1}>
                    <Icon name="Star" size={14} color="#F59E0B" />
                    <Body color="inverse" weight="600">{TRAINER.rating}</Body>
                    <Caption color="inverse" opacity={0.6}>({TRAINER.sessions})</Caption>
                  </Flex>
                  <Caption color="inverse" opacity={0.4}>|</Caption>
                  <Body color="inverse" weight="600">{TRAINER.clients}</Body>
                  <Caption color="inverse" opacity={0.6}>clients</Caption>
                </Flex>
              </Box>
            </Flex>

            <Flex align="center" gap={2} mt={4}>
              <Icon name="MapPin" size={14} color={colors.white} opacity={0.6} />
              <Caption color="inverse" opacity={0.7}>{TRAINER.location}</Caption>
            </Flex>
          </LinearGradient>
        </Box>

        {/* Quick Actions */}
        <Box px={4} mb={4}>
          <Flex gap={3}>
            <Button variant="primary" size="lg" fullWidth onPress={() => navigation.navigate('Booking', { expertId: TRAINER.id, expertName: TRAINER.name, type: 'TEXT_AUDIO', price: TRAINER.rate })}>
              Book Session · ${TRAINER.rate}/hr
            </Button>
          </Flex>
        </Box>

        {/* Specializations */}
        <Box px={4} mb={4}>
          <Flex gap={2} flexWrap="wrap">
            {TRAINER.specializations.map((s) => (
              <Badge key={s} variant="brand" size="md" label={s} />
            ))}
          </Flex>
          <Flex gap={2} flexWrap="wrap" mt={2}>
            {TRAINER.certifications.map((c) => (
              <Badge key={c} variant="info" size="sm" label={c} />
            ))}
          </Flex>
        </Box>

        {/* Bio */}
        <Box px={4} mb={4}>
          <Overline mb={2}>ABOUT</Overline>
          <Body color="secondary" numberOfLines={showFullBio ? undefined : 3}>{TRAINER.bio}</Body>
          <Button variant="tertiary" size="sm" onPress={() => setShowFullBio(!showFullBio)}>
            {showFullBio ? 'Show less' : 'Read more'}
          </Button>
        </Box>

        {/* Availability */}
        <Box px={4} mb={4}>
          <Overline mb={2}>AVAILABILITY</Overline>
          <Card elevation="raised" padding={3} borderRadius="lg">
            <Flex gap={2}>
              {TRAINER.availability.map((slot) => (
                <Flex key={slot} align="center" gap={3}>
                  <Box w={8} h={8} bg="accent" borderRadius="full" />
                  <Body>{slot}</Body>
                </Flex>
              ))}
            </Flex>
          </Card>
        </Box>

        {/* Programs */}
        <Box px={4} mb={4}>
          <Flex justify="space-between" align="center" mb={2}>
            <Overline weight="600">PROGRAMS</Overline>
            <Button variant="ghost" size="sm" onPress={() => navigation.navigate('Programs')}>View All</Button>
          </Flex>
          {TRAINER.programs.map((prog) => (
            <Card key={prog.id} elevation="raised" padding={3} borderRadius="lg" mb={2}
              onPress={() => navigation.navigate('ProgramDetail', { programId: prog.id })}
            >
              <Flex justify="space-between" align="center">
                <Box flex={1}>
                  <Body weight="600">{prog.name}</Body>
                  <Flex align="center" gap={2} mt={1}>
                    <Caption>{prog.weeks} weeks</Caption>
                    <Caption>|</Caption>
                    <Flex align="center" gap={1}>
                      <Icon name="Star" size={10} color="#F59E0B" />
                      <Caption>{prog.rating}</Caption>
                      <Caption>({prog.enrolled})</Caption>
                    </Flex>
                  </Flex>
                </Box>
                <Body weight="700" color="brand">${prog.price}</Body>
              </Flex>
            </Card>
          ))}
        </Box>

        {/* Reviews */}
        <Box px={4} mb={5}>
          <Flex justify="space-between" align="center" mb={2}>
            <Overline weight="600">REVIEWS</Overline>
            <Button variant="ghost" size="sm" leftIcon={<Icon name="Star" size={12} color={colors.text.tertiary} />}>
              {TRAINER.rating} avg
            </Button>
          </Flex>
          {REVIEWS.map((review, i) => (
            <Card key={i} elevation="flat" padding={3} borderRadius="lg" mb={2}>
              <Flex justify="space-between" align="center" mb={2}>
                <Body weight="600">{review.name}</Body>
                <Caption>{review.date}</Caption>
              </Flex>
              <Flex align="center" gap={1} mb={2}>
                {Array.from({ length: 5 }).map((_, j) => (
                  <Icon key={j} name="Star" size={12} color={j < review.rating ? '#F59E0B' : colors.border.light} />
                ))}
              </Flex>
              <Body color="secondary">{review.text}</Body>
            </Card>
          ))}
        </Box>
      </ScrollView>
    </SafeAreaView>
  );
}