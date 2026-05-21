import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useTheme } from "../context/ThemeContext";
import { AppText } from "./Text";

export function Button({ label, icon, onPress, variant = "primary", loading = false, disabled = false, style }) {
  const { colors } = useTheme();
  const isGhost = variant === "ghost";
  const isDanger = variant === "danger";
  const backgroundColor = isGhost ? "transparent" : isDanger ? colors.danger : colors.primary;
  const textColor = isGhost ? colors.primary : colors.primaryText;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderColor: isGhost ? colors.border : backgroundColor,
          opacity: disabled ? 0.55 : pressed ? 0.82 : 1
        },
        style
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <View style={styles.row}>
          {icon ? <MaterialCommunityIcons name={icon} size={18} color={textColor} /> : null}
          <AppText variant="caption" style={[styles.label, { color: textColor }]}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, active = false }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: active ? colors.primary : colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.78 : 1
        }
      ]}
    >
      <MaterialCommunityIcons name={icon} size={22} color={active ? colors.primaryText : colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  label: {
    textTransform: "uppercase",
    letterSpacing: 0
  },
  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center"
  }
});
