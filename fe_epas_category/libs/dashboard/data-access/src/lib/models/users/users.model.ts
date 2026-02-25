export interface Users {
  id?: string;
  username?: string;
  password?: string;
  firstName: string;
  lastName: string;
  email: string;
  emailVerified?: boolean;
  enabled?: boolean;
}

export interface UserProfile {
  preferred_username: string;
  given_name: string;
  family_name?: string;
  name?: string;
  email?: string;
  email_verified?: boolean;
}
export interface AuthResponse {
  access_token: string;
  expires_in: number;
  refresh_expires_in: number;
  refresh_token: string;
  token_type: string;
  id_token: string;
  session_state: string;
  scope: string;
}

export interface LoginDto {
  username: string;
  password: string;
  branchCode: string;
}

export interface ResourceMappingDto {
    id: number;
    resourceCode: string;
    resourceName: string;
    active?: boolean;
}

export interface ExportExcelRequest {
  labels: LabelExcelDto[];
}

export interface LabelExcelDto {
 key:string;
 value:string;
}
