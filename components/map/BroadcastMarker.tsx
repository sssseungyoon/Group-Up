import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MarkerView } from '@rnmapbox/maps';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import type { Broadcast } from '@/types/broadcast.types';

interface BroadcastMarkerProps {
  broadcast: Broadcast;
  onPress: (broadcast: Broadcast) => void;
}

export default function BroadcastMarker({ broadcast, onPress }: BroadcastMarkerProps) {
  return (
    <MarkerView
      coordinate={[broadcast.location.longitude, broadcast.location.latitude]}
      allowOverlap
    >
      <TouchableOpacity
        style={styles.container}
        onPress={() => onPress(broadcast)}
        activeOpacity={0.8}
      >
        <View style={styles.pin}>
          <Ionicons name="people" size={18} color={Colors.white} />
        </View>
        <Text style={styles.label} numberOfLines={1}>
          {broadcast.groupName}
        </Text>
      </TouchableOpacity>
    </MarkerView>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  pin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 2,
    maxWidth: 80,
    textAlign: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 4,
    overflow: 'hidden',
  },
});
