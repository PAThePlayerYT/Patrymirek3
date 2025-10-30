export interface User {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  googleId?: string | null;
  createdAt: string;
  updatedAt: string;
}
