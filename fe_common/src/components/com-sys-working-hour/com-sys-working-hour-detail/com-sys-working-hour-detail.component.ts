import { ComSysWorkingHourModel } from '@/interfaces/com-sys-working-hour.interface';
import { SysWorkingHourService } from '@/services/com-sys-working-hour.service';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, BtnComponent, DataDialog, FormFieldComponent, ToastService } from '@epas/core';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';
import { OrganizationService } from '@/services/organization.service';

const TIME_COMPARE_ERROR = 'timeCompare';
const DATE_COMPARE_ERROR = 'dateCompare';

type CompareOp = '<' | '>' | '<=' | '>=' | '==';

type TimeCompareMeta = {
  other: string;
  op: CompareOp;
};

type DateCompareMeta = {
  other: string;
  op: CompareOp;
};

@Component({
  standalone: true,
  selector: 'app-com-sys-working-hour-detail',
  imports: [ReactiveFormsModule, CommonModule, BtnComponent, FormFieldComponent],
  templateUrl: './com-sys-working-hour-detail.component.html',
  styleUrl: './com-sys-working-hour-detail.component.scss',
})
export class ComSysWorkingHourDetailComponent implements OnInit {
  private readonly toastService = inject(ToastService);
  private readonly workingHourService = inject(SysWorkingHourService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<ComSysWorkingHourDetailComponent>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly rowData = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly cfgCommonService = inject(CommonService);
  private readonly orgService = inject(OrganizationService);

  private submitted = false;

  data: ComSysWorkingHourModel = this.rowData.data;
  action: Action = this.rowData.action;
  id!: number;
  formGroup!: FormGroup;

  organizations: { orgCode: string; orgName: string }[] = [];
  workingTypes: Common[] = [];
  shiftCodes: Common[] = [];

  arrWorkingDay: any[] = [
    { value: '1', label: 'Có' },
    { value: '0', label: 'Không' },
  ];

  dayOfWeeks: any[] = [
    { value: '2', label: 'Thứ 2' },
    { value: '3', label: 'Thứ 3' },
    { value: '4', label: 'Thứ 4' },
    { value: '5', label: 'Thứ 5' },
    { value: '6', label: 'Thứ 6' },
    { value: '7', label: 'Thứ 7' },
    { value: '8', label: 'Chủ nhật' },
  ];

  get isEdit(): boolean {
    return this.action === Action.EDIT;
  }
  get isView(): boolean {
    return this.action === Action.VIEW;
  }

  get title(): string {
    return this.isEdit ? 'Sửa giờ làm việc trong tuần' : 'Xem giờ làm việc trong tuần';
  }

  ngOnInit(): void {
    this.initForm();
    this.loadCombos();
    if (this.data?.id) this.id = this.data.id;

    if ((this.isEdit || this.isView) && this.data?.id) {
      this.getDetails(this.data.id);
    }
  }

  private initForm(): void {
    this.formGroup = this.fb.group({
      orgCode: ['', [Validators.required]],
      dayOfWeek: ['', [Validators.required]],
      shiftCode: ['', [Validators.required]],
      workingType: ['', [Validators.required]],

      startTime: ['', [Validators.required, ...this.timeRulesFor('startTime')]],
      endTime: ['', [Validators.required, ...this.timeRulesFor('endTime')]],
      breakStartTime: ['', [...this.timeRulesFor('breakStartTime')]],
      breakEndTime: ['', [...this.timeRulesFor('breakEndTime')]],

      effectiveDate: ['', [Validators.required]],
      expiryDate: ['', [this.compareDateWith('effectiveDate', '>=')]],

      isWorkingDay: ['', [Validators.required]],
      description: [''],
    });

    this.setupMode();
    this.setupWorkingDayReactive();
    this.setupBreakTimeRequiredRule();
    this.setupPairRevalidate();
  }

  private setupMode(): void {
    if (this.isEdit) {
      this.formGroup.get('orgCode')?.disable();
      this.formGroup.get('dayOfWeek')?.disable();
      this.formGroup.get('shiftCode')?.disable();
    }
  }

  private loadCombos(): void {
    this.getAllOrganization();
    this.getCommonInWorkingType();
    this.getCommonInShiftCode();
  }

  private setupPairRevalidate(): void {
    for (const key of ['breakStartTime', 'breakEndTime']) {
      this.formGroup
        .get(key)
        ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.formGroup.updateValueAndValidity({ emitEvent: false }));
    }
  }

