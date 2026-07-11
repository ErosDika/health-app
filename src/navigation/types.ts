export type AuthStackParamList = {
  Landing: undefined;
  Login: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Onboarding: undefined;
  MainTabs: undefined;
  FoodSearch: undefined;
  WorkoutSession: { workoutId: string };
  AddWeight: undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  Food: undefined;
  Water: undefined;
  Workout: undefined;
  Progress: undefined;
  Profile: undefined;
};
