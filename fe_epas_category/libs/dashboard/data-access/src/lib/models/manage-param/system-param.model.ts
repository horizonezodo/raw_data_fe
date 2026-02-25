export interface SystemParamResponse {
  id?: number;
  paramCode: string;
  paramName: string;
  paramValue: string;
  valueDescription: string;
  orgName: string;
}

export interface SystemParamDto {
  paramCode: string;
  paramName: string;
  paramValue: string;
  valueDescription?: string;
  orgCode: string;
  paramType: string;
  moduleCode?: string;
  moduleName?: string;
  paramDefaultValue: string;
}

export interface BusModule {
  moduleName: string;
  moduleCode: string;
}
