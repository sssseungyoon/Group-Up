export interface Group {
  id: string;
  name: string;
  createdBy: string;
  memberIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface GroupInvitation {
  id: string;
  groupId: string;
  groupName: string;
  invitedEmail: string;
  invitedBy: string;
  invitedByName: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: number;
}
