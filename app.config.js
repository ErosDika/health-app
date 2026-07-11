export default ({ config }) => ({
  ...config,
  name: "FitBoard",
  slug: "fitness-tracker-offline",
  version: "2.0.0",
  orientation: "portrait",
  userInterfaceStyle: "dark",
  ios: {
    supportsTablet: true,
    infoPlist: {
      NSCameraUsageDescription: "Scan barcodes and take food photos for nutrition estimates.",
      NSPhotoLibraryUsageDescription: "Choose food photos for AI nutrition estimates.",
    },
  },
  android: {
    permissions: ["CAMERA"],
  },
  plugins: [
    [
      "expo-camera",
      {
        cameraPermission: "Allow FitBoard to scan barcodes.",
      },
    ],
    [
      "expo-image-picker",
      {
        photosPermission: "Allow FitBoard to access photos for food estimates.",
        cameraPermission: "Allow FitBoard to take food photos.",
      },
    ],
  ],
  extra: {
    anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? "",
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? "",
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "",
  },
});
