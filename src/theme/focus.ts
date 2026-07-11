import { Platform, ViewStyle } from "react-native";
import { colors } from "./index";

/** Visible keyboard focus ring for web — apply to Pressable style callback */
export const focusRing = (focused: boolean): ViewStyle =>
  Platform.OS === "web" && focused
    ? {
        outlineStyle: "solid",
        outlineWidth: 2,
        outlineColor: colors.protein,
        outlineOffset: 2,
      }
    : {};
