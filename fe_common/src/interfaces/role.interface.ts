export interface Role {
  id?: string;
  name: string;
  roleName?: string;
  description?: string;
  composite?: boolean;
  clientRole: boolean;
  containerId: string;
  clientId?: string;
}

export interface RoleTable {
  name: string;
  description?: string;
}
