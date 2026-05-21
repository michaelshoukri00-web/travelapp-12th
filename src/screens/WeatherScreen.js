import { useState } from "react";
import { StyleSheet, View } from "react-native";
import * as Network from "expo-network";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useTravel } from "../context/TravelContext";

const weatherApi = process.env.EXPO_PUBLIC_WEATHER_API_URL || "https://api.open-meteo.com/v1/forecast";

export function WeatherScreen() {
  const { destinations } = useTravel();
  const [destinationId, setDestinationId] = useState(destinations[0]?.id);
  const [forecast, setForecast] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const destination = destinations.find((item) => item.id === destinationId) || destinations[0];

  async function loadForecast() {
    setBusy(true);
    setMessage("");
    try {
      const network = await Network.getNetworkStateAsync();
      if (!network.isConnected) {
        setMessage("No connection. Try again when online.");
        return;
      }
      const url =
        `${weatherApi}?latitude=${destination.latitude}&longitude=${destination.longitude}` +
        "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto";
      const response = await fetch(url);
      const json = await response.json();
      setForecast({
        dates: json.daily?.time || [],
        max: json.daily?.temperature_2m_max || [],
        min: json.daily?.temperature_2m_min || [],
        rain: json.daily?.precipitation_probability_max || []
      });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="weather-cloudy-alert" tone="warning" message={message} /> : null}
      <View style={styles.destinationRow}>
        {destinations.map((item) => (
          <Button
            key={item.id}
            label={item.name}
            variant={item.id === destination.id ? "primary" : "ghost"}
            onPress={() => setDestinationId(item.id)}
            style={styles.destinationButton}
          />
        ))}
      </View>
      <Card>
        <AppText variant="title">{destination.name} Forecast</AppText>
        <AppText muted>{destination.country}</AppText>
        <Button label="Fetch weather" icon="weather-partly-cloudy" onPress={loadForecast} loading={busy} />
      </Card>
      {forecast?.dates?.map((date, index) => (
        <Card key={date}>
          <View style={styles.row}>
            <AppText variant="subtitle">{date}</AppText>
            <AppText>{forecast.min[index]}C / {forecast.max[index]}C</AppText>
          </View>
          <AppText muted>Rain chance: {forecast.rain[index] ?? 0}%</AppText>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  destinationRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  destinationButton: {
    minWidth: 92
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10
  }
});
