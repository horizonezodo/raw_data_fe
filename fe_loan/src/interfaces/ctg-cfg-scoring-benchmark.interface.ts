export interface CtgCfgScoringBenchmarkDTO {
  sortNumber?: number,
  benchmarkCode: string,
  benchmarkName: string,
  scoringIndcGroupType?: string,
  scoringTypeCode?: string,
  benchmarkValue?: string,
  benchmarkDesc?: string,
  scoreValueMin?: number,
  scoreValueMax?: number,
  conditionExpression: string,
  desc: string,
  labels?: string[],
}

export interface ListCtgCfgScoringBenchmark {
  benchMarkCode: string,
  benchMarkName?: string,
  scoringIndcGroupType?: string,
  benchMarkValue?: string,
  scoreValueMin?: number,
  scoreValueMax?: number,
  desc?: string,
  scoreValueMaxValue?: string;
  scoreValueMinValue?: string;
}
