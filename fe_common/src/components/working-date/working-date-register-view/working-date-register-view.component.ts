import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BtnComponent, FormFieldComponent, ToastService } from '@epas/core';
import { WorkingDate } from '@/interfaces/working-date.interface';
import { WorkingDateService } from '@/services/working-date.service';
import { CtgComCommonService } from '@/services/ctg-com-common.service';
import { SETTING_CODE } from '@/constants/setting.constant';

@Component({
  selector: 'app-working-date-register-view',
  templateUrl: './working-date-register-view.component.html',
  styleUrls: ['./working-date-register-view.component.scss'],
  imports: [FormFieldComponent, ReactiveFormsModule, BtnComponent],
})
export class WorkingDateRegisterViewComponent implements OnInit {
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<WorkingDateRegisterViewComponent>);
  public data = inject(MAT_DIALOG_DATA) as { data: WorkingDate; orgName?: string };
  private readonly service = inject(WorkingDateService);
  private readonly fb = inject(FormBuilder);
  private readonly commonService = inject(CtgComCommonService);
  registerTypes: { commonCode: string; commonName: string }[] = [];

  formGroup!: FormGroup;

  showRegisterBtn = false;
  showCancelBtn = false;

  ngOnInit(): void {
    const d = this.data.data;

    if (d.isWorkingDay === 0 && !d.workingRegisterType) {
      this.showRegisterBtn = true;
      this.showCancelBtn = false;
    }

    if (d.isWorkingDay === 1 && d.workingRegisterType) {
      this.showRegisterBtn = false;
      this.showCancelBtn = true;
    }
    this.commonService
      .getCommonByTypeCode(SETTING_CODE.COMMON_TYPE_CODE.LAM_BU)
      .subscribe((res) => {
        if (res?.data) {
          this.registerTypes = res.data;
        }
      });

    this.formGroup = this.fb.group(
      {
        orgCode: [{ value: this.data.orgName, disabled: true }],
        workDate: [{ value: this.formatDateDDMMYYYY(d.workDate), disabled: true }],
        dayOfWeek: [{ value: this.resolveDayOfWeek(d.workDate), disabled: true }],
        status: [{ value: 'Ngày nghỉ', disabled: true }],
        holidayType: [{ value: d.holidayType ?? 'NCT', disabled: true }],
        startTime: [{ value: d.startTime, disabled: true }],
        endTime: [{ value: d.endTime, disabled: true }],
        registerType: [
          { value: d.workingRegisterType ?? '', disabled: this.showCancelBtn },
          [Validators.required],
        ],
        registerStartTime: [
          { value: d.startTime, disabled: this.showCancelBtn },
          [Validators.required],
        ],
        registerEndTime: [
          { value: d.endTime, disabled: this.showCancelBtn },
          [Validators.required],
        ],
        reason: [
          { value: this.showRegisterBtn ? '' : (d.reason ?? ''), disabled: this.showCancelBtn },
        ],
      },
      {
        validators: this.workingTimeRequired,
      },
    );
  }

  workingTimeRequired(group: AbstractControl): ValidationErrors | null {
    const start = group.get('registerStartTime')?.value;
    const end = group.get('registerEndTime')?.value;

    if (!start || !end) {
      return { required: true };
    }

    return null;
  }

  private formatDateDDMMYYYY(dateStr: string): string {
    const date = new Date(dateStr);
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  submitRegister(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      this.toastService.showError('Thông tin đăng ký không hợp lệ');
      return;
    }

    const now = new Date();
    const selectedDate = new Date(this.data.data.workDate);

    if (selectedDate <= now) {
      this.toastService.showWarning('Chỉ được đăng ký cho ngày lớn hơn ngày hiện tại');
      return;
    }

    const payload: WorkingDate = {
      holidayName: '',
      holidayType: '',
      orgCode: this.data.data.orgCode,
      workDate: this.data.data.workDate,
      workingRegisterType: this.formGroup.get('registerType')?.value,
      isWorkingDay: 1,
      baseIsWorkingDay: this.data.data.baseIsWorkingDay,
      isGenerated: 0,
      startTime: this.formGroup.get('registerStartTime')?.value,
      endTime: this.formGroup.get('registerEndTime')?.value,
      reason: this.formGroup.get('reason')?.value,
    };

    if (!this.validRequest(payload)) {
      this.toastService.showError('Thông tin đăng ký không hợp lệ');
      return;
    }
    const workDateStr = new Date(this.data.data.workDate).toLocaleDateString('vi-VN');

    const confirmResult = globalThis.confirm(
      `Bạn có chắc chắn muốn đăng ký làm việc vào ${workDateStr} không?`,
    );
    if (!confirmResult) return;

    this.service.registerWorkingDate(payload).subscribe({
      next: () => {
        this.toastService.showSuccess('Đăng ký lịch làm việc thành công');
        this.dialogRef.close(true);
      },
      error: () => {
        this.toastService.showError('Lỗi khi lưu lịch làm việc');
      },
    });
  }

  closeModal(): void {
    this.dialogRef.close();
  }

  validRequest(payload: WorkingDate): boolean {
    if (!payload.startTime || !payload.endTime || !payload.workingRegisterType) {
      return false;
    }

    return this.isStartBeforeEnd(payload.startTime, payload.endTime);
  }

  private isStartBeforeEnd(start: string, end: string): boolean {
    const [sh, sm] = start.split(':').map(Number);
    const [eh, em] = end.split(':').map(Number);

    return sh * 60 + sm < eh * 60 + em;
  }

  submitRemove(): void {
    const workDateStr = new Date(this.data.data.workDate).toLocaleDateString('vi-VN');

    const confirmResult = globalThis.confirm(
      `Bạn có chắc chắn muốn hủy đăng ký làm việc vào ${workDateStr} không?`,
    );
    if (!confirmResult) return;

    const payload: Partial<WorkingDate> = {
      orgCode: this.data.data.orgCode,
      workDate: this.data.data.workDate,
      workingRegisterType: 'null',
      isWorkingDay: 0,
      baseIsWorkingDay: this.data.data.baseIsWorkingDay,
      isGenerated: 0,
      startTime: null,
      endTime: null,
      holidayType: this.data.data.holidayType,
      holidayName: this.data.data.holidayName,
    };

    this.service.abortWorkingDate(payload).subscribe({
      next: () => {
        this.toastService.showSuccess('Hủy đăng ký thành công');
        this.showCancelBtn = false;
        this.disableRegisterFields();
        this.dialogRef.close(true);
      },
      error: () => {
        this.toastService.showError('Lỗi khi hủy đăng ký');
      },
    });
  }

  disableRegisterFields(): void {
    this.formGroup.get('registerType')?.disable();
    this.formGroup.get('registerStartTime')?.disable();
    this.formGroup.get('registerEndTime')?.disable();
    this.formGroup.get('reason')?.disable();
  }

  resolveDayOfWeek(dateStr: string): string {
    return this.formatDayOfWeekShort(new Date(dateStr));
  }

  formatDayOfWeekShort(date: Date): string {
    const day = date.getDay();
    return day === 0 ? 'Chủ nhật' : `Thứ ${day + 1}`;
  }
}
