import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  BtnComponent,
  FormFieldComponent,
  MODAL_SIZE,
  SearchFilter,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { WorkingDateService } from '@/services/working-date.service';
import {
  WorkingDate,
  WorkingDateSearchRequest,
  YearInit,
} from '@/interfaces/working-date.interface';
import { WorkingDateDetailsComponent } from './working-date-details/working-date-details.component';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AppCalendarComponent } from '@/components/working-date/working-date-details/app-calendar/app-calendar.component';
import { Organization } from '@/interfaces/organization.interface';
import { OrganizationService } from '@/services/organization.service';
import { MatCheckbox } from '@angular/material/checkbox';
import { WorkingDateRegisterViewComponent } from '@/components/working-date/working-date-register-view/working-date-register-view.component';
import { HolidayService } from '@/services/com-sys-holiday-date.service';
import { HolidayDTO } from '@/interfaces/com-sys-holiday-date.interface';

@Component({
  selector: 'app-working-calendar',
  standalone: true,
  templateUrl: './working-date.component.html',
  styleUrl: './working-date.component.scss',
  imports: [
    CommonModule,
    TitleFlexComponent,
    BtnComponent,
    FormsModule,
    FormFieldComponent,
    AppCalendarComponent,
    ReactiveFormsModule,
    MatCheckbox,
  ],
})
export class WorkingCalendarComponent implements OnInit {
  formGroup!: FormGroup;
  private readonly workingDateService = inject(WorkingDateService);
  private readonly toast = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly organizationService = inject(OrganizationService);
  private readonly dialog = inject(MatDialog);
  private readonly toastService = inject(ToastService);
  private readonly holidayService = inject(HolidayService);
  private readonly fb = inject(FormBuilder);

  title = 'Ngày làm việc';
  subtitle = 'Lịch làm việc';
  isLoading = true;

