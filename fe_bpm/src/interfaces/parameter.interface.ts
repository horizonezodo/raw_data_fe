export interface Parameter {
  paramCode: string;
  paramName: string;
  paramValue: string;
  valueDescription: string;
  orgCode: string;
  paramType: string;
  moduleCode?: string;
  moduleName?: string;
  paramDefaultValue: string;
}
