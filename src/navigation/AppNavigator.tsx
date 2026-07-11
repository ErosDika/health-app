import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Text } from "react-native";
import { useAuth } from "../context/AuthContext";
import { AppShell } from "../components/layout/AppShell";
import { LoadingState } from "../components/ui/LoadingState";
import { LandingScreen } from "../screens/auth/LandingScreen";
import { LoginScreen } from "../screens/auth/LoginScreen";
import { SignUpScreen } from "../screens/auth/SignUpScreen";
import { ForgotPasswordScreen } from "../screens/auth/ForgotPasswordScreen";
import { OnboardingScreen } from "../screens/onboarding/OnboardingScreen";
import { DashboardScreen } from "../screens/DashboardScreen";
import { FoodScreen } from "../screens/FoodScreen";
import { WaterScreen } from "../screens/WaterScreen";
import { WorkoutHomeScreen } from "../screens/WorkoutHomeScreen";
import { ProgressScreen } from "../screens/ProgressScreen";
import { ProfileScreen } from "../screens/ProfileScreen";
import { WorkoutSessionScreen } from "../screens/WorkoutSessionScreen";
import { AddWeightScreen } from "../screens/AddWeightScreen";
import { AuthStackParamList, RootStackParamList, TabParamList } from "./types";
import { navTheme, stackScreenOptions, tabScreenOptions } from "./theme";
import { colors } from "../theme";

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const tabIcons: Record<keyof TabParamList, string> = {
  Dashboard: "◉",
  Food: "🍽",
  Water: "💧",
  Workout: "🏋",
  Progress: "📈",
  Profile: "👤",
};

const MainTabs = () => (
  <AppShell>
    <Tabs.Navigator screenOptions={tabScreenOptions}>
      {(
        [
          ["Dashboard", "Home"],
          ["Food", "Food"],
          ["Water", "Water"],
          ["Workout", "Workout"],
          ["Progress", "Progress"],
          ["Profile", "Profile"],
        ] as const
      ).map(([name, label]) => (
        <Tabs.Screen
          key={name}
          name={name}
          component={
            {
              Dashboard: DashboardScreen,
              Food: FoodScreen,
              Water: WaterScreen,
              Workout: WorkoutHomeScreen,
              Progress: ProgressScreen,
              Profile: ProfileScreen,
            }[name]
          }
          options={{
            tabBarLabel: label,
            tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>{tabIcons[name]}</Text>,
          }}
        />
      ))}
    </Tabs.Navigator>
  </AppShell>
);

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
    <AuthStack.Screen name="Landing" component={LandingScreen} />
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="SignUp" component={SignUpScreen} />
    <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </AuthStack.Navigator>
);

function getNavKey(userId: string | undefined, onboardingComplete: boolean | undefined): string {
  if (!userId) return "guest";
  if (!onboardingComplete) return `onboarding-${userId}`;
  return `app-${userId}`;
}

const RootNavigator = () => {
  const { user, session, profile, loading } = useAuth();

  if (loading) {
    return <LoadingState message="Checking session..." />;
  }

  const isLoggedIn = Boolean(user && session);
  const onboardingDone = profile?.onboarding_complete === true;

  return (
    <Stack.Navigator screenOptions={{ ...stackScreenOptions, animation: "fade" }}>
      {!isLoggedIn ? (
        <Stack.Screen name="Auth" component={AuthNavigator} options={{ headerShown: false }} />
      ) : !onboardingDone ? (
        <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen name="WorkoutSession" component={WorkoutSessionScreen} options={{ title: "Workout" }} />
          <Stack.Screen name="AddWeight" component={AddWeightScreen} options={{ title: "Log Weight" }} />
        </>
      )}
    </Stack.Navigator>
  );
};

export const AppNavigator = () => {
  const { user, profile, loading } = useAuth();
  const navKey = loading ? "loading" : getNavKey(user?.id, profile?.onboarding_complete);

  return (
    <NavigationContainer key={navKey} theme={navTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
};