  monthList = ['all', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  calendarDays: { date: Date; info?: WorkingDate }[] = [];
  organizations: Organization[] = [];
  years: string[] = [];
  calendarData: Record<number, WorkingDate[] | undefined> = {};
  holidayDates: HolidayDTO[] = [];
  showSaturday: boolean = true;
  showSunday: boolean = true;
  hasCalendar: boolean = false;

  ngOnInit(): void {
    const currentYear = new Date().getFullYear();
    this.years = Array.from({ length: 15 }, (_, i) => String(currentYear - 9 + i));

    this.formGroup = this.fb.group({
      orgCode: ['01'],
      selectedMonth: ['all'],
      selectedYear: [currentYear],

      showSaturday: [
        { value: false, disabled: this.hasCalendar },
      ],

      showSunday: [
        { value: false, disabled: this.hasCalendar },
      ],
    });
    this.formGroup.get('selectedYear')?.valueChanges.subscribe((v) => {
      this.selectedYear = v;
    });
    this.formGroup.get('selectedMonth')?.valueChanges.subscribe((v) => {
      this.selectedMonth = v;
    });

    this.loadCalendar();
    this.getOrganizations();
    this.loadHoliday();
  }

  allMonthsEmpty(): boolean {
    return this.months.every(m => (this.calendarData[m]?.length ?? 0) === 0);
  }

  loadHoliday() {
    const filter: SearchFilter = {
      filter: '{}',
      pageable: { page: 0, size: 500 },
    };

    this.holidayService.searchAll(filter).subscribe({
      next: (res) => {
        this.holidayDates = res.data?.content ?? [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.toast.showError('Lỗi tải ngày nghỉ', 'Error');
      },
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  getOrganizations() {
    this.organizationService.getAllOrganization().subscribe({
      next: (data: any) => {
        this.organizations = [...this.organizations, ...data];
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  selectedYear!: number;
  selectedMonth: number | 'all' = 'all';

  get months() {
    return this.selectedMonth === 'all'
      ? Array.from({ length: 12 }, (_, i) => i + 1)
      : [this.selectedMonth];
  }

  loadCalendar() {
    const storedStr = localStorage.getItem('login_info');
    let orgCode: any;
    if (storedStr != null) {
      const stored = JSON.parse(storedStr);
      orgCode = this.formGroup.get('orgCode')?.value
        ? this.formGroup.get('orgCode')?.value
        : stored.resource.resourceCode;
    }
    this.isLoading = true;
    const year = this.formGroup.get('selectedYear')?.value;
    const month = this.formGroup.get('selectedMonth')?.value;
    const filter: WorkingDateSearchRequest = {
      orgCode: orgCode,
      year: year,
      month: month,
    };

    this.workingDateService.searchAll(filter).subscribe({
      next: (res) => {
        const workingDates = res.data;
        if (workingDates && workingDates.length > 0) {
          this.detectWeekendConfigFromBackend(workingDates);
        }
        if (!workingDates || workingDates.length === 0) {
          this.hasCalendar = false;
          this.formGroup.get('showSaturday')?.enable();
          this.formGroup.get('showSunday')?.enable();
        } else {
          this.hasCalendar = true;
          this.formGroup.get('showSaturday')?.disable();
          this.formGroup.get('showSunday')?.disable();
        }
        this.hasCalendar = true;
        this.buildCalendarGrid(workingDates);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toast.showError('Lỗi tải lịch tháng', 'Error');
        this.isLoading = false;
      },
    });
  }

  detectWeekendConfigFromBackend(workingDates: WorkingDate[]) {
    let hasSaturdayOff = false;
    let hasSundayOff = false;

    for (const d of workingDates) {
      const day = new Date(d.workDate).getDay();

      if (day === 6 && d.baseIsWorkingDay === 0) {
        hasSaturdayOff = true;
      }

      if (day === 0 && d.baseIsWorkingDay === 0) {
        hasSundayOff = true;
      }
    }

    this.formGroup.patchValue({
      showSaturday: hasSaturdayOff,
      showSunday: hasSundayOff,
    });
  }

  buildCalendarGrid(workingDates: WorkingDate[]) {
    const year = +this.selectedYear;
    const month = +this.selectedMonth - 1;
    const lastDay = new Date(year, month + 1, 0);
    const days: { date: Date; info?: WorkingDate }[] = [];

    for (let d = 1; d <= lastDay.getDate(); d++) {
      const date = new Date(year, month, d);
      const match = workingDates.find(
        (w) => new Date(w.workDate).toDateString() === date.toDateString(),
      );
      days.push({ date, info: match });
    }

    this.calendarData = workingDates.reduce(
      (acc, w) => {
        const month = new Date(w.workDate).getMonth() + 1;
        if (!acc[month]) acc[month] = [];
        acc[month].push(w);
        return acc;
      },
      {} as Record<number, WorkingDate[]>,
    );

    this.calendarDays = days;
  }

  onAdd() {
    const orgCode = this.formGroup.get('orgCode')?.value;
    const sat = this.formGroup.get('showSaturday')?.value;
    const sun = this.formGroup.get('showSunday')?.value;
    const year = this.formGroup.get('selectedYear')?.value;
    const month = this.formGroup.get('selectedMonth')?.value;

    if (!orgCode || !year) {
      this.toast.showError('Vui lòng chọn chi nhánh và năm');
      return;
    }

    this.isLoading = true;
    const filter: WorkingDateSearchRequest = {
      orgCode: orgCode,
      year: year,
      month: month,
    };

    this.workingDateService.searchAll(filter).subscribe({
      next: (res) => {
        const existed = res.data;

        if (existed.length > 0) {
          this.toast.showWarning(
            `Lịch làm việc năm ${year} đã tồn tại, không thể khởi tạo lịch mới.`,
          );
          return;
        }

        const confirmResult = globalThis.confirm(
          `Bạn có chắc chắn muốn khởi tạo lịch làm việc năm ${year} cho chi nhánh ${orgCode}?`,
        );
        if (!confirmResult) return;

        const payload: YearInit = { orgCode, year, sat, sun };
        this.isLoading = true;

        this.workingDateService.initWorkingYear(payload).subscribe({
          next: () => {
            this.toast.showSuccess('Khởi tạo lịch năm thành công!');
            this.isLoading = false;
            this.loadCalendar();
          },
          error: () => {
            this.toast.showError('Khởi tạo thất bại');
            this.isLoading = false;
          },
        });
      },
      error: () => {
        this.toast.showError('Lỗi kiểm tra lịch năm', 'Error');
      },
    });
  }

  clientView(data?: WorkingDate) {
    if (!data) return;
    console.log('data', data);

    const org = this.organizations.find(o => o.orgCode === data.orgCode);
    const orgName = org ? org.orgName : '';

    if (data.isWorkingDay === 1 && !data.workingRegisterType) {
      this.dialog.open(WorkingDateDetailsComponent, {
        data: { data, orgName },
        ...MODAL_SIZE.LARGE,
      });
      return;
    }

    if ((data.isWorkingDay === 0 && !data.workingRegisterType) // ngày nghỉ
      || (data.isWorkingDay === 1 && data.workingRegisterType) // ngày đã đăng ký làm bù
    )
    {
      this.openRegisterViewModal(data, orgName);
    }
  }

  openRegisterViewModal(data: WorkingDate, orgName?: string): void {
    const dialogRef = this.dialog.open(WorkingDateRegisterViewComponent, {
      data: { data, orgName },
      ...MODAL_SIZE.LARGE
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) {
        this.loadCalendar();
        this.cdr.detectChanges();
      }
    });
  }
}
