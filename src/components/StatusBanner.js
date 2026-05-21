import { StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useTheme } from "../context/ThemeContext";
import { AppText } from "./Text";

export function StatusBanner({ message, icon = "information", tone = "info" }) {
  const { colors } = useTheme();
  const toneColor = tone === "warning" ? colors.warning : tone === "danger" ? colors.danger : colors.primary;

  return (
    <View style={[styles.banner, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
      <MaterialCommunityIcons name={icon} size={20} color={toneColor} />
      <AppText style={styles.text}>{message}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    gap: 10,
    alignItems: "center"
  },
  text: {
    flex: 1
  }
});
