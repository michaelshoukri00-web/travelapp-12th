import { useRef, useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import * as MediaLibrary from "expo-media-library";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { FormField } from "../components/FormField";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useAuth } from "../context/AuthContext";
import { useTravel } from "../context/TravelContext";
import { cleanPath, readLocalUriAsBase64, uploadLocalUri } from "../lib/storage";

export function PhotoAlbumScreen() {
  const cameraRef = useRef(null);
  const { user } = useAuth();
  const { albums, saveAlbumPhoto } = useTravel();
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraOpen, setCameraOpen] = useState(false);
  const [albumName, setAlbumName] = useState("Summer Trip");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function savePhoto(uri) {
    setBusy(true);
    setMessage("");
    try {
      await MediaLibrary.requestPermissionsAsync();
      await MediaLibrary.saveToLibraryAsync(uri);
      const path = `${user?.id || "demo"}/${cleanPath(albumName)}/${Date.now()}.jpg`;
      const upload = await uploadLocalUri("trip-photos", path, uri, "image/jpeg");
      const imageData = await readLocalUriAsBase64(uri);
      await saveAlbumPhoto({
        albumName,
        uri,
        storagePath: upload.path,
        photoUrl: upload.publicUrl,
        imageData,
        imageMimeType: "image/jpeg"
      });
      setMessage("Photo saved to album and storage.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
      setCameraOpen(false);
    }
  }

  async function takePhoto() {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        setMessage("Camera permission is required.");
        return;
      }
    }
    setCameraOpen(true);
  }

  async function captureFromCamera() {
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.82 });
    if (photo?.uri) {
      await savePhoto(photo.uri);
    }
  }

  async function pickPhoto() {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      setMessage("Photo library permission is required.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      await savePhoto(result.assets[0].uri);
    }
  }

  if (cameraOpen) {
    return (
      <Screen scroll={false}>
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFillObject} facing="back" />
        <View style={styles.cameraControls}>
          <Button label="Cancel" icon="close" variant="ghost" onPress={() => setCameraOpen(false)} />
          <Button label="Capture" icon="camera" loading={busy} onPress={captureFromCamera} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="image" message={message} tone={message.includes("required") ? "warning" : "info"} /> : null}
      <Card>
        <AppText variant="title">Trip Photo Album</AppText>
        <FormField label="Album name" value={albumName} onChangeText={setAlbumName} />
        <View style={styles.actions}>
          <Button label="Camera" icon="camera" onPress={takePhoto} loading={busy} style={styles.actionButton} />
          <Button label="Library" icon="image-multiple" variant="ghost" onPress={pickPhoto} loading={busy} style={styles.actionButton} />
        </View>
      </Card>

      <View style={styles.grid}>
        {albums.map((photo) => (
          <Pressable key={photo.id} style={styles.photoCard}>
            <Image source={{ uri: photo.uri || photo.imageUri || photo.photoUrl }} style={styles.photo} />
            <AppText variant="caption" numberOfLines={1}>{photo.albumName}</AppText>
          </Pressable>
        ))}
      </View>

      {!albums.length ? <StatusBanner icon="image-off" message="No trip photos yet." /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    gap: 10
  },
  actionButton: {
    flex: 1
  },
  cameraControls: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 28,
    flexDirection: "row",
    gap: 12
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12
  },
  photoCard: {
    width: "48%",
    gap: 6
  },
  photo: {
    height: 132,
    borderRadius: 8,
    backgroundColor: "#C7D2DE"
  }
});
