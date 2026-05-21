import { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { FormField } from "../components/FormField";
import { Screen } from "../components/Screen";
import { StatusBanner } from "../components/StatusBanner";
import { AppText } from "../components/Text";
import { useTravel } from "../context/TravelContext";

export function ReviewsScreen({ route }) {
  const { destinations, reviews, saveReview } = useTravel();
  const [destinationId, setDestinationId] = useState(route.params?.destinationId || destinations[0]?.id);
  const [rating, setRating] = useState("5");
  const [body, setBody] = useState("Great experience and easy to plan.");
  const [message, setMessage] = useState("");
  const destination = destinations.find((item) => item.id === destinationId) || destinations[0];

  const visibleReviews = useMemo(
    () => reviews.filter((review) => review.destinationId === destination.id),
    [destination.id, reviews]
  );

  async function postReview() {
    if (!body.trim()) {
      setMessage("Review body is required.");
      return;
    }
    await saveReview({ destinationId: destination.id, rating, body });
    setMessage("Review posted.");
    setBody("");
  }

  return (
    <Screen>
      {message ? <StatusBanner icon="comment-check" message={message} /> : null}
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

      <Card>
        <AppText variant="title">{destination.name} Reviews</AppText>
        <FormField label="Rating 1-5" value={rating} onChangeText={setRating} keyboardType="numeric" />
        <FormField label="Review" value={body} onChangeText={setBody} multiline />
        <Button label="Post review" icon="send" onPress={postReview} />
      </Card>

      {visibleReviews.map((review) => (
        <Card key={review.id}>
          <View style={styles.row}>
            <AppText variant="subtitle">{review.rating}/5</AppText>
            <AppText muted>{review.authorName}</AppText>
          </View>
          <AppText>{review.body}</AppText>
          <AppText muted>{new Date(review.createdAt).toLocaleString()}</AppText>
        </Card>
      ))}
      {!visibleReviews.length ? <AppText muted>No reviews for this destination yet.</AppText> : null}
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
    alignItems: "center",
    justifyContent: "space-between"
  }
});
