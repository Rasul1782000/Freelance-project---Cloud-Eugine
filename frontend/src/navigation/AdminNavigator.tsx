import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { colors } from "../utils/theme";
import AdminDashboardScreen from "../screens/admin/AdminDashboardScreen";

const Stack = createNativeStackNavigator();

const AdminNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
    </Stack.Navigator>
  );
};

export default AdminNavigator;
