import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import * as Network from "expo-network";

import { Button } from "../components/Button";
import { FeatureTile } from "../components/FeatureTile";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useTravel } from "../context/TravelContext";
import { featureList } from "../data/sampleData";
import { t } from "../lib/i18n";
import { isSupabaseConfigured } from "../lib/supabase";

export function DashboardScreen({ navigation }) {
  const { user, isDemo } = useAuth();
  const { lowBattery, batteryLevel, colors } = useTheme();
  const { destinations, packages, bookings } = useTravel();
  const [network, setNetwork] = useState(null);

  useEffect(() => {
    Network.getNetworkStateAsync().then(setNetwork).catch(() => setNetwork(null));
  }, []);

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <AppText variant="hero">{t("dashboard")}</AppText>
          <AppText muted numberOfLines={2}>
            {user?.email}
          </AppText>
        </View>
        <Button label="Profile" icon="account" variant="ghost" onPress={() => navigation.navigate("Profile")} />
      </View>

      {isDemo || !isSupabaseConfigured ? (
        <StatusBanner icon="database-alert" tone="warning" message={t("supabaseDemo")} />
      ) : null}
      {lowBattery ? (
        <StatusBanner
          icon="battery-20"
          tone="warning"
          message={`${t("lowBattery")} (${Math.round(batteryLevel * 100)}%)`}
        />
      ) : null}
      {network?.isConnected === false ? (
        <StatusBanner icon="wifi-off" tone="warning" message="Offline mode: cached maps, currency, itinerary, and demo data remain available." />
      ) : null}

      <View style={[styles.summary, { backgroundColor: colors.surfaceAlt }]}>
        <AppText variant="caption">{destinations.length} destinations ready</AppText>
        <AppText variant="caption">{packages.length} travel packages available</AppText>
        <AppText variant="caption">{bookings.length} confirmed bookings</AppText>
      </View>

      <View style={styles.grid}>
        {featureList.map((feature) => (
          <FeatureTile
            key={feature.id}
            feature={feature}
            title={t(feature.titleKey)}
            onPress={() => navigation.navigate(feature.route)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  headerText: {
    flex: 1
  },
  summary: {
    borderRadius: 8,
    padding: 12,
    gap: 6
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between"
  }
});
