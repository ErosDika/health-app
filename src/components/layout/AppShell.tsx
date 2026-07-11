import { ReactNode } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useWindowDimensions } from "react-native";
import { Sidebar } from "./Sidebar";
import { colors } from "../../theme";

export const AppShell = ({ children }: { children: ReactNode }) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024 && Platform.OS === "web";

  if (isDesktop) {
    return (
      <View style={styles.desktop}>
        <Sidebar />
        <View style={styles.content}>{children}</View>
      </View>
    );
  }
  return <View style={styles.mobile}>{children}</View>;
};

const styles = StyleSheet.create({
  desktop: { flex: 1, flexDirection: "row", backgroundColor: colors.bg },
  content: { flex: 1 },
  mobile: { flex: 1, backgroundColor: colors.bg },
});
