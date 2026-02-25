export interface ComSysWorkingHourModel {
  id: number;
  orgCode: string;
  dayOfWeek: number;
  shiftCode: string;
  workingType: string;
  startTime: string;
  endTime: string;
  breakStartTime: string;
  breakEndTime: string;
  effectiveDate: string;
  expiryDate?: string | null;
  isWorkingDay: number;
  description?: string | null;
}

export interface ComSysWorkingHourRequest extends ComSysWorkingHourModel {
  shiftCode: string;
  workingType: string;
}

export class WorkingHourSearch {
  keyword?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}
