export interface Broadcast {
  id: string;
  groupId: string;
  groupName: string;
  memberCount: number;
  createdBy: string;
  creatorPhotoUrl?: string;
  location: {
    latitude: number;
    longitude: number;
  };
  activity: string;
  expiresAt: number;
  createdAt: number;
}

export interface JoinRequest {
  id: string;
  broadcastId: string;
  requestingGroupId: string;
  requestingGroupName: string;
  requestingMemberCount: number;
  targetGroupId: string;
  message: string;
  status: 'pending' | 'accepted' | 'declined';
  requestedBy: string;
  createdAt: number;
  respondedAt?: number;
  respondedBy?: string;
}

export interface CreateBroadcastData {
  groupId: string;
  groupName: string;
  memberCount: number;
  createdBy: string;
  creatorPhotoUrl?: string;
  location: {
    latitude: number;
    longitude: number;
  };
  activity: string;
  durationMinutes: number;
}

export interface CreateJoinRequestData {
  broadcastId: string;
  requestingGroupId: string;
  requestingGroupName: string;
  requestingMemberCount: number;
  targetGroupId: string;
  message: string;
  requestedBy: string;
}
