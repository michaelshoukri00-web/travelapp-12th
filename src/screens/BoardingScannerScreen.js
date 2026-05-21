import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";

export function BoardingScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [flight, setFlight] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  function handleScan({ data }) {
    setScanning(false);
    const parsed = parseBoardingPass(data);
    setFlight(parsed);
    setMessage("Boarding pass scanned.");
  }

  if (scanning) {
    return (
      <Screen scroll={false}>
        <CameraView
          facing="back"
          onBarcodeScanned={handleScan}
          barcodeScannerSettings={{ barcodeTypes: ["qr", "pdf417", "code128", "ean13"] }}
          style={StyleSheet.absoluteFillObject}
        />
        <View style={styles.scannerOverlay}>
          <StatusBanner icon="qrcode-scan" message="Point the camera at a QR or barcode." />
          <Button label="Cancel" icon="close" variant="ghost" onPress={() => setScanning(false)} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="airplane-check" message={message} /> : null}
      {permission?.granted === false ? <StatusBanner icon="camera-off" tone="warning" message="Camera permission is required." /> : null}
      <Card>
        <AppText variant="title">Boarding Pass Scanner</AppText>
        <Button label="Scan boarding pass" icon="qrcode-scan" disabled={!permission?.granted} onPress={() => setScanning(true)} />
        <Button
          label="Use sample"
          icon="airplane"
          variant="ghost"
          onPress={() => {
            setFlight(parseBoardingPass("MC1201|CAI|IST|2026-06-03T08:45:00|12A"));
            setMessage("Sample pass loaded.");
          }}
        />
      </Card>

      {flight ? (
        <Card>
          <AppText variant="subtitle">Flight details</AppText>
          <Detail label="Flight" value={flight.flightCode} />
          <Detail label="From" value={flight.from} />
          <Detail label="To" value={flight.to} />
          <Detail label="Departure" value={flight.departureTime} />
          <Detail label="Seat" value={flight.seat} />
          <AppText muted>{flight.raw}</AppText>
        </Card>
      ) : null}
    </Screen>
  );
}

function Detail({ label, value }) {
  return (
    <View style={styles.detailRow}>
      <AppText muted>{label}</AppText>
      <AppText>{value || "Unknown"}</AppText>
    </View>
  );
}

function parseBoardingPass(data) {
  try {
    const json = JSON.parse(data);
    return {
      flightCode: json.flightCode || json.flight || "Unknown",
      from: json.from || json.origin,
      to: json.to || json.destination,
      departureTime: json.departureTime || json.departure,
      seat: json.seat,
      raw: data
    };
  } catch {
    const parts = String(data).split("|");
    if (parts.length >= 5) {
      return {
        flightCode: parts[0],
        from: parts[1],
        to: parts[2],
        departureTime: parts[3],
        seat: parts[4],
        raw: data
      };
    }
    const flightMatch = String(data).match(/[A-Z]{2}\d{3,5}/);
    return {
      flightCode: flightMatch?.[0] || "Unknown",
      from: "Unknown",
      to: "Unknown",
      departureTime: "Unknown",
      seat: "Unknown",
      raw: data
    };
  }
}

const styles = StyleSheet.create({
  scannerOverlay: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 28,
    gap: 12
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12
  }
});
