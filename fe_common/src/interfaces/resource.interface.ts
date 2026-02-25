export interface ResourceType {
  id: number;
  resourceTypeCode: string;
  resourceTypeName: string;
  resourceCode: string;
}

export interface Resource {
  id: string;
  resourceCode: string;
  resourceName: string;
  resourceDesc?: string;
  resourceTypeCode: string;
  check: boolean;
  resourceTypeName: string;
  resourceSql: string;
  effectiveDate?: string;
  expiryDate?: string;
}
export interface ResourceDto {
  resourceTypeCode: string;
  lstResourceMapping: Resource[];
}

export interface ResourceSearch {
  filter?: string;
  labels?: string[];
}
