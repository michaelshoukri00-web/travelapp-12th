import { StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "../context/ThemeContext";
import { AppText } from "./Text";

export function FormField({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, multiline }) {
  const { colors } = useTheme();

  return (
    <View style={styles.wrap}>
      <AppText variant="caption" muted>
        {label}
      </AppText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[
          styles.input,
          multiline && styles.multiline,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            color: colors.text
          }
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6
  },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15
  },
  multiline: {
    minHeight: 96,
    paddingTop: 10,
    textAlignVertical: "top"
  }
});
