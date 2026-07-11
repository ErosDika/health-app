import { Platform } from "react-native";
import { useSQLiteContext } from "expo-sqlite";
import { useWebDatabaseContext } from "./webDatabase";
import { DatabaseLike } from "./types";

export const useDatabase = (): DatabaseLike => {
  if (Platform.OS === "web") {
    return useWebDatabaseContext();
  }
  return useSQLiteContext();
};
