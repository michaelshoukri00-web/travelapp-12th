import { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { FormField } from "../components/FormField";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { t } from "../lib/i18n";
import { isSupabaseConfigured } from "../lib/supabase";

function getAuthErrorMessage(error) {
  const message = error?.message || "Authentication failed.";

  if (message.toLowerCase().includes("rate limit")) {
    return "Email rate limit exceeded. Wait a few minutes, then try again or use Demo mode.";
  }

  return message;
}

export function AuthScreen() {
  const { signIn, signUp, signInWithGoogle, continueDemo } = useAuth();
  const { colors } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("signIn");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(action) {
    setBusy(true);
    setError("");
    try {
      if (action === "google") {
        await signInWithGoogle();
      } else if (action === "demo") {
        await continueDemo();
      } else if (mode === "signUp") {
        await signUp(email.trim(), password);
      } else {
        await signIn(email.trim(), password);
      }
    } catch (nextError) {
      setError(getAuthErrorMessage(nextError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.select({ ios: "padding", android: undefined })}>
        <View style={styles.hero}>
          <View style={[styles.logo, { backgroundColor: colors.primary }]}>
            <AppText variant="title" style={{ color: colors.primaryText }}>
              12
            </AppText>
          </View>
          <AppText variant="hero">{t("appName")}</AppText>
          <AppText muted>React Native Expo travel app for the Mobile Commerce 12th project.</AppText>
        </View>

        {!isSupabaseConfigured ? (
          <StatusBanner icon="database-alert" tone="warning" message={t("supabaseDemo")} />
        ) : null}

        {error ? <StatusBanner icon="alert-circle" tone="danger" message={error} /> : null}

        <Card>
          <View style={styles.segment}>
            <Button
              label={t("signIn")}
              variant={mode === "signIn" ? "primary" : "ghost"}
              onPress={() => setMode("signIn")}
              style={styles.segmentButton}
            />
            <Button
              label={t("signUp")}
              variant={mode === "signUp" ? "primary" : "ghost"}
              onPress={() => setMode("signUp")}
              style={styles.segmentButton}
            />
          </View>

          <FormField label={t("email")} value={email} onChangeText={setEmail} keyboardType="email-address" />
          <FormField label={t("password")} value={password} onChangeText={setPassword} secureTextEntry />

          <Button
            label={mode === "signUp" ? t("signUp") : t("signIn")}
            icon="login"
            loading={busy}
            onPress={() => submit("email")}
          />
          <Button label={t("google")} icon="google" variant="ghost" loading={busy} onPress={() => submit("google")} />
          <Button label={t("demo")} icon="cellphone-play" variant="ghost" loading={busy} onPress={() => submit("demo")} />
        </Card>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingTop: 32,
    paddingBottom: 18,
    gap: 10
  },
  logo: {
    width: 64,
    height: 64,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center"
  },
  segment: {
    flexDirection: "row",
    gap: 8
  },
  segmentButton: {
    flex: 1
  }
});
