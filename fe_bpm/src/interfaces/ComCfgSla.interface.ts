
import { ComCfgSlaProcessModel } from './ComCfgSlaProcess.interface';
import { ComCfgSlaProcessDtlModel } from './ComCfgSlaProcessDtl.interface';
import { ComCfgSlaTaskModel } from './ComCfgSlaTask.interface';
import { ComCfgSlaTaskDtlModel } from './ComCfgSlaTaskDtl.interface';
import { SearchFilter } from '@epas/core';

export interface ComCfgSla {
  orgCode?: string;
  processTypeCode?: string;

  orgName?: string;
  processTypeName?: string;
  slaType?: string;
  slaTypeFormat?: string;
  slaWarningType?: string;
  slaWarningTypeFormat?: string;
  slaMaxDuration?: number;
  slaMaxDurationFormat?: string;
  unit?: string;
  unitFormat?: string;
  isActive?: number;
  isActiveFormat?: string;
  comCfgSlaProcessDto?: ComCfgSlaProcessModel;
  comCfgSlaProcessDtlDto?: ComCfgSlaProcessDtlModel;
  comCfgSlaTaskDto?: ComCfgSlaTaskModel[];
  comCfgSlaTaskDtlDto?: ComCfgSlaTaskDtlModel[];

  labels?: string[];
  searchDTO?: SearchFilter;
}
