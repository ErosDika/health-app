import { type ReactNode } from "react";
import { Platform } from "react-native";
import { SQLiteProvider } from "expo-sqlite";
import { initDatabase } from "./schema";
import { WebDatabaseProvider } from "./webDatabase";

export const DatabaseProvider = ({ children }: { children: ReactNode }) => {
  if (Platform.OS === "web") {
    return <WebDatabaseProvider>{children}</WebDatabaseProvider>;
  }

  return (
    <SQLiteProvider databaseName="fitness.db" onInit={initDatabase}>
      {children}
    </SQLiteProvider>
  );
};
