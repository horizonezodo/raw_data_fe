import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { BtnComponent, FormFieldComponent } from '@epas/core';
import { WorkingDate, WorkingDateDetails } from '@/interfaces/working-date.interface';
import { SysWorkingHourService } from '@/services/com-sys-working-hour.service';
import {
  ComSysWorkingHourModel,
  WorkingHourSearch,
} from '@/interfaces/com-sys-working-hour.interface';

@Component({
  selector: 'app-working-date-view',
  standalone: true,
  templateUrl: './working-date-details.component.html',
  styleUrl: './working-date-details.component.scss',
  imports: [CommonModule, ReactiveFormsModule, FormFieldComponent, BtnComponent],
})
export class WorkingDateDetailsComponent implements OnInit {
  formGroup!: FormGroup;
  title = 'Thông tin ngày làm việc';
  isView = true;
  workingHours: ComSysWorkingHourModel[] = [];
  workingDates: WorkingDateDetails[] = [];

  private readonly dialogRef = inject(MatDialogRef<WorkingDateDetailsComponent>);
  public data = inject(MAT_DIALOG_DATA) as { data: WorkingDate; orgName?: string };
  private readonly sysWorkingHourService = inject(SysWorkingHourService);
  private readonly fb = inject(FormBuilder);

  ngOnInit(): void {
    const d = this.data.data;

    this.formGroup = this.fb.group({
      orgCode: [{ value: this.data.orgName, disabled: true }],

      workDate: [{
        value: this.formatDateDDMMYYYY(d.workDate),
        disabled: true,
      }],

      dayOfWeek: [{
        value: this.resolveDayOfWeek(d.workDate),
        disabled: true,
      }],

      status: [{
        value: d.isWorkingDay === 1 ? 'Ngày làm việc' : 'Nghỉ',
        disabled: true,
      }],

      holidayType: [{
        value: d.holidayType ?? 'NULL',
        disabled: true,
      }],

      startTime: [{ value: d.startTime, disabled: true }],
      endTime: [{ value: d.endTime, disabled: true }],
    });

    const search: WorkingHourSearch = {
      keyword: '',
      page: 0,
      size: 50,
      sortBy: 'dayOfWeek',
      sortDirection: 'asc',
    };

    this.sysWorkingHourService.getAll(search).subscribe({
      next: (res) => {
        this.workingHours = res.data?.content ?? [];
        this.workingDates = this.summarizeWorkingHours(this.workingHours);

        const day = new Date(d.workDate).getDay();
        const wd = this.workingDates.find((x) => x.dayOfWeek === day + 1);

        if (wd) {
          this.formGroup.patchValue({
            startTime: wd.earliestStart,
            endTime: wd.latestEnd,
          });
        }
      },
      error: (err) => {
        console.error('Lỗi tải dữ liệu giờ làm việc', err);
      },
    });
  }

  private toMinutes(time: string): number {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  }

  private summarizeWorkingHours(items: any[]) {
    const grouped: { [key: number]: any[] } = {};

    for (const item of items) {
      if (!grouped[item.dayOfWeek]) {
        grouped[item.dayOfWeek] = [];
      }
      grouped[item.dayOfWeek].push(item);
    }

    return Object.keys(grouped)
      .map(day => {
        const list = grouped[Number(day)];

        const workingShifts = list.filter(
          x => x.isWorkingDay === 1 && x.startTime && x.endTime
        );

        if (!workingShifts.length) {
          return {
            dayOfWeek: Number(day),
            earliestStart: null,
            latestEnd: null,
          };
        }

        const earliestStart = workingShifts.reduce(
          (min, cur) =>
            !min || this.toMinutes(cur.startTime) < this.toMinutes(min)
              ? cur.startTime
              : min,
          null as string | null
        );

        const latestEnd = workingShifts.reduce(
          (max, cur) =>
            !max || this.toMinutes(cur.endTime) > this.toMinutes(max)
              ? cur.endTime
              : max,
          null as string | null
        );

        return {
          dayOfWeek: Number(day),
          earliestStart,
          latestEnd,
        };
      })
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek);
  }

  resolveDayOfWeek(dateStr: string): string {
    return this.formatDayOfWeekShort(new Date(dateStr));
  }

  formatDayOfWeekShort(date: Date): string {
    const day = date.getDay();
    return day === 0 ? 'Chủ nhật' : `Thứ ${day + 1}`;
  }

  closeModal(): void {
    this.dialogRef.close();
  }

  private formatDateDDMMYYYY(dateStr: string): string {
    const date = new Date(dateStr);
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
}
