import { useState } from "react";
import { StyleSheet, View } from "react-native";
import * as Notifications from "expo-notifications";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { FormField } from "../components/FormField";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useTravel } from "../context/TravelContext";

export function RemindersScreen() {
  const { reminders, saveReminder } = useTravel();
  const [title, setTitle] = useState("Online check-in");
  const [body, setBody] = useState("Open airline app and confirm seat.");
  const [minutes, setMinutes] = useState("5");
  const [message, setMessage] = useState("");

  async function schedule() {
    const permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) {
      setMessage("Notification permission is required.");
      return;
    }
    const seconds = Math.max(1, Number(minutes) || 1) * 60;
    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { kind: "trip-reminder" }
      },
      trigger: { seconds }
    });
    await saveReminder({
      identifier,
      title,
      body,
      fireAt: new Date(Date.now() + seconds * 1000).toISOString()
    });
    setMessage("Trip reminder scheduled.");
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="bell-ring" message={message} tone={message.includes("required") ? "warning" : "info"} /> : null}
      <Card>
        <AppText variant="title">Trip Reminders</AppText>
        <FormField label="Title" value={title} onChangeText={setTitle} />
        <FormField label="Notes" value={body} onChangeText={setBody} multiline />
        <FormField label="Minutes from now" value={minutes} onChangeText={setMinutes} keyboardType="numeric" />
        <Button label="Schedule" icon="bell-plus" onPress={schedule} />
      </Card>

      {reminders.map((reminder) => (
        <Card key={reminder.id}>
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppText variant="subtitle">{reminder.title}</AppText>
              <AppText>{reminder.body}</AppText>
              <AppText muted>{new Date(reminder.fireAt).toLocaleString()}</AppText>
            </View>
          </View>
        </Card>
      ))}
      {!reminders.length ? <AppText muted>No reminders scheduled.</AppText> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10
  },
  flex: {
    flex: 1
  }
});
