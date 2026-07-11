import { ReactNode } from "react";
import { ScrollView, StyleSheet, useWindowDimensions, View, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, layout, spacing } from "../../theme";

type Props = {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
  noPad?: boolean;
};

export const Screen = ({ children, scroll = true, style, noPad }: Props) => {
  const { width } = useWindowDimensions();
  const pad = noPad ? 0 : width >= 768 ? layout.screenPaddingDesktop : layout.screenPadding;
  const bottomPad = layout.bottomNavHeight + spacing.xl;

  const body = (
    <View style={[styles.inner, { paddingHorizontal: pad, paddingBottom: bottomPad }]}>{children}</View>
  );

  return (
    <SafeAreaView style={[styles.safe, style]} edges={["top", "left", "right"]}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {body}
        </ScrollView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flexGrow: 1 },
  inner: { width: "100%", maxWidth: layout.maxContentWidth, alignSelf: "center", paddingTop: spacing.lg, gap: spacing.lg },
});
