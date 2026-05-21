import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Callout, Marker } from "react-native-maps";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { AppText } from "../components/Text";
import { useTheme } from "../context/ThemeContext";
import { useTravel } from "../context/TravelContext";

export function InteractiveMapScreen({ route }) {
  const { colors, lowBattery } = useTheme();
  const { destinations } = useTravel();
  const selected = destinations.find((destination) => destination.id === route.params?.destinationId) || destinations[0];

  const region = useMemo(
    () => ({
      latitude: selected.latitude,
      longitude: selected.longitude,
      latitudeDelta: 0.12,
      longitudeDelta: 0.12
    }),
    [selected]
  );

  if (lowBattery) {
    return (
      <Screen>
        <AppText variant="title">Map markers</AppText>
        {destinations.map((destination) => (
          <Card key={destination.id}>
            <AppText variant="subtitle">{destination.name}</AppText>
            <AppText muted>{destination.latitude.toFixed(4)}, {destination.longitude.toFixed(4)}</AppText>
            <AppText>{[...destination.attractions, ...destination.hotels].join(" - ")}</AppText>
          </Card>
        ))}
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <MapView style={StyleSheet.absoluteFillObject} initialRegion={region}>
        {destinations.map((destination) => (
          <Marker
            key={destination.id}
            coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
            title={destination.name}
            description={destination.country}
          >
            <View style={[styles.marker, { backgroundColor: colors.primary }]}>
              <MaterialCommunityIcons name="airplane-marker" color={colors.primaryText} size={18} />
            </View>
            <Callout>
              <View style={styles.callout}>
                <AppText variant="caption">{destination.name}</AppText>
                <AppText muted>{destination.attractions[0]}</AppText>
                <AppText muted>{destination.hotels[0]}</AppText>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
      <View style={styles.legend}>
        <Card style={styles.legendCard}>
          <AppText variant="caption">Destinations, hotels, and attractions</AppText>
          <AppText muted>{selected.name} centered</AppText>
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  marker: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF"
  },
  callout: {
    width: 180,
    gap: 4
  },
  legend: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 24
  },
  legendCard: {
    gap: 4
  }
});
