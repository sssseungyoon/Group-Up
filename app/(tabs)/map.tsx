import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList,
  Text,
  Modal,
} from 'react-native';
import Mapbox, { MapView, Camera, LocationPuck } from '@rnmapbox/maps';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
import { useGroups } from '@/hooks/useGroups';
import { useLocation } from '@/hooks/useLocation';
import { useBroadcasts } from '@/hooks/useBroadcasts';
import { useJoinRequests } from '@/hooks/useJoinRequests';
import {
  createBroadcast,
  deleteBroadcast,
  createJoinRequest,
  respondToJoinRequest,
} from '@/services/broadcast.service';
import { getUserProfile } from '@/services/user.service';
import BroadcastLayer from '@/components/map/BroadcastLayer';
import BroadcastPreview from '@/components/map/BroadcastPreview';
import CreateBroadcastModal from '@/components/map/CreateBroadcastModal';
import JoinRequestModal from '@/components/map/JoinRequestModal';
import JoinRequestCard from '@/components/map/JoinRequestCard';
import ActiveBroadcastBanner from '@/components/map/ActiveBroadcastBanner';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import type { Broadcast } from '@/types/broadcast.types';

Mapbox.setAccessToken(process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN ?? '');

export default function MapScreen() {
  const { user } = useAuth();
  const { groups } = useGroups(user?.uid);
  const { location, loading: locationLoading } = useLocation();
  const { broadcasts } = useBroadcasts();

  const groupIds = useMemo(() => groups.map((g) => g.id), [groups]);
  const { requests } = useJoinRequests(groupIds);

  // Find the broadcast belonging to one of the user's own groups
  const activeBroadcast = useMemo(() => {
    for (const g of groups) {
      const b = broadcasts.find((broadcast) => broadcast.groupId === g.id);
      if (b) return b;
    }
    return null;
  }, [groups, broadcasts]);

  const cameraRef = useRef<Camera>(null);

  const handleRecenter = useCallback(() => {
    if (!location) return;
    cameraRef.current?.setCamera({
      centerCoordinate: [location.longitude, location.latitude],
      zoomLevel: 14,
      animationDuration: 500,
    });
  }, [location]);

  const handleFlyToBroadcast = useCallback((broadcast: Broadcast) => {
    cameraRef.current?.setCamera({
      centerCoordinate: [broadcast.location.longitude, broadcast.location.latitude],
      zoomLevel: 16,
      animationDuration: 600,
    });
  }, []);

  const [mapLoaded, setMapLoaded] = useState(false);
  const [selectedBroadcast, setSelectedBroadcast] = useState<Broadcast | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinRequestModal, setShowJoinRequestModal] = useState(false);
  const [showRequestsModal, setShowRequestsModal] = useState(false);

  // Auto-expire: re-render periodically to update time displays
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  const ownGroupIds = useMemo(() => new Set(groupIds), [groupIds]);

  const handleMapPress = useCallback(() => {
    setSelectedBroadcast(null);
  }, []);

  const handleCreateBroadcast = useCallback(
    async (groupId: string, activity: string, durationMinutes: number) => {
      if (!location) {
        Alert.alert('No location', 'Enable location services to start broadcasting.');
        return;
      }
      if (!user) return;

      const group = groups.find((g) => g.id === groupId);
      if (!group) return;

      // Check if group already has an active broadcast
      const existing = broadcasts.find((b) => b.groupId === groupId);
      if (existing) {
        Alert.alert('Already broadcasting', 'This group already has an active broadcast. Stop it first.');
        return;
      }

      const userProfile = await getUserProfile(user.uid);
      await createBroadcast({
        groupId,
        groupName: group.name,
        memberCount: group.memberIds.length,
        createdBy: user.uid,
        creatorPhotoUrl: userProfile?.profilePictureUrl ?? '',
        location,
        activity,
        durationMinutes,
      });
    },
    [location, user, groups, broadcasts],
  );

  const handleSendJoinRequest = useCallback(
    async (requestingGroupId: string, message: string) => {
      if (!selectedBroadcast || !user) return;

      const group = groups.find((g) => g.id === requestingGroupId);
      if (!group) return;

      await createJoinRequest({
        broadcastId: selectedBroadcast.id,
        requestingGroupId,
        requestingGroupName: group.name,
        requestingMemberCount: group.memberIds.length,
        targetGroupId: selectedBroadcast.groupId,
        message,
        requestedBy: user.uid,
      });

      setSelectedBroadcast(null);
    },
    [selectedBroadcast, user, groups],
  );

  const handleAcceptRequest = useCallback(
    async (requestId: string) => {
      if (!user) return;
      await respondToJoinRequest(requestId, 'accepted', user.uid);
    },
    [user],
  );

  const handleDeclineRequest = useCallback(
    async (requestId: string) => {
      if (!user) return;
      await respondToJoinRequest(requestId, 'declined', user.uid);
    },
    [user],
  );

  const handleStopBroadcast = useCallback(async () => {
    if (!activeBroadcast) return;
    Alert.alert('Stop Broadcasting', 'Are you sure you want to stop broadcasting?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Stop',
        style: 'destructive',
        onPress: () => deleteBroadcast(activeBroadcast.id),
      },
    ]);
  }, [activeBroadcast]);

  const pendingRequestCount = requests.length;

  if (locationLoading) {
    return <LoadingSpinner />;
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        styleURL="mapbox://styles/mapbox/streets-v12"
        onPress={handleMapPress}
        onDidFinishLoadingMap={() => setMapLoaded(true)}
      >
        <Camera
          ref={cameraRef}
          defaultSettings={{
            centerCoordinate: location
              ? [location.longitude, location.latitude]
              : [-98.5795, 39.8283],
            zoomLevel: location ? 14 : 3,
          }}
        />
        {!activeBroadcast && <LocationPuck puckBearingEnabled puckBearing="heading" />}

        {mapLoaded && (
          <BroadcastLayer
            broadcasts={broadcasts}
            onPress={setSelectedBroadcast}
          />
        )}
      </MapView>

      {/* Active broadcast banner */}
      {activeBroadcast && (
        <ActiveBroadcastBanner
          broadcast={activeBroadcast}
          pendingRequestCount={pendingRequestCount}
          onViewRequests={() => setShowRequestsModal(true)}
          onStop={handleStopBroadcast}
          onPress={() => handleFlyToBroadcast(activeBroadcast)}
        />
      )}

      {/* Broadcast preview card */}
      {selectedBroadcast && (
        <BroadcastPreview
          broadcast={selectedBroadcast}
          isOwnGroup={ownGroupIds.has(selectedBroadcast.groupId)}
          onJoinRequest={() => setShowJoinRequestModal(true)}
          onClose={() => setSelectedBroadcast(null)}
        />
      )}

      {/* FAB to create broadcast */}
      {groups.length > 0 && !selectedBroadcast && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setShowCreateModal(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="megaphone" size={24} color={Colors.white} />
        </TouchableOpacity>
      )}

      {/* Recenter button */}
      {location && (
        <TouchableOpacity
          style={styles.recenterButton}
          onPress={handleRecenter}
          activeOpacity={0.8}
        >
          <Ionicons name="locate" size={22} color={Colors.primary} />
        </TouchableOpacity>
      )}

      {/* Create broadcast modal */}
      <CreateBroadcastModal
        visible={showCreateModal}
        groups={groups}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateBroadcast}
      />

      {/* Join request modal */}
      <JoinRequestModal
        visible={showJoinRequestModal}
        broadcast={selectedBroadcast}
        groups={groups}
        onClose={() => setShowJoinRequestModal(false)}
        onSubmit={handleSendJoinRequest}
      />

      {/* Incoming join requests modal */}
      <Modal visible={showRequestsModal} animationType="slide" transparent>
        <View style={styles.requestsOverlay}>
          <View style={styles.requestsContainer}>
            <View style={styles.requestsHeader}>
              <Text style={styles.requestsTitle}>
                Join Requests ({requests.length})
              </Text>
              <TouchableOpacity onPress={() => setShowRequestsModal(false)}>
                <Ionicons name="close" size={24} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>
            {requests.length === 0 ? (
              <Text style={styles.emptyText}>No pending requests</Text>
            ) : (
              <FlatList
                data={requests}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <JoinRequestCard
                    request={item}
                    onAccept={handleAcceptRequest}
                    onDecline={handleDeclineRequest}
                  />
                )}
                contentContainerStyle={styles.requestsList}
              />
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  recenterButton: {
    position: 'absolute',
    bottom: 168,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  requestsOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  requestsContainer: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
    maxHeight: '70%',
  },
  requestsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  requestsTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  requestsList: {
    paddingBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 24,
  },
});
