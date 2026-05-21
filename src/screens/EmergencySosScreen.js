import { useEffect, useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import * as Cellular from "expo-cellular";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { emergencyNumbers } from "../data/sampleData";

export function EmergencySosScreen() {
  const [country, setCountry] = useState(emergencyNumbers[0]);
  const [cellularInfo, setCellularInfo] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadCellular() {
      const [carrier, generation, iso] = await Promise.all([
        Cellular.getCarrierNameAsync?.().catch(() => null),
        Cellular.getCellularGenerationAsync?.().catch(() => null),
        Cellular.getIsoCountryCodeAsync?.().catch(() => null)
      ]);
      setCellularInfo({ carrier, generation, iso });
    }
    loadCellular();
  }, []);

  function call(number, label) {
    setMessage(`${label}: ${number}`);
    Linking.openURL(`tel:${number}`);
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="phone-in-talk" message={message} /> : null}
      <Card>
        <AppText variant="title">Emergency SOS</AppText>
        <AppText muted>Carrier: {cellularInfo.carrier || "Unknown"} - {cellularInfo.generation || "Unknown"} - {cellularInfo.iso || "Unknown"}</AppText>
      </Card>
      <View style={styles.countryRow}>
        {emergencyNumbers.map((item) => (
          <Button
            key={item.country}
            label={item.country}
            variant={item.country === country.country ? "primary" : "ghost"}
            onPress={() => setCountry(item)}
            style={styles.countryButton}
          />
        ))}
      </View>
      <Card>
        <AppText variant="subtitle">{country.country}</AppText>
        <Button label={`Police ${country.police}`} icon="shield-alert" variant="danger" onPress={() => call(country.police, "Police")} />
        <Button label={`Ambulance ${country.ambulance}`} icon="ambulance" variant="danger" onPress={() => call(country.ambulance, "Ambulance")} />
        <Button label={`Fire ${country.fire}`} icon="fire-truck" variant="danger" onPress={() => call(country.fire, "Fire")} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  countryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  countryButton: {
    minWidth: 120
  }
});
