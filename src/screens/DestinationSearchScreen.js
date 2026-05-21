import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { FormField } from "../components/FormField";
import { Screen } from "../components/Screen";
import { AppText } from "../components/Text";
import { useTheme } from "../context/ThemeContext";
import { useTravel } from "../context/TravelContext";

export function DestinationSearchScreen({ navigation }) {
  const { colors } = useTheme();
  const { searchDestinations, destinations } = useTravel();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(destinations.slice(0, 5));

  useEffect(() => {
    const timer = setTimeout(async () => {
      const next = await searchDestinations(query);
      setResults(next);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, searchDestinations]);

  return (
    <Screen>
      <FormField label="Search destinations" value={query} onChangeText={setQuery} placeholder="Cairo, Paris, beach, culture..." />

      <View style={[styles.autocomplete, { backgroundColor: colors.surfaceAlt }]}>
        {results.slice(0, 4).map((destination) => (
          <Pressable
            key={destination.id}
            onPress={() => setQuery(destination.name)}
            style={({ pressed }) => [styles.suggestion, { opacity: pressed ? 0.7 : 1 }]}
          >
            <MaterialCommunityIcons name="map-marker" color={colors.primary} size={18} />
            <AppText>{destination.name}</AppText>
            <AppText muted>{destination.country}</AppText>
          </Pressable>
        ))}
      </View>

      {results.map((destination) => (
        <Card key={destination.id}>
          <Image source={{ uri: destination.imageUrl }} style={styles.image} />
          <View style={styles.cardHeader}>
            <View style={styles.flex}>
              <AppText variant="subtitle">{destination.name}</AppText>
              <AppText muted>{destination.country} - {destination.category}</AppText>
            </View>
            <AppText variant="caption">${destination.basePrice}</AppText>
          </View>
          <AppText>{destination.description}</AppText>
          <View style={styles.actions}>
            <Button label="Map" icon="map" variant="ghost" onPress={() => navigation.navigate("InteractiveMap", { destinationId: destination.id })} style={styles.actionButton} />
            <Button label="Navigate" icon="navigation" onPress={() => navigation.navigate("GpsNavigation", { destinationId: destination.id })} style={styles.actionButton} />
            <Button label="Reviews" icon="comment" variant="ghost" onPress={() => navigation.navigate("Reviews", { destinationId: destination.id })} style={styles.actionButton} />
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  autocomplete: {
    borderRadius: 8,
    padding: 8,
    gap: 6
  },
  suggestion: {
    minHeight: 36,
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  image: {
    height: 150,
    borderRadius: 8,
    backgroundColor: "#D7DEE8"
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  flex: {
    flex: 1
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  actionButton: {
    flexGrow: 1
  }
});
