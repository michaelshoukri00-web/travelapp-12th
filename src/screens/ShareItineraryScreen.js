import { useState } from "react";
import { StyleSheet, View } from "react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useTravel } from "../context/TravelContext";

export function ShareItineraryScreen() {
  const { destinations, bookings, itineraryItems } = useTravel();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function sharePdf() {
    setBusy(true);
    setMessage("");
    try {
      const html = buildItineraryHtml({ destinations, bookings, itineraryItems });
      const file = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, {
          mimeType: "application/pdf",
          dialogTitle: "Share itinerary",
          UTI: "com.adobe.pdf"
        });
      }
      setMessage("Itinerary PDF generated.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="file-pdf-box" message={message} tone={message.includes("generated") ? "info" : "warning"} /> : null}
      <Card>
        <AppText variant="title">Share Itinerary</AppText>
        <AppText muted>{itineraryItems.length} activities - {bookings.length} bookings</AppText>
        <Button label="Export PDF" icon="file-pdf-box" onPress={sharePdf} loading={busy} />
      </Card>
      <Card>
        <AppText variant="subtitle">Preview</AppText>
        {itineraryItems.map((item) => (
          <View key={item.id} style={styles.previewRow}>
            <AppText variant="caption">Day {item.dayNumber}</AppText>
            <View style={styles.flex}>
              <AppText>{item.timeSlot} - {item.activity}</AppText>
              {item.notes ? <AppText muted>{item.notes}</AppText> : null}
            </View>
          </View>
        ))}
        {!itineraryItems.length ? <AppText muted>Add itinerary activities first.</AppText> : null}
      </Card>
    </Screen>
  );
}

function buildItineraryHtml({ destinations, bookings, itineraryItems }) {
  const rows = itineraryItems
    .map((item) => {
      const destination = destinations.find((entry) => entry.id === item.destinationId);
      return `
        <tr>
          <td>${escapeHtml(`Day ${item.dayNumber}`)}</td>
          <td>${escapeHtml(item.timeSlot)}</td>
          <td>${escapeHtml(destination?.name || "Destination")}</td>
          <td>${escapeHtml(item.activity)}</td>
          <td>${escapeHtml(item.notes || "")}</td>
        </tr>
      `;
    })
    .join("");

  const bookingRows = bookings
    .map(
      (booking) => `
        <li>${escapeHtml(booking.title)} - ${escapeHtml(booking.status)} - ${escapeHtml(`${booking.currency} ${booking.total}`)}</li>
      `
    )
    .join("");

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #15202B; padding: 28px; }
          h1 { margin: 0 0 8px; color: #116A7B; }
          table { border-collapse: collapse; width: 100%; margin-top: 18px; }
          th, td { border: 1px solid #D8E1EA; text-align: left; padding: 10px; font-size: 12px; }
          th { background: #EAF0F6; }
        </style>
      </head>
      <body>
        <h1>12TH Travel Itinerary</h1>
        <p>Generated ${escapeHtml(new Date().toLocaleString())}</p>
        <h2>Bookings</h2>
        <ul>${bookingRows || "<li>No bookings yet.</li>"}</ul>
        <h2>Plan</h2>
        <table>
          <thead>
            <tr><th>Day</th><th>Time</th><th>Destination</th><th>Activity</th><th>Notes</th></tr>
          </thead>
          <tbody>${rows || "<tr><td colspan=\"5\">No itinerary activities yet.</td></tr>"}</tbody>
        </table>
      </body>
    </html>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const styles = StyleSheet.create({
  previewRow: {
    flexDirection: "row",
    gap: 12
  },
  flex: {
    flex: 1
  }
});
