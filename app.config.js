export default ({ config }) => ({
  ...config,
  name: "Fitness Tracker",
  slug: "fitness-tracker-offline",
  version: "1.0.0",
  orientation: "portrait",
  userInterfaceStyle: "light",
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
        cameraPermission: "Allow Fitness Tracker to scan barcodes.",
      },
    ],
    [
      "expo-image-picker",
      {
        photosPermission: "Allow Fitness Tracker to access photos for food estimates.",
        cameraPermission: "Allow Fitness Tracker to take food photos.",
      },
    ],
  ],
  extra: {
    anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? "",
  },
});