  private setupWorkingDayReactive(): void {
    const control = this.formGroup.get('isWorkingDay');
    if (!control) return;

    control.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.applyIsWorkingDayRule(value));
  }

  private getDetails(id: number): void {
    this.workingHourService
      .getDetail(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.formGroup.patchValue(res?.data);
          this.applyIsWorkingDayRule(res?.data?.isWorkingDay);
          if (this.isView) this.formGroup.disable({ emitEvent: false });
        },
      });
  }

  getAllOrganization(): void {
    this.orgService
      .getAllOrganization()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          this.organizations = [{ orgCode: '%', orgName: 'Tất cả' }, ...res];
        },
      });
  }

  getCommonInWorkingType(): void {
    this.cfgCommonService
      .getAllByTypeCode('CM085')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (res: any) => (this.workingTypes = res) });
  }

  getCommonInShiftCode(): void {
    this.cfgCommonService
      .getAllByTypeCode('CM084')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (res: any) => (this.shiftCodes = res) });
  }

  update(): void {
    this.submitted = true;
    this.formGroup.updateValueAndValidity({ emitEvent: false });

    if (this.formGroup.invalid) {
      this.toastService.showWarning('Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!');
      this.formGroup.markAllAsTouched();
      return;
    }

    const formData = this.formGroup.getRawValue();
    this.workingHourService
      .update(this.id, formData)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật thông tin quy tắc phản hồi thành công!');
          this.close(true);
        },
        error: (err: any) => {
          this.toastService.showError(
            err?.error?.message ?? 'Đã xảy ra lỗi!',
            'Cập nhật thông tin quy tắc phản hồi thất bại',
          );
        },
      });
  }

  private enableWorkingFieldsForSubmit(): void {
    const fields = [
      'startTime',
      'endTime',
      'breakStartTime',
      'breakEndTime',
      'effectiveDate',
      'expiryDate',
    ];

    for (const field of fields) {
      const c = this.formGroup.get(field);
      if (c?.disabled) {
        c.enable({ emitEvent: false });
        c.setValue(null, { emitEvent: false });
      }
    }
  }

  close(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getControl(name: string): FormControl {
    return this.formGroup.get(name) as FormControl;
  }

  private applyIsWorkingDayRule(value: any): void {
    const val = Number(value);
    if (val === 0) {
      this.disableWorkingFields(true);
    } else {
      this.disableWorkingFields(false);
    }
  }

  private disableWorkingFields(disabled: boolean): void {
    const fields = [
      'startTime',
      'endTime',
      'breakStartTime',
      'breakEndTime',
      'effectiveDate',
      'expiryDate',
    ];

    for (const field of fields) {
      const c = this.formGroup.get(field);
      if (!c) continue;

      if (disabled) {
        c.reset({ value: null, disabled: true }, { emitEvent: false });
      } else {
        c.enable({ emitEvent: false });
      }
    }
  }

  isDisabled(name: string): boolean {
    const c = this.formGroup.get(name);
    return !!(c?.disabled && !c.value);
  }

  private parseTimeToMinutes(val: any): number | null {
    if (!val) return null;

    if (val instanceof Date) {
      return val.getHours() * 60 + val.getMinutes();
    }

    if (typeof val === 'string') {
      const ampm = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(val);
      if (ampm) {
        let h = +ampm[1];
        const m = +ampm[2];
        const s = ampm[3].toUpperCase();
        if (s === 'PM' && h < 12) h += 12;
        if (s === 'AM' && h === 12) h = 0;
        return h * 60 + m;
      }

      const [h, m] = val.split(':').map(Number);
      if (!Number.isNaN(h) && !Number.isNaN(m)) return h * 60 + m;
    }

    return null;
  }

  private readonly timeRuleMatrix: Record<string, TimeCompareMeta[]> = {
    startTime: [
      { other: 'endTime', op: '<' },
      { other: 'breakStartTime', op: '<' },
      { other: 'breakEndTime', op: '<' },
    ],
    endTime: [
      { other: 'startTime', op: '>' },
      { other: 'breakStartTime', op: '>' },
      { other: 'breakEndTime', op: '>' },
    ],
    breakStartTime: [
      { other: 'startTime', op: '>' },
      { other: 'endTime', op: '<' },
      { other: 'breakEndTime', op: '<' },
    ],
    breakEndTime: [
      { other: 'startTime', op: '>' },
      { other: 'breakStartTime', op: '>' },
      { other: 'endTime', op: '<' },
    ],
  };

  private timeRulesFor(field: keyof ComSysWorkingHourModel): ValidatorFn[] {
    const rules = this.timeRuleMatrix[field] ?? [];
    return rules.map((r) => this.compareTimeWith(r.other, r.op));
  }

  private compareTimeWith(otherField: string, op: CompareOp): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const parent = control.parent;
      if (!parent) return null;

      const v1 = control.value;
      const v2 = parent.get(otherField)?.value;
      if (!v1 || !v2) return null;

      const t1 = this.parseTimeToMinutes(v1);
      const t2 = this.parseTimeToMinutes(v2);
      if (t1 === null || t2 === null) return null;

      const ok =
        (op === '<' && t1 < t2) ||
        (op === '<=' && t1 <= t2) ||
        (op === '>' && t1 > t2) ||
        (op === '>=' && t1 >= t2) ||
        (op === '==' && t1 === t2);

      return ok ? null : { [TIME_COMPARE_ERROR]: { other: otherField, op } as TimeCompareMeta };
    };
  }

  private setupBreakTimeRequiredRule(): void {
    const startCtrl = this.formGroup.get('breakStartTime');
    const endCtrl = this.formGroup.get('breakEndTime');

    if (!startCtrl || !endCtrl) return;

    const apply = () => {
      const start = startCtrl.value;
      const end = endCtrl.value;

      startCtrl.removeValidators(Validators.required);
      endCtrl.removeValidators(Validators.required);

      if (start && !end) {
        endCtrl.addValidators(Validators.required);
      } else if (!start && end) {
        startCtrl.addValidators(Validators.required);
      }

      startCtrl.updateValueAndValidity({ emitEvent: false });
      endCtrl.updateValueAndValidity({ emitEvent: false });
    };

    startCtrl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(apply);

    endCtrl.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(apply);
  }

  private compareDateWith(otherField: string, op: CompareOp): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const parent = control.parent;
      if (!parent) return null;

      const d1 = control.value;
      const d2 = parent.get(otherField)?.value;
      if (!d1 || !d2) return null;

      const t1 = new Date(d1).getTime();
      const t2 = new Date(d2).getTime();
      if (Number.isNaN(t1) || Number.isNaN(t2))
        return { [DATE_COMPARE_ERROR]: { other: otherField, op } as DateCompareMeta };

      const diff = t1 - t2;

      const ok =
        (op === '<' && diff < 0) ||
        (op === '<=' && diff <= 0) ||
        (op === '>' && diff > 0) ||
        (op === '>=' && diff >= 0) ||
        (op === '==' && diff === 0);

      return ok ? null : { [DATE_COMPARE_ERROR]: { other: otherField, op } as DateCompareMeta };
    };
  }

  getErrorMessage(controlName: string): Record<string, string> {
    const ctrl = this.formGroup?.get(controlName);

    if (!ctrl?.errors) return {};

    if (ctrl.errors['required']) {
      return { required: 'Vui lòng nhập trường bắt buộc' };
    }

    if (ctrl.errors[TIME_COMPARE_ERROR]) {
      const meta = ctrl.errors[TIME_COMPARE_ERROR] as TimeCompareMeta;
      return {
        [TIME_COMPARE_ERROR]: this.buildTimeCompareMessage(controlName, meta.other, meta.op),
      };
    }

    if (ctrl.errors[DATE_COMPARE_ERROR]) {
      const meta = ctrl.errors[DATE_COMPARE_ERROR] as DateCompareMeta;
      return {
        [DATE_COMPARE_ERROR]: this.buildDateCompareMessage(controlName, meta.other, meta.op),
      };
    }

    return {};
  }

  private buildTimeCompareMessage(self: string, other: string, op: CompareOp): string {
    const labelMap: Record<string, string> = {
      startTime: 'Thời gian bắt đầu',
      breakStartTime: 'Thời gian bắt đầu nghỉ giữa ca',
      breakEndTime: 'Thời gian kết thúc nghỉ giữa ca',
      endTime: 'Thời gian kết thúc',
    };

    const a = labelMap[self] ?? self;
    const b = labelMap[other] ?? other;

    const opText: Record<CompareOp, string> = {
      '<': 'nhỏ hơn',
      '<=': 'nhỏ hơn hoặc bằng',
      '>': 'lớn hơn',
      '>=': 'lớn hơn hoặc bằng',
      '==': 'bằng',
    };
    return `${a} phải ${opText[op]} ${b}`;
  }

  private buildDateCompareMessage(self: string, other: string, op: CompareOp): string {
    const labelMap: Record<string, string> = {
      effectiveDate: 'Ngày hiệu lực',
      expiryDate: 'Ngày hết hiệu lực',
    };

    const a = labelMap[self] ?? self;
    const b = labelMap[other] ?? other;

    const opText: Record<CompareOp, string> = {
      '<': 'nhỏ hơn',
      '<=': 'nhỏ hơn hoặc bằng',
      '>': 'lớn hơn',
      '>=': 'lớn hơn hoặc bằng',
      '==': 'bằng',
    };
    return `${a} phải ${opText[op]} ${b}`;
  }
}
