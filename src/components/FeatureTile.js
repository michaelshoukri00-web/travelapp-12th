import { Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useTheme } from "../context/ThemeContext";
import { AppText } from "./Text";

export function FeatureTile({ feature, title, onPress }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.78 : 1
        }
      ]}
    >
      <View style={[styles.badge, { backgroundColor: colors.surfaceAlt }]}>
        <AppText variant="caption">{feature.number}</AppText>
      </View>
      <MaterialCommunityIcons name={feature.icon} size={26} color={colors.primary} />
      <AppText variant="caption" style={styles.title} numberOfLines={2}>
        {title}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: "48%",
    minHeight: 124,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    justifyContent: "space-between",
    gap: 10
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  title: {
    minHeight: 34
  }
});
