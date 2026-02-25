export interface Holiday {
  id: string;
  orgCode?: string;
  holidayDate: Date;
  holidayType: string;
  holidayName: string;
  isRepeatAnnual: number;
  isActive: number;
  description?: string;
  recordStatus?: string;
}

export interface HolidaySearch {
  keyword?: string,
  orgCode?: string,
  year?: string,
  holidayType?: string,
}
