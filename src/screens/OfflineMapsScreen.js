import { useEffect, useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import * as FileSystem from "expo-file-system/legacy";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useTravel } from "../context/TravelContext";
import { cacheRemoteFile, ensureDirectoryAsync } from "../lib/storage";

const tileDirectory = `${FileSystem.documentDirectory}offline-maps/`;

export function OfflineMapsScreen() {
  const { destinations } = useTravel();
  const [selectedId, setSelectedId] = useState(destinations[0]?.id);
  const [cachedTiles, setCachedTiles] = useState([]);
  const [previewUri, setPreviewUri] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const selected = destinations.find((destination) => destination.id === selectedId) || destinations[0];

  useEffect(() => {
    refreshTiles();
  }, []);

  async function refreshTiles() {
    try {
      await ensureDirectoryAsync(tileDirectory);
      const files = await FileSystem.readDirectoryAsync(tileDirectory);
      setCachedTiles(files);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function cacheDestination() {
    setBusy(true);
    setMessage("");
    try {
      const zoom = 12;
      const tile = latLonToTile(selected.latitude, selected.longitude, zoom);
      const fileName = `${selected.id}-z${zoom}-${tile.x}-${tile.y}.png`;
      const uri = await cacheRemoteFile(`https://tile.openstreetmap.org/${zoom}/${tile.x}/${tile.y}.png`, fileName);
      setPreviewUri(uri);
      setMessage(`${selected.name} tile cached for offline access.`);
      await refreshTiles();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="map-clock" message={message} tone={message.includes("cached") ? "info" : "warning"} /> : null}
      <View style={styles.destinationRow}>
        {destinations.map((item) => (
          <Button
            key={item.id}
            label={item.name}
            variant={item.id === selected.id ? "primary" : "ghost"}
            onPress={() => setSelectedId(item.id)}
            style={styles.destinationButton}
          />
        ))}
      </View>
      <Card>
        <AppText variant="title">{selected.name}</AppText>
        <AppText muted>{selected.latitude.toFixed(4)}, {selected.longitude.toFixed(4)}</AppText>
        <Button label="Download map tile" icon="download" onPress={cacheDestination} loading={busy} />
      </Card>

      {previewUri ? <Image source={{ uri: previewUri }} style={styles.tilePreview} /> : null}

      <Card>
        <AppText variant="subtitle">Cached tiles</AppText>
        {cachedTiles.map((tile) => (
          <AppText key={tile} muted>{tile}</AppText>
        ))}
        {!cachedTiles.length ? <AppText muted>No offline map tiles stored.</AppText> : null}
      </Card>
    </Screen>
  );
}

function latLonToTile(lat, lon, zoom) {
  const latRad = (lat * Math.PI) / 180;
  const n = 2 ** zoom;
  return {
    x: Math.floor(((lon + 180) / 360) * n),
    y: Math.floor(((1 - Math.asinh(Math.tan(latRad)) / Math.PI) / 2) * n)
  };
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
  tilePreview: {
    height: 220,
    borderRadius: 8,
    backgroundColor: "#D7DEE8"
  }
});
