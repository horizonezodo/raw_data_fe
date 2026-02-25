export interface User {
  id?: string;
  username?: string;
  password?: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  emailVerified?: boolean;
  enabled?: boolean;
  enabledText?: string;
}
