import React, { useState } from 'react';
import { ScrollView, Pressable, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '@theme';
import { Box, Flex, Heading, Body, Caption, Card, Badge, Overline, Button, Avatar, ProgressRing } from '@shared';
import { Icon } from '@components/Icon';

const TODAY_SESSIONS = [
  { time: '6:00 AM', client: 'Alex Rivera', type: 'Personal Training', duration: 60, status: 'confirmed', notes: 'Focus on squat depth' },
  { time: '8:00 AM', client: 'Jamie Chen', type: 'Personal Training', duration: 60, status: 'confirmed', notes: 'Upper body hypertrophy' },
  { time: '10:00 AM', client: 'Taylor Kim', type: 'Group Class', duration: 45, status: 'confirmed', notes: 'HIIT Circuit' },
  { time: '1:00 PM', client: 'Morgan Lee', type: 'Virtual Session', duration: 45, status: 'pending', notes: 'Check-in & program update' },
];

const CLIENTS = [
  { name: 'Alex Rivera', program: 'Build Strength', sessionsDone: 18, sessionsTotal: 32, nextSession: 'Tomorrow 6 AM', progress: 0.56, avatar: 'Alex Rivera' },
  { name: 'Jamie Chen', program: 'Lean Transformation', sessionsDone: 42, sessionsTotal: 60, nextSession: 'Today 8 AM', progress: 0.70, avatar: 'Jamie Chen' },
  { name: 'Taylor Kim', program: 'HIIT Inferno', sessionsDone: 8, sessionsTotal: 24, nextSession: 'Today 10 AM', progress: 0.33, avatar: 'Taylor Kim' },
  { name: 'Morgan Lee', program: 'Mobility Program', sessionsDone: 6, sessionsTotal: 16, nextSession: 'Today 1 PM', progress: 0.37, avatar: 'Morgan Lee' },
];

const EARNINGS = [
  { month: 'Apr', sessions: 42, revenue: 2520, classes: 8, classRevenue: 480 },
  { month: 'May', sessions: 48, revenue: 2880, classes: 10, classRevenue: 600 },
  { month: 'Jun', sessions: 36, revenue: 2160, classes: 6, classRevenue: 360 },
];

export default function TrainerDashboardScreen({ navigation }: { navigation: any }) {
  const { theme } = useTheme();
  const { colors, spacing, radii } = theme;
  const [activeTab, setActiveTab] = useState<'today' | 'clients'>('today');

  const totalRevenue = EARNINGS.reduce((sum, m) => sum + m.revenue + m.classRevenue, 0);
  const thisMonth = EARNINGS[EARNINGS.length - 1];
  const activeClients = CLIENTS.length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg.primary }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <Box px={4} pt={3} mb={4}>
          <Flex justify="space-between" align="center">
            <Box>
              <Caption>Welcome back,</Caption>
              <Heading variant="title">Marcus Johnson</Heading>
            </Box>
            <Flex align="center" gap={3}>
              <Pressable onPress={() => navigation.navigate('Notifications')}>
                <Icon name="Bell" size={22} color={colors.text.primary} />
              </Pressable>
              <Avatar name="Marcus Johnson" size="md" showBadge />
            </Flex>
          </Flex>
        </Box>

        {/* Revenue Card */}
        <Box px={4} mb={4}>
          <LinearGradient
            colors={['#14532D', '#166534']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ borderRadius: radii['2xl'], padding: spacing[5] }}
          >
            <Flex justify="space-between" align="flex-start">
              <Box>
                <Caption color="inverse" opacity={0.7}>Total Revenue</Caption>
                <Body size={36} weight="700" color="inverse" mt={1}>${totalRevenue.toLocaleString()}</Body>
                <Caption color="inverse" opacity={0.6}>This quarter</Caption>
              </Box>
              <Box alignItems="flex-end">
                <Button variant="primary" size="sm" onPress={() => navigation.navigate('Earnings')}>
                  View Details
                </Button>
              </Box>
            </Flex>

            <Flex gap={4} mt={4}>
              <Box style={{ flex: 1 }}>
                <Caption color="inverse" opacity={0.7}>This Month</Caption>
                <Body color="inverse" weight="600">${thisMonth.revenue + thisMonth.classRevenue}</Body>
                <Caption color="inverse" opacity={0.6}>{thisMonth.sessions} sessions</Caption>
              </Box>
              <Box style={{ flex: 1 }}>
                <Caption color="inverse" opacity={0.7}>Active Clients</Caption>
                <Body color="inverse" weight="600">{activeClients}</Body>
                <Caption color="inverse" opacity={0.6}>4 on track</Caption>
              </Box>
              <Box style={{ flex: 1 }}>
                <Caption color="inverse" opacity={0.7}>Rating</Caption>
                <Flex align="center" gap={1}>
                  <Icon name="Star" size={14} color="#F59E0B" />
                  <Body color="inverse" weight="600">4.9</Body>
                </Flex>
                <Caption color="inverse" opacity={0.6}>89 reviews</Caption>
              </Box>
            </Flex>
          </LinearGradient>
        </Box>

        {/* Quick Actions */}
        <Box px={4} mb={4}>
          <Flex gap={2}>
            <Box style={{ flex: 1 }}>
              <Button variant="secondary" size="md" fullWidth onPress={() => navigation.navigate('ProgramBuilder')}>
                <Flex align="center" gap={2}>
                  <Icon name="Edit" size={16} color={colors.text.brand} />
                  <Body color="brand" weight="600">New Program</Body>
                </Flex>
              </Button>
            </Box>
            <Box style={{ flex: 1 }}>
              <Button variant="secondary" size="md" fullWidth onPress={() => navigation.navigate('Availability')}>
                <Flex align="center" gap={2}>
                  <Icon name="Calendar" size={16} color={colors.text.brand} />
                  <Body color="brand" weight="600">Schedule</Body>
                </Flex>
              </Button>
            </Box>
          </Flex>
        </Box>

        {/* Tab Switcher */}
        <Box px={4} mb={3}>
          <Flex gap={2}>
            <Pressable
              onPress={() => setActiveTab('today')}
              style={{
                flex: 1, paddingVertical: 10, borderRadius: radii.md,
                backgroundColor: activeTab === 'today' ? colors.accent : colors.bg.secondary,
                alignItems: 'center',
              }}
            >
              <Body color={activeTab === 'today' ? 'inverse' : 'primary'} weight="600">Today</Body>
            </Pressable>
            <Pressable
              onPress={() => setActiveTab('clients')}
              style={{
                flex: 1, paddingVertical: 10, borderRadius: radii.md,
                backgroundColor: activeTab === 'clients' ? colors.accent : colors.bg.secondary,
                alignItems: 'center',
              }}
            >
              <Body color={activeTab === 'clients' ? 'inverse' : 'primary'} weight="600">Clients</Body>
            </Pressable>
          </Flex>
        </Box>

        {activeTab === 'today' && (
          <Box px={4} gap={3}>
            {TODAY_SESSIONS.map((session, i) => (
              <Card key={i} elevation="raised" padding={3} borderRadius="lg"
                onPress={() => {
                  if (session.status === 'confirmed') navigation.navigate('Availability' as never);
                }}
              >
                <Flex justify="space-between" align="flex-start">
                  <Flex align="center" gap={3}>
                    <Box w={48} alignItems="center">
                      <Body weight="700" size="sm">{session.time.split(' ')[0]}</Body>
                      <Caption>{session.time.split(' ')[1] || 'AM'}</Caption>
                    </Box>
                    <Box flex={1}>
                      <Flex align="center" gap={2}>
                        <Body weight="600">{session.client}</Body>
                        <Badge
                          variant={session.status === 'confirmed' ? 'success' : 'warning'}
                          size="sm"
                          label={session.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                          dot
                        />
                      </Flex>
                      <Caption>{session.type} · {session.duration} min</Caption>
                      {session.notes && <Caption color="tertiary" mt={1}>{session.notes}</Caption>}
                    </Box>
                  </Flex>
                  <Icon name="ChevronRight" size={16} color={colors.text.tertiary} />
                </Flex>

                {i < TODAY_SESSIONS.length - 1 && (
                  <Box mt={3} style={{ height: 1, backgroundColor: colors.border.light }} />
                )}
              </Card>
            ))}

            {/* Add Session Button */}
            <Button variant="outline" size="md" fullWidth onPress={() => navigation.navigate('Availability')} leftIcon={<Icon name="Plus" size={16} />}>
              Add Session
            </Button>
          </Box>
        )}

        {activeTab === 'clients' && (
          <Box px={4} gap={3}>
            {CLIENTS.map((client, i) => (
              <Card key={i} elevation="raised" padding={3} borderRadius="lg"
                onPress={() => navigation.navigate('Messages' as never)}
              >
                <Flex align="center" gap={3}>
                  <Avatar name={client.avatar} size="md" />
                  <Box flex={1}>
                    <Body weight="600">{client.name}</Body>
                    <Caption>{client.program}</Caption>
                    <Flex align="center" gap={2} mt={1}>
                      <Box style={{ flex: 1, height: 6, backgroundColor: colors.border.light, borderRadius: 3 }}>
                        <Box style={{ width: `${client.progress * 100}%`, height: 6, backgroundColor: colors.accent, borderRadius: 3 }} />
                      </Box>
                      <Caption weight="600">{client.sessionsDone}/{client.sessionsTotal}</Caption>
                    </Flex>
                    <Caption mt={1}>{client.nextSession}</Caption>
                  </Box>
                  <Icon name="ChevronRight" size={16} color={colors.text.tertiary} />
                </Flex>
              </Card>
            ))}
          </Box>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}