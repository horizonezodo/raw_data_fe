export interface UserProfile {
  preferred_username: string;
  given_name: string;
  family_name?: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
  org?: string;
  organization?: string;
  resourceName?: string;
}
