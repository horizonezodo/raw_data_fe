export interface BusModule {
  moduleCode: string;
  moduleName: string;
}

export interface BusModuleProcessType {
  moduleCode: string;
  moduleName: string;
  processTypeCode: string;
  processTypeName: string;
}

export interface ModuleGroup {
  moduleCode: string;
  moduleName: string;
}

export interface AcctEntryTree {
  moduleName: string;
  processTypes?: ProcessType[];
}

export interface ProcessType {
  processTypeCode: string;
  processTypeName: string;
}
