export interface CtgCfgScoringIndc {
  indicatorCode: string;
  indicatorName?: string;
  weightScore?: number;
  controlType?: string;
  dataType?: string;
  labels?: string[];
  isSelect: boolean;
  sortNumber?: number;
  formatNumber?: string;
}

export type CtgCfgScoringIndcMap = {
  [key: string]: CtgCfgScoringIndc[];
};

export interface CtgCfgScoringIndcAdd {
  ctgCfgScoringIndcDto: CtgCfgScoringIndc;
  ctgCfgScoringIndcResultDTOS: CtgCfgScoringIndcResult[];
}

export interface CtgCfgScoringIndcResult {
  resultName?: string,
  scoreValue?: number,
  scoreValueMax?: number,
  scoreValueMin?: number,
  conditionExpression?: string,
  sortNumber?: number,
}

export interface CtgCfgScoringTypeDTO {
  scoringTypeCode: string,
  scoringTypeName?: string,
  sqlDataCollection?: string,
  templateCollectionCode?: string,
  sqlCalcResult?: string,
  templateResultCode?: string,
}

export interface CtgCfgScoringIndcGroupDTO {
  sortNumber?: number,
  scoringTypeCode?: string,
  scoringIndcGroupCode: string,
  scoringIndcGroupName: string,
  scoringIndcGroupType?: string,
}
