import React from "react";
import { View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Icon } from "../components/Icon";
import { colors } from "../utils/theme";
import ExpertDashboardScreen from "../screens/expert/ExpertDashboardScreen";
import ExpertAvailabilityScreen from "../screens/expert/ExpertAvailabilityScreen";
import ExpertEarningsScreen from "../screens/expert/ExpertEarningsScreen";
import ProgramBuilderScreen from "../screens/expert/ProgramBuilderScreen";
import ProfileScreen from "../screens/shared/ProfileScreen";
import MessagesScreen from "../screens/shared/MessagesScreen";
import ReviewScreen from "../screens/shared/ReviewScreen";
import NotificationsScreen from "../screens/shared/NotificationsScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const DashboardStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="DashboardMain" component={ExpertDashboardScreen} />
    <Stack.Screen name="ProgramBuilder" component={ProgramBuilderScreen} />
    <Stack.Screen name="Messages" component={MessagesScreen} />
    <Stack.Screen name="Review" component={ReviewScreen} />
  </Stack.Navigator>
);

const AvailabilityStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AvailabilityMain" component={ExpertAvailabilityScreen} />
  </Stack.Navigator>
);

const EarningsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="EarningsMain" component={ExpertEarningsScreen} />
  </Stack.Navigator>
);

const NotificationsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="NotificationsList" component={NotificationsScreen} />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProfileMain" component={ProfileScreen} />
  </Stack.Navigator>
);

const TabIcon = ({ name, focused }: { name: string; focused: boolean }) => {
  const iconColor = focused ? colors.primary : colors.textTertiary;
  const iconMap: Record<string, string> = {
    Dashboard: "Grid",
    Availability: "Calendar",
    Earnings: "Wallet",
    Notifications: "Bell",
    Profile: "User",
  };
  return (
    <View style={{ alignItems: "center" }}>
      <Icon name={iconMap[name] || "Circle"} size={24} color={iconColor} />
      {focused && (
        <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary, marginTop: 4 }} />
      )}
    </View>
  );
};

const ExpertNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
        },
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardStack} />
      <Tab.Screen name="Availability" component={AvailabilityStack} />
      <Tab.Screen name="Earnings" component={EarningsStack} />
      <Tab.Screen name="Notifications" component={NotificationsStack} />
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
};

export default ExpertNavigator;
