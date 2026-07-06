import React from "react";
import { View, Text } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Icon } from "../components/Icon";
import { theme } from "@theme";
import HomeScreen from "../screens/seeker/HomeScreen";
import ProgramsScreen from "../screens/seeker/ProgramsScreen";
import ProgramDetailScreen from "../screens/seeker/ProgramDetailScreen";
import WorkoutScreen from "../screens/seeker/WorkoutScreen";
import ProgressScreen from "../screens/seeker/ProgressScreen";
import TrainerProfileScreen from "../screens/seeker/TrainerProfileScreen";
import SearchScreen from "../screens/seeker/SearchScreen";
import ExpertDetailScreen from "../screens/seeker/ExpertDetailScreen";
import BookingScreen from "../screens/seeker/BookingScreen";
import BookingsScreen from "../screens/seeker/BookingsScreen";
import ProfileScreen from "../screens/shared/ProfileScreen";
import MessagesScreen from "../screens/shared/MessagesScreen";
import ReviewScreen from "../screens/shared/ReviewScreen";
import NotificationsScreen from "../screens/shared/NotificationsScreen";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const colors = theme.colors;

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="HomeMain" component={HomeScreen} />
    <Stack.Screen name="Search" component={SearchScreen} />
    <Stack.Screen name="ExpertDetail" component={ExpertDetailScreen} />
    <Stack.Screen name="ProgramDetail" component={ProgramDetailScreen} />
    <Stack.Screen name="Workout" component={WorkoutScreen} />
    <Stack.Screen name="TrainerDetail" component={TrainerProfileScreen} />
    <Stack.Screen name="Booking" component={BookingScreen} />
    <Stack.Screen name="Messages" component={MessagesScreen} />
    <Stack.Screen name="Review" component={ReviewScreen} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
  </Stack.Navigator>
);

const ProgramsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProgramsMain" component={ProgramsScreen} />
    <Stack.Screen name="Search" component={SearchScreen} />
    <Stack.Screen name="ExpertDetail" component={ExpertDetailScreen} />
    <Stack.Screen name="ProgramDetail" component={ProgramDetailScreen} />
    <Stack.Screen name="Workout" component={WorkoutScreen} />
    <Stack.Screen name="TrainerDetail" component={TrainerProfileScreen} />
  </Stack.Navigator>
);

const ProgressStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProgressMain" component={ProgressScreen} />
  </Stack.Navigator>
);

const BookingsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="BookingsList" component={BookingsScreen} />
    <Stack.Screen name="Messages" component={MessagesScreen} />
    <Stack.Screen name="Review" component={ReviewScreen} />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProfileMain" component={ProfileScreen} />
  </Stack.Navigator>
);

const TabIcon = ({ name, focused }: { name: string; focused: boolean }) => {
  const iconColor = focused ? colors.accent : colors.text.tertiary;
  const iconMap: Record<string, string> = {
    Home: "Home",
    Programs: "Book",
    Progress: "BarChart",
    Bookings: "Calendar",
    Profile: "User",
  };
  return (
    <View style={{ alignItems: "center" }}>
      <Icon name={iconMap[name] || "Circle"} size={22} color={iconColor} />
      {focused && (
        <View style={{ width: 16, height: 3, borderRadius: 1.5, backgroundColor: colors.accent, marginTop: 4 }} />
      )}
    </View>
  );
};

const SeekerNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.text.tertiary,
        tabBarStyle: {
          backgroundColor: colors.bg.primary,
          borderTopWidth: 1,
          borderTopColor: colors.border.light,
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
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Programs" component={ProgramsStack} />
      <Tab.Screen name="Progress" component={ProgressStack} />
      <Tab.Screen name="Bookings" component={BookingsStack} />
      <Tab.Screen name="Profile" component={ProfileStack} />
    </Tab.Navigator>
  );
};

export default SeekerNavigator;