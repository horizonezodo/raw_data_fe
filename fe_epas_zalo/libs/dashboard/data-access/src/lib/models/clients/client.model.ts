export interface Client {
  id: string;
  clientId: string;
  name: string;
  description: string | null;
  type: string | null;
  rootUrl: string;
  adminUrl: string | null;
  baseUrl: string;
  surrogateAuthRequired: boolean;
  enabled: boolean;
  alwaysDisplayInConsole: boolean;
  clientAuthenticatorType: string;
  secret: string | null;
  registrationAccessToken: string | null;
  defaultRoles: string[] | null;
  redirectUris: string[];
  webOrigins: string[];
  notBefore: number;
  bearerOnly: boolean;
  consentRequired: boolean;
  standardFlowEnabled: boolean;
  implicitFlowEnabled: boolean;
  directAccessGrantsEnabled: boolean;
  serviceAccountsEnabled: boolean;
  authorizationServicesEnabled: boolean | null;
  directGrantsOnly: boolean | null;
  publicClient: boolean;
  frontchannelLogout: boolean;
  protocol: string;
  attributes: {
    [key: string]: string;
  };
  authenticationFlowBindingOverrides: Record<string, unknown>;
  fullScopeAllowed: boolean;
  nodeReRegistrationTimeout: number;
  registeredNodes: string[] | null;
  protocolMappers: Record<string, unknown>[] | null;
  clientTemplate: string | null;
  useTemplateConfig: boolean | null;
  useTemplateScope: boolean | null;
  useTemplateMappers: boolean | null;
  defaultClientScopes: string[];
  optionalClientScopes: string[];
  authorizationSettings: Record<string, unknown> | null;
  access: {
    view: boolean;
    configure: boolean;
    manage: boolean;
  };
  origin: string | null;
}

export interface ClientRole {
  id: string;
  name: string;
  description: string | null;
  scopeParamRequired: boolean | null;
  composite: boolean;
  composites: Record<string, unknown> | null;
  clientRole: boolean;
  containerId: string;
  attributes: Record<string, string> | null;
}

export interface ClientRq {
  clientId: string
  name: string,
  description: string | null,
  publicClient: boolean,
  authorizationServicesEnabled: boolean | null,
  standardFlowEnabled: boolean,
  directAccessGrantsEnabled: boolean,
  implicitFlowEnabled: boolean,
  serviceAccountsEnabled: boolean
}

export interface ClientRoleRq {
  id: string;
  roleName: string;
  description?: string
}



