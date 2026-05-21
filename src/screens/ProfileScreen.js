import { useState } from "react";
import { StyleSheet, View } from "react-native";
import * as Localization from "expo-localization";

import { Button, IconButton } from "../components/Button";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { i18n, setLocale, t } from "../lib/i18n";
import { isSupabaseConfigured } from "../lib/supabase";

export function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { mode, preference, setPreference, batteryLevel, lowBattery, colors } = useTheme();
  const [locale, setLocaleState] = useState(i18n.locale);
  const deviceLocale = Localization.getLocales?.()[0]?.languageTag || "en";

  function changeLocale(nextLocale) {
    setLocale(nextLocale);
    setLocaleState(nextLocale);
  }

  return (
    <Screen>
      <Card>
        <AppText variant="title">Account</AppText>
        <AppText>{user?.email}</AppText>
        <StatusBanner
          icon={isSupabaseConfigured ? "database-check" : "database-alert"}
          tone={isSupabaseConfigured ? "info" : "warning"}
          message={isSupabaseConfigured ? "Supabase project connected." : t("supabaseDemo")}
        />
      </Card>

      <Card>
        <AppText variant="subtitle">Theme</AppText>
        <View style={styles.row}>
          <IconButton icon="theme-light-dark" label="System theme" active={preference === "system"} onPress={() => setPreference("system")} />
          <IconButton icon="white-balance-sunny" label="Light theme" active={preference === "light"} onPress={() => setPreference("light")} />
          <IconButton icon="moon-waning-crescent" label="Dark theme" active={preference === "dark"} onPress={() => setPreference("dark")} />
        </View>
        <AppText muted>Current mode: {mode}</AppText>
      </Card>

      <Card>
        <AppText variant="subtitle">Battery</AppText>
        <View style={styles.meter}>
          <View
            style={[
              styles.meterFill,
              {
                width: `${Math.max(4, Math.round(batteryLevel * 100))}%`,
                backgroundColor: lowBattery ? colors.warning : colors.success
              }
            ]}
          />
        </View>
        <AppText muted>{Math.round(batteryLevel * 100)}% battery</AppText>
        {lowBattery ? <StatusBanner icon="battery-20" tone="warning" message={t("lowBattery")} /> : null}
      </Card>

      <Card>
        <AppText variant="subtitle">{t("features.language")}</AppText>
        <AppText muted>Device locale: {deviceLocale}</AppText>
        <View style={styles.row}>
          <Button label="EN" variant={locale === "en" ? "primary" : "ghost"} onPress={() => changeLocale("en")} style={styles.langButton} />
          <Button label="ES" variant={locale === "es" ? "primary" : "ghost"} onPress={() => changeLocale("es")} style={styles.langButton} />
          <Button label="AR" variant={locale === "ar" ? "primary" : "ghost"} onPress={() => changeLocale("ar")} style={styles.langButton} />
        </View>
      </Card>

      <Button label={t("signOut")} icon="logout" variant="danger" onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  meter: {
    height: 12,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#8A8A8A"
  },
  meterFill: {
    height: "100%"
  },
  langButton: {
    minWidth: 74
  }
});
