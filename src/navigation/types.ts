export type RootStackParamList = {
  ProfileSetup: { edit?: boolean } | undefined;
  MainTabs: undefined;
  Food: undefined;
  FoodSearch: undefined;
  BarcodeScanner: undefined;
  PhotoEstimate: undefined;
  WorkoutSession: undefined;
  WorkoutDetail: { workoutId: number };
  AddWeight: undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  Progress: undefined;
  Insights: undefined;
  History: undefined;
  Settings: undefined;
};
