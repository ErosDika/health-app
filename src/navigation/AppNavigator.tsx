import { useEffect, useState } from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useDatabase } from "../db/useDatabase";
import { DashboardScreen } from "../screens/DashboardScreen";
import { ProgressScreen } from "../screens/ProgressScreen";
import { InsightsScreen } from "../screens/InsightsScreen";
import { HistoryScreen } from "../screens/HistoryScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { FoodScreen } from "../screens/FoodScreen";
import { FoodSearchScreen } from "../screens/FoodSearchScreen";
import { BarcodeScannerScreen } from "../screens/BarcodeScannerScreen";
import { PhotoEstimateScreen } from "../screens/PhotoEstimateScreen";
import { WorkoutSessionScreen } from "../screens/WorkoutSessionScreen";
import { WorkoutDetailScreen } from "../screens/WorkoutDetailScreen";
import { AddWeightScreen } from "../screens/AddWeightScreen";
import { ProfileSetupScreen } from "../screens/ProfileSetupScreen";
import { hasProfile } from "../db/repository";
import { RootStackParamList, TabParamList } from "./types";

const Tabs = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const MainTabs = () => (
  <Tabs.Navigator>
    <Tabs.Screen name="Dashboard" component={DashboardScreen} />
    <Tabs.Screen name="Progress" component={ProgressScreen} />
    <Tabs.Screen name="Insights" component={InsightsScreen} />
    <Tabs.Screen name="History" component={HistoryScreen} />
    <Tabs.Screen name="Settings" component={SettingsScreen} />
  </Tabs.Navigator>
);

const AppStack = () => {
  const db = useDatabase();
  const [ready, setReady] = useState(false);
  const [profileExists, setProfileExists] = useState(false);

  useEffect(() => {
    hasProfile(db).then((exists) => {
      setProfileExists(exists);
      setReady(true);
    });
  }, [db]);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <Stack.Navigator initialRouteName={profileExists ? "MainTabs" : "ProfileSetup"}>
      <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} options={{ headerShown: false }} />
      <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
      <Stack.Screen name="Food" component={FoodScreen} />
      <Stack.Screen name="FoodSearch" component={FoodSearchScreen} options={{ title: "Search Food" }} />
      <Stack.Screen name="BarcodeScanner" component={BarcodeScannerScreen} options={{ title: "Scan Barcode" }} />
      <Stack.Screen name="PhotoEstimate" component={PhotoEstimateScreen} options={{ title: "Scan Photo" }} />
      <Stack.Screen name="WorkoutSession" component={WorkoutSessionScreen} options={{ title: "Workout" }} />
      <Stack.Screen name="WorkoutDetail" component={WorkoutDetailScreen} options={{ title: "Workout Detail" }} />
      <Stack.Screen name="AddWeight" component={AddWeightScreen} options={{ title: "Add Weight" }} />
    </Stack.Navigator>
  );
};

export const AppNavigator = () => (
  <NavigationContainer>
    <AppStack />
  </NavigationContainer>
);

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f9fafb" },
});
