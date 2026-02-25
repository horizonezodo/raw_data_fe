import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { NgClass } from '@angular/common';
import { WorkingDate } from '@/interfaces/working-date.interface';
import { HolidayDTO } from '@/interfaces/com-sys-holiday-date.interface';

@Component({
  selector: 'app-calendar-vn',
  templateUrl: './app-calendar.component.html',
  imports: [NgClass],
  styleUrls: ['./app-calendar.component.scss'],
})
export class AppCalendarComponent implements OnChanges {
  @Input() year!: number;
  @Input() month!: number;
  @Input() workingDates: WorkingDate[] = [];
  @Input() holidayDates: HolidayDTO[] = [];
  @Input() showSaturday: boolean = true;
  @Input() showSunday: boolean = true;

  @Output() dayClicked = new EventEmitter<WorkingDate>();

  weeks: any[] = [];
  weekdays: string[] = [];
  monthName = '';

  ngOnChanges(): void {
    if (this.year && this.month) {
      this.generateWeekdays();
      this.generateCalendar(this.year, this.month);
    }
  }

  onDayDoubleClick(day: any) {
    if (!day) return;

    const matched = (this.workingDates || []).find((w) => {
      if (!w?.workDate) return false;
      return w.workDate.split('T')[0] === day.iso;
    });

    if (matched) {
      this.dayClicked.emit(matched);
    }
  }

  generateWeekdays() {
    const formatter = new Intl.DateTimeFormat('vi-VN', { weekday: 'short' });
    let monday = new Date();
    while (monday.getDay() !== 1) monday.setDate(monday.getDate() - 1);

    this.weekdays = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return formatter.format(d);
    });
  }

  generateCalendar(year: number, month: number) {
    if (!year || !month) return;

    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);
    const rawMonthName = firstDay.toLocaleString('vi-VN', { month: 'long', year: 'numeric' });
    this.monthName = rawMonthName.charAt(0).toUpperCase() + rawMonthName.slice(1);

    const weeks: any[] = [];
    let currentWeek: any[] = [];
    const firstWeekDay = firstDay.getDay(); // Sunday=0
    const startOffset = firstWeekDay === 0 ? 6 : firstWeekDay - 1;

    for (let i = 0; i < startOffset; i++) currentWeek.push(null);

    const wDates = this.workingDates || [];
    const hDates = this.holidayDates || [];

    for (let d = 1; d <= lastDay.getDate(); d++) {
      const isoDate = `${year}-${month.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;

      const holiday = hDates.find((h) => {
        if (!h) return false;
        if (!h.holidayDate) return false;
        const hd = String((h as any).holidayDate);
        return hd.split('T')[0] === isoDate;
      });

      const working = wDates.find((w) => {
        if (!w?.workDate) return false;
        return w.workDate.split('T')[0] === isoDate;
      });

      currentWeek.push({
        date: d,
        iso: isoDate,
        holidayType: working?.holidayType || holiday?.holidayType || null,
        holidayName: working?.holidayName || holiday?.holidayName || null,
        workingRegisterType: working?.workingRegisterType || null,
        rawWorking: working || null,
        rawHoliday: holiday || null,
      });

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      weeks.push(currentWeek);
    }

    this.weeks = weeks;
  }

  getVisibleWeekdays(): string[] {
    return this.weekdays;
  }

  getVisibleWeekRow(week: any[]): any[] {
    return week;
  }

  isWeekendHoliday(day: any) {
    if (!day) return false;

    return day.holidayType === 'CUOI_TUAN';
  }

  isPublicHoliday(day: any) {
    if (!day) return false;

    if (day.holidayType === 'CUOI_TUAN') return false;

    return !!day.holidayType;
  }

  isWorkingOverride(day: any) {
    return !!day?.workingRegisterType;
  }
}
