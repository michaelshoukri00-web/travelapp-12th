import { StyleSheet, View } from "react-native";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { Screen } from "../components/Screen";
import { AppText } from "../components/Text";
import { useTravel } from "../context/TravelContext";

export function BookingScreen() {
  const { destinations, packages, bookings, createBooking } = useTravel();

  function destinationName(packageItem) {
    return destinations.find((destination) => destination.id === packageItem.destinationId)?.name || "Destination";
  }

  return (
    <Screen>
      <AppText variant="title">Travel Packages</AppText>
      {packages.map((packageItem) => (
        <Card key={packageItem.id}>
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppText variant="subtitle">{packageItem.title}</AppText>
              <AppText muted>{destinationName(packageItem)} - {packageItem.nights} nights - {packageItem.hotel}</AppText>
              <AppText muted>Flight {packageItem.flightCode} - {packageItem.startDate}</AppText>
            </View>
            <AppText variant="subtitle">${packageItem.price}</AppText>
          </View>
          <Button label="Book" icon="briefcase-check" onPress={() => createBooking(packageItem)} />
        </Card>
      ))}

      <AppText variant="title">Bookings</AppText>
      {bookings.map((booking) => (
        <Card key={booking.id}>
          <View style={styles.row}>
            <View style={styles.flex}>
              <AppText variant="subtitle">{booking.title}</AppText>
              <AppText muted>{booking.status} - {new Date(booking.createdAt).toLocaleString()}</AppText>
            </View>
            <AppText>{booking.currency} {booking.total}</AppText>
          </View>
        </Card>
      ))}
      {!bookings.length ? <AppText muted>No bookings yet.</AppText> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center"
  },
  flex: {
    flex: 1
  }
});
