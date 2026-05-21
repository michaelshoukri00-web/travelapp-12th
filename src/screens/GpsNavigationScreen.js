import { useEffect, useMemo, useState } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import * as Location from "expo-location";
import MapView, { Marker, Polyline } from "react-native-maps";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useTheme } from "../context/ThemeContext";
import { useTravel } from "../context/TravelContext";

export function GpsNavigationScreen({ route }) {
  const { colors } = useTheme();
  const { destinations } = useTravel();
  const [destinationId, setDestinationId] = useState(route.params?.destinationId || destinations[0]?.id);
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState("Requesting location...");
  const destination = destinations.find((item) => item.id === destinationId) || destinations[0];

  useEffect(() => {
    let watcher;
    let mounted = true;

    async function start() {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setStatus("Location permission is required for GPS navigation.");
        return;
      }

      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (mounted) {
        setLocation(current.coords);
        setStatus("Live GPS is active.");
      }

      watcher = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 10 },
        (position) => setLocation(position.coords)
      );
    }

    start();
    return () => {
      mounted = false;
      watcher?.remove?.();
    };
  }, []);

  const steps = useMemo(() => buildSteps(location, destination), [destination, location]);

  function openNativeNavigation() {
    const { latitude, longitude } = destination;
    const label = encodeURIComponent(destination.name);
    const url = Platform.select({
      ios: `maps://?daddr=${latitude},${longitude}&q=${label}`,
      android: `google.navigation:q=${latitude},${longitude}`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
    });
    Linking.openURL(url);
  }

  const region = {
    latitude: location?.latitude || destination.latitude,
    longitude: location?.longitude || destination.longitude,
    latitudeDelta: 0.6,
    longitudeDelta: 0.6
  };

  return (
    <Screen>
      <StatusBanner icon="crosshairs-gps" message={status} />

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

      <View style={[styles.mapWrap, { borderColor: colors.border }]}>
        <MapView style={StyleSheet.absoluteFillObject} region={region}>
          {location ? <Marker coordinate={location} title="You" pinColor={colors.accent} /> : null}
          <Marker
            coordinate={{ latitude: destination.latitude, longitude: destination.longitude }}
            title={destination.name}
            description={destination.country}
          />
          {location ? (
            <Polyline
              coordinates={[
                { latitude: location.latitude, longitude: location.longitude },
                { latitude: destination.latitude, longitude: destination.longitude }
              ]}
              strokeColor={colors.primary}
              strokeWidth={4}
            />
          ) : null}
        </MapView>
      </View>

      <Card>
        <AppText variant="subtitle">Directions to {destination.name}</AppText>
        {steps.map((step, index) => (
          <View key={step} style={styles.step}>
            <View style={[styles.stepDot, { backgroundColor: colors.primary }]}>
              <AppText variant="caption" style={{ color: colors.primaryText }}>{index + 1}</AppText>
            </View>
            <AppText style={styles.stepText}>{step}</AppText>
          </View>
        ))}
        <Button label="Open turn-by-turn" icon="navigation" onPress={openNativeNavigation} />
      </Card>
    </Screen>
  );
}

function buildSteps(location, destination) {
  if (!location) {
    return ["Waiting for your current GPS position.", `Destination set to ${destination.name}.`];
  }
  const distance = haversine(location.latitude, location.longitude, destination.latitude, destination.longitude);
  const direction = bearingName(bearing(location.latitude, location.longitude, destination.latitude, destination.longitude));
  return [
    `Head ${direction} toward ${destination.name}.`,
    `Continue for about ${distance.toFixed(1)} km.`,
    `Arrive near ${destination.attractions?.[0] || destination.name}.`
  ];
}

function toRad(value) {
  return (value * Math.PI) / 180;
}

function toDeg(value) {
  return (value * 180) / Math.PI;
}

function haversine(lat1, lon1, lat2, lon2) {
  const radius = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function bearing(lat1, lon1, lat2, lon2) {
  const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function bearingName(value) {
  const names = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  return names[Math.round(value / 45) % 8];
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
  mapWrap: {
    height: 280,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  stepDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center"
  },
  stepText: {
    flex: 1
  }
});
