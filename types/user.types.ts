export interface User {
  uid: string;
  email: string;
  name: string;
  university: string;
  bio: string;
  profilePictureUrl: string;
  createdAt: number;
  updatedAt: number;
}

export type CreateUserData = Pick<User, 'uid' | 'email' | 'name'>;
export type UpdateUserData = Partial<Pick<User, 'name' | 'university' | 'bio' | 'profilePictureUrl'>>;
