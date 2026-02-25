export interface ResourceType {
    id: number;
    resourceTypeCode: string;
    resourceTypeName: string;
    resourceCode: string;
}

export interface Resource {
    resourceCode: string;
    resourceName: string;
    resourceDesc?: string;
  resourceTypeCode: string;
}
export interface ResourceDto {
    resourceTypeCode: string;
    lstResourceMapping: Resource[];
}
