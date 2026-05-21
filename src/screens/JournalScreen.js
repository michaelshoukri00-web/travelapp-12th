import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { FormField } from "../components/FormField";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useAuth } from "../context/AuthContext";
import { useTravel } from "../context/TravelContext";
import { cleanPath, readLocalUriAsBase64, uploadLocalUri } from "../lib/storage";

export function JournalScreen() {
  const { user } = useAuth();
  const { destinations, journalEntries, saveJournalEntry } = useTravel();
  const [destinationId, setDestinationId] = useState(destinations[0]?.id);
  const [title, setTitle] = useState("First day");
  const [body, setBody] = useState("Beautiful walk near the old town.");
  const [photoUri, setPhotoUri] = useState("");
  const [location, setLocation] = useState(null);
  const [message, setMessage] = useState("");
  const destination = destinations.find((item) => item.id === destinationId) || destinations[0];

  async function attachPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setMessage("Photo permission is required.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function tagLocation() {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== "granted") {
      setMessage("Location permission is required.");
      return;
    }
    const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    setLocation(current.coords);
    setMessage("Location tagged.");
  }

  function applyMarkup(markup) {
    setBody((current) => `${markup}${current}${markup}`);
  }

  async function saveEntry() {
    let uploaded = { publicUrl: photoUri, path: "" };
    let imageData = "";
    if (photoUri) {
      uploaded = await uploadLocalUri(
        "journal-photos",
        `${user?.id || "demo"}/${cleanPath(title)}-${Date.now()}.jpg`,
        photoUri,
        "image/jpeg"
      );
      imageData = await readLocalUriAsBase64(photoUri);
    }
    await saveJournalEntry({
      destinationId,
      title,
      body,
      photoUrl: uploaded.publicUrl,
      storagePath: uploaded.path,
      imageData,
      imageMimeType: imageData ? "image/jpeg" : null,
      latitude: location?.latitude || destination.latitude,
      longitude: location?.longitude || destination.longitude
    });
    setMessage("Journal entry saved.");
    setTitle("");
    setBody("");
    setPhotoUri("");
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="notebook-check" message={message} /> : null}
      <Card>
        <AppText variant="title">Travel Journal</AppText>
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
        <FormField label="Title" value={title} onChangeText={setTitle} />
        <View style={styles.toolbar}>
          <Button label="B" variant="ghost" onPress={() => applyMarkup("**")} style={styles.toolButton} />
          <Button label="I" variant="ghost" onPress={() => applyMarkup("_")} style={styles.toolButton} />
          <Button label="List" variant="ghost" onPress={() => setBody((current) => `${current}\n- `)} style={styles.toolButton} />
        </View>
        <FormField label="Entry" value={body} onChangeText={setBody} multiline />
        {photoUri ? <Image source={{ uri: photoUri }} style={styles.preview} /> : null}
        <View style={styles.actions}>
          <Button label="Photo" icon="image-plus" variant="ghost" onPress={attachPhoto} style={styles.actionButton} />
          <Button label="Location" icon="map-marker-plus" variant="ghost" onPress={tagLocation} style={styles.actionButton} />
        </View>
        <Button label="Save entry" icon="content-save" onPress={saveEntry} />
      </Card>

      {journalEntries.map((entry) => (
        <Card key={entry.id}>
          <AppText variant="subtitle">{entry.title}</AppText>
          <AppText muted>{new Date(entry.createdAt).toLocaleString()}</AppText>
          {entry.imageUri || entry.photoUrl ? <Image source={{ uri: entry.imageUri || entry.photoUrl }} style={styles.entryImage} /> : null}
          <AppText>{entry.body}</AppText>
          <AppText muted>{Number(entry.latitude).toFixed(4)}, {Number(entry.longitude).toFixed(4)}</AppText>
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
  toolbar: {
    flexDirection: "row",
    gap: 8
  },
  toolButton: {
    minWidth: 62
  },
  actions: {
    flexDirection: "row",
    gap: 10
  },
  actionButton: {
    flex: 1
  },
  preview: {
    height: 150,
    borderRadius: 8
  },
  entryImage: {
    height: 160,
    borderRadius: 8,
    backgroundColor: "#D7DEE8"
  }
});
