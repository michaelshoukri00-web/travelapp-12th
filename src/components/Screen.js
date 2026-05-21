import { SafeAreaView, ScrollView, StyleSheet, View } from "react-native";

import { useTheme } from "../context/ThemeContext";

export function Screen({ children, scroll = true, contentStyle }) {
  const { colors } = useTheme();
  const Container = scroll ? ScrollView : View;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <Container
        style={scroll ? undefined : styles.flex}
        contentContainerStyle={scroll ? [styles.content, contentStyle] : undefined}
      >
        {children}
      </Container>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1
  },
  flex: {
    flex: 1
  },
  content: {
    padding: 16,
    paddingBottom: 32,
    gap: 14
  }
});
