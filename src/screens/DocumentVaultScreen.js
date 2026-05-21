import { useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { FormField } from "../components/FormField";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useAuth } from "../context/AuthContext";
import { useTravel } from "../context/TravelContext";
import { cleanPath, uploadLocalUri } from "../lib/storage";

export function DocumentVaultScreen() {
  const { user } = useAuth();
  const { documents, saveDocument } = useTravel();
  const [category, setCategory] = useState("passport");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function pickDocument() {
    setBusy(true);
    setMessage("");
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        type: ["application/pdf", "image/*"]
      });
      if (result.canceled || !result.assets?.[0]) {
        return;
      }
      const asset = result.assets[0];
      const storagePath = `${user?.id || "demo"}/${category}/${Date.now()}-${cleanPath(asset.name)}`;
      const upload = await uploadLocalUri("travel-documents", storagePath, asset.uri, asset.mimeType || "application/octet-stream");
      await saveDocument({
        category,
        name: asset.name,
        size: asset.size,
        uri: asset.uri,
        storagePath: upload.path,
        publicUrl: upload.publicUrl
      });
      setMessage("Document stored.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="file-lock" message={message} tone={message.includes("stored") ? "info" : "warning"} /> : null}
      <Card>
        <AppText variant="title">Document Vault</AppText>
        <FormField label="Category" value={category} onChangeText={setCategory} placeholder="passport, visa, insurance" />
        <Button label="Pick document" icon="file-upload" onPress={pickDocument} loading={busy} />
      </Card>

      {documents.map((document) => (
        <Card key={document.id}>
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppText variant="subtitle">{document.name}</AppText>
              <AppText muted>{document.category} - {document.size || 0} bytes</AppText>
            </View>
            <Button label="Open" icon="open-in-new" variant="ghost" onPress={() => Linking.openURL(document.publicUrl || document.uri)} />
          </View>
        </Card>
      ))}
      {!documents.length ? <AppText muted>No documents stored.</AppText> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  flex: {
    flex: 1
  }
});
