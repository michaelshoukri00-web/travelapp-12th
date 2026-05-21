import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { FormField } from "../components/FormField";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useTravel } from "../context/TravelContext";

export function ItineraryScreen() {
  const { destinations, itineraryItems, saveItineraryItem } = useTravel();
  const [destinationId, setDestinationId] = useState(destinations[0]?.id);
  const [dayNumber, setDayNumber] = useState("1");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [activity, setActivity] = useState("Museum visit");
  const [notes, setNotes] = useState("");
  const [message, setMessage] = useState("");

  const grouped = useMemo(() => {
    return itineraryItems.reduce((days, item) => {
      const key = `Day ${item.dayNumber || 1}`;
      days[key] = days[key] || [];
      days[key].push(item);
      return days;
    }, {});
  }, [itineraryItems]);

  async function addItem() {
    if (!activity.trim()) {
      setMessage("Activity is required.");
      return;
    }
    await saveItineraryItem({ destinationId, dayNumber, timeSlot, activity, notes });
    setMessage("Itinerary item saved.");
    setActivity("");
    setNotes("");
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="calendar-check" message={message} /> : null}
      <Card>
        <AppText variant="title">Itinerary Planner</AppText>
        <View style={styles.destinationRow}>
          {destinations.map((destination) => (
            <Button
              key={destination.id}
              label={destination.name}
              variant={destination.id === destinationId ? "primary" : "ghost"}
              onPress={() => setDestinationId(destination.id)}
              style={styles.destinationButton}
            />
          ))}
        </View>
        <View style={styles.row}>
          <View style={styles.half}>
            <FormField label="Day" value={dayNumber} onChangeText={setDayNumber} keyboardType="numeric" />
          </View>
          <View style={styles.half}>
            <FormField label="Time" value={timeSlot} onChangeText={setTimeSlot} />
          </View>
        </View>
        <FormField label="Activity" value={activity} onChangeText={setActivity} />
        <FormField label="Notes" value={notes} onChangeText={setNotes} multiline />
        <Button label="Save activity" icon="calendar-plus" onPress={addItem} />
      </Card>

      {Object.keys(grouped).map((day) => (
        <Card key={day}>
          <AppText variant="subtitle">{day}</AppText>
          {grouped[day].map((item) => (
            <View key={item.id} style={styles.timelineItem}>
              <AppText variant="caption">{item.timeSlot}</AppText>
              <View style={styles.flex}>
                <AppText>{item.activity}</AppText>
                {item.notes ? <AppText muted>{item.notes}</AppText> : null}
              </View>
            </View>
          ))}
        </Card>
      ))}
      {!itineraryItems.length ? <AppText muted>No itinerary items yet.</AppText> : null}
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
  row: {
    flexDirection: "row",
    gap: 10
  },
  half: {
    flex: 1
  },
  timelineItem: {
    flexDirection: "row",
    gap: 12
  },
  flex: {
    flex: 1
  }
});
