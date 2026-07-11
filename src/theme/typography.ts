import { TextStyle } from "react-native";
import { fonts, typeScale } from "./index";

export const displayStyle = (size: keyof typeof typeScale = "displayHero"): TextStyle => ({
  fontFamily: fonts.display,
  ...typeScale[size],
  ...( { fontFamily: `${fonts.display}, ${fonts.displayFallback}` } as TextStyle ),
});

export const bodyStyle = (size: keyof typeof typeScale = "body"): TextStyle => ({
  fontFamily: `${fonts.body}, ${fonts.bodyFallback}`,
  ...typeScale[size],
});

export const trackedStyle = (size: "tracked" | "trackedLarge" = "tracked"): TextStyle => ({
  fontFamily: `${fonts.mono}, ${fonts.monoFallback}`,
  ...typeScale[size],
});
