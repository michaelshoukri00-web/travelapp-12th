import { useEffect, useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { Magnetometer } from "expo-sensors";

import { Button } from "../components/Button";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useTheme } from "../context/ThemeContext";
import { useTravel } from "../context/TravelContext";

export function ArFinderScreen() {
  const { colors } = useTheme();
  const { destinations } = useTravel();
  const [permission, requestPermission] = useCameraPermissions();
  const [location, setLocation] = useState(null);
  const [heading, setHeading] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let magnetometerSub;
    let mounted = true;

    async function start() {
      await requestPermission();
      const locationPermission = await Location.requestForegroundPermissionsAsync();
      if (locationPermission.status !== "granted") {
        setMessage("Location permission is required.");
      } else {
        const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (mounted) {
          setLocation(current.coords);
        }
      }

      Magnetometer.setUpdateInterval(500);
      magnetometerSub = Magnetometer.addListener((data) => {
        const angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
        setHeading((angle + 360) % 360);
      });
    }

    start();
    return () => {
      mounted = false;
      magnetometerSub?.remove?.();
    };
  }, [requestPermission]);

  const labels = useMemo(() => {
    if (!location) {
      return destinations.slice(0, 3).map((destination, index) => ({
        id: destination.id,
        title: destination.name,
        subtitle: "Finding distance...",
        left: 12 + index * 28,
        top: 90 + index * 72
      }));
    }

    return destinations.slice(0, 5).map((destination, index) => {
      const distance = haversine(location.latitude, location.longitude, destination.latitude, destination.longitude);
      const targetBearing = bearing(location.latitude, location.longitude, destination.latitude, destination.longitude);
      const relative = ((targetBearing - heading + 540) % 360) - 180;
      return {
        id: destination.id,
        title: destination.name,
        subtitle: `${distance.toFixed(1)} km - ${destination.attractions[0]}`,
        left: Math.min(72, Math.max(6, 39 + relative / 4)),
        top: 86 + index * 64
      };
    });
  }, [destinations, heading, location]);

  if (!permission?.granted) {
    return (
      <Screen>
        {message ? <StatusBanner icon="map-marker-alert" tone="warning" message={message} /> : null}
        <Button label="Enable AR camera" icon="augmented-reality" onPress={requestPermission} />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <CameraView style={StyleSheet.absoluteFillObject} facing="back" />
      {labels.map((label) => (
        <View
          key={label.id}
          style={[
            styles.label,
            {
              left: `${label.left}%`,
              top: label.top,
              backgroundColor: colors.surface,
              borderColor: colors.primary
            }
          ]}
        >
          <AppText variant="caption">{label.title}</AppText>
          <AppText muted style={styles.labelSubtitle}>{label.subtitle}</AppText>
        </View>
      ))}
      <View style={styles.heading}>
        <StatusBanner icon="compass" message={`Heading ${Math.round(heading)} degrees`} />
      </View>
    </Screen>
  );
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

const styles = StyleSheet.create({
  label: {
    position: "absolute",
    minWidth: 150,
    maxWidth: 230,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10
  },
  labelSubtitle: {
    fontSize: 11
  },
  heading: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 28
  }
});
