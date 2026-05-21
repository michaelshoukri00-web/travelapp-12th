import { Text as RNText, StyleSheet } from "react-native";

import { useTheme } from "../context/ThemeContext";

export function AppText({ children, variant = "body", style, muted = false, ...props }) {
  const { colors } = useTheme();
  return (
    <RNText
      style={[
        styles[variant],
        { color: muted ? colors.muted : colors.text },
        style
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  hero: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800"
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "800"
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "700"
  },
  body: {
    fontSize: 15,
    lineHeight: 21
  },
  caption: {
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "600"
  }
});
