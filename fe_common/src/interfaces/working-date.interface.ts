export interface WorkingDate {
  id?: number;
  orgCode: string;
  workDate: string; // ISO date string
  workingRegisterType: string | null;
  baseIsWorkingDay: number;
  isWorkingDay: number;
  startTime: string | null;
  endTime: string | null;
  holidayType: string;
  holidayName: string;
  isGenerated: number;
  reason?: string;
}

export interface YearInit {
  orgCode: string;
  year: number;
  sat: boolean;
  sun: boolean;
}

export interface WorkingDateSearchRequest {
  orgCode?: string;
  year?: number;
  month?: string;
  page?: number;
  size?: number;
}

export interface WorkingDateDetails {
  dayOfWeek: number;
  earliestStart: string | null;
  latestEnd: string | null;
}
