import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { MarkerView } from "@rnmapbox/maps";
import { Colors } from "@/constants/colors";
import type { Broadcast } from "@/types/broadcast.types";

// PointAnnotation uses an offscreen canvas tied to the old RN renderer —
// it produces blank output with New Architecture (newArchEnabled: true).
// MarkerView renders a live RN view and works correctly.

const ACTIVITY_EMOJI: Record<string, string> = {
  basketball: "🏀",
  soccer: "⚽",
  football: "🏈",
  baseball: "⚾",
  tennis: "🎾",
  volleyball: "🏐",
  swimming: "🏊",
  running: "🏃",
  cycling: "🚴",
  hiking: "🥾",
  yoga: "🧘",
  gym: "💪",
  golf: "⛳",
  coffee: "☕",
  food: "🍔",
  drinks: "🍻",
  study: "📚",
  gaming: "🎮",
  movies: "🎬",
  music: "🎵",
  art: "🎨",
  climbing: "🧗",
  skating: "⛸️",
  skiing: "⛷️",
  surfing: "🏄",
};

function getActivityEmoji(activity: string): string {
  const lower = activity.toLowerCase();
  for (const [key, emoji] of Object.entries(ACTIVITY_EMOJI)) {
    if (lower.includes(key)) return emoji;
  }
  return "👥";
}

interface BroadcastMarkerProps {
  broadcast: Broadcast;
  onPress?: () => void;
}

export default function BroadcastMarker({
  broadcast,
  onPress,
}: BroadcastMarkerProps) {
  const emoji = getActivityEmoji(broadcast.activity);

  return (
    <MarkerView
      coordinate={[broadcast.location.longitude, broadcast.location.latitude]}
      allowOverlap
    >
      <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
        <View style={styles.pin}>
          <View style={styles.card}>
            <Text style={styles.emoji}>{emoji}</Text>
            <View style={styles.divider} />
            <Text style={styles.count}>
              {broadcast.memberCount} {broadcast.memberCount === 1 ? "person" : "people"}
            </Text>
          </View>
          <View style={styles.tip} />
        </View>
      </TouchableOpacity>
    </MarkerView>
  );
}

const styles = StyleSheet.create({
  pin: {
    alignItems: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
    gap: 8,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  emoji: {
    fontSize: 22,
    lineHeight: 26,
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: "rgba(255, 255, 255, 0.35)",
  },
  count: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.white,
    letterSpacing: 0.2,
  },
  tip: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 9,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: Colors.primary,
  },
});
