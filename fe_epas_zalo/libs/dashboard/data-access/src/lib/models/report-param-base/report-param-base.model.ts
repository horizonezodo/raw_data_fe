import { PageableRequest } from "@mfe/service-common";

export interface ReportParamBase {
    id: number
    paramBaseCode: string;
    paramBaseName: string;
    orgCode?: string;         
    paramBaseType: string;
    description?: string;
    orgName?: string;
}

export interface ReportParamBaseSearch {
  label?: string;
  pageable?: PageableRequest;
}

export interface Labels {
    key: string;
    value: string;
}

