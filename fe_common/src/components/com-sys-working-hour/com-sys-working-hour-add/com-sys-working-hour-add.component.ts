import { SysWorkingHourService } from '@/services/com-sys-working-hour.service';
import { OrganizationService } from '@/services/organization.service';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import {
  ActionTbIpConfig,
  BtnComponent,
  ColumnsTbInput,
  TbIpConfig,
  ToastService,
  InputTableConfigComponent
} from '@epas/core';
import { CommonService } from '@/services/common.service';
import { ComSysWorkingHourModel } from '@/interfaces/com-sys-working-hour.interface';

@Component({
  standalone: true,
  selector: 'com-sys-working-hour-add',
  imports: [ReactiveFormsModule, CommonModule, BtnComponent, InputTableConfigComponent],
  templateUrl: './com-sys-working-hour-add.component.html',
  styleUrl: './com-sys-working-hour-add.component.scss',
})
export class SysWorkingHourAddComponent implements OnInit {
  @ViewChild(InputTableConfigComponent) tableComponent!: InputTableConfigComponent;
  private readonly toastService = inject(ToastService);
  private readonly workingHourService = inject(SysWorkingHourService);
  private readonly dialogRef = inject(MatDialogRef<SysWorkingHourAddComponent>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cfgCommonService = inject(CommonService);
  private readonly orgService = inject(OrganizationService);

  data: ComSysWorkingHourModel[] = [];
  organizations: { orgCode: string; orgName: string }[] = [];
  shiftOptions: { commonCode: string; commonName: string }[] = [];
  workingTypeOptions: { commonCode: string; commonName: string }[] = [];

  title = 'Thêm mới giờ làm việc trong tuần';

  config: TbIpConfig = {
    paginator: true,
    search: false,
    stt: true,
    showHeader: true,
    showTotalRecord: false,
  };

  ngOnInit(): void {
    this.loadInitialData();
  }

  private loadInitialData() {
    this.getAllOrganization();
    this.getCommonByShiftCode();
    this.getCommonInWorkingType();
  }

  private getAllOrganization() {
    this.orgService.getAllOrganization().subscribe({
      next: (res) => {
        this.organizations = [{ orgCode: '%', orgName: 'Tất cả' }, ...res];
        this.patchColumnOptions('orgCode', this.organizations, 'orgCode', 'orgName');
      },
    });
  }

  private getCommonByShiftCode() {
    this.cfgCommonService.getAllByTypeCode('CM084').subscribe({
      next: (res) => {
        this.shiftOptions = res;
        this.patchColumnOptions('shiftCode', res, 'commonCode', 'commonName');
      },
    });
  }

  private getCommonInWorkingType() {
    this.cfgCommonService.getAllByTypeCode('CM085').subscribe({
      next: (res) => {
        this.workingTypeOptions = res;
        this.patchColumnOptions('workingType', res, 'commonCode', 'commonName');
      },
    });
  }

  private patchColumnOptions(key: string, source: any[], valueKey: string, labelKey: string) {
    const col = this.columns.find((c) => c.key === key);
    if (!col) return;
    this.columns = this.columns.map(col =>
      col.key === key
        ? {
          ...col,
          options: source.map(x => ({
            value: x[valueKey],
            label: x[labelKey],
          })),
        }
        : col
    );

  }

  onTableChange(row: any[]) {
    this.data = [...row];
  }

  create(): void {
    const payload = [...this.data];
    this.workingHourService
      .create(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Thêm mới giờ làm việc trong tuần thành công!');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Thêm mới giờ làm việc trong tuần thất bại');
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }


  compareTimes(conditions: [string, '<' | '>' | '<=' | '>=' | '=='][]): ValidatorFn {
    const parseTime = (val: any): number | null => {
      if (!val) return null;

      if (val instanceof Date) {
        return val.getHours() * 60 + val.getMinutes();
      }

      const ampm = typeof val === 'string'
        ? /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(val)
        : null;

      if (ampm) {
        let h = Number(ampm[1]);
        const m = Number(ampm[2]);
        const s = ampm[3].toUpperCase();

        if (s === 'PM' && h < 12) h += 12;
        if (s === 'AM' && h === 12) h = 0;

        return h * 60 + m;
      }

      if (typeof val === 'string') {
        const [h, m] = val.split(':').map(Number);
        if (!Number.isNaN(h) && !Number.isNaN(m)) return h * 60 + m;
      }

      return null;
    };

    return (control: AbstractControl): ValidationErrors | null => {
      const parent = control.parent;
      if (!parent) return null;

      const v1 = control.value;
      if (!v1) return null;

      const t1 = parseTime(v1);
      if (t1 === null) return null;

      const errors: any = {};

      for (const [field, op] of conditions) {
        const other = parent.get(field)?.value;
        if (!other) continue;

        const t2 = parseTime(other);
        if (t2 === null) {
          errors[`custom_${field}_invalid`] = true;
          continue;
        }

        const diff = t1 - t2;

        if (
          (op === '<' && diff >= 0) ||
          (op === '<=' && diff > 0) ||
          (op === '>' && diff <= 0) ||
          (op === '>=' && diff < 0) ||
          (op === '==' && diff !== 0)
        ) {
          errors[`custom_${field}_${op}`] = true;
        }
      }
      return Object.keys(errors).length ? errors : null;
    };
  }

  compareDate(fieldToCompare: string, operator: '<' | '>' | '<=' | '>=' | '=='): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const parent = control.parent;
      if (!parent) return null;

      const d1 = control.value;
      const d2 = parent.get(fieldToCompare)?.value;

      if (!d1) {
        return null;
      }

      if (!d2) {
        return null;
      }

      const t1 = new Date(d1).getTime();
      const t2 = new Date(d2).getTime();

      if (Number.isNaN(t1) || Number.isNaN(t2)) return { custom: true };

      const diff = t1 - t2;

      const invalid =
        (operator === '<' && diff >= 0) ||
        (operator === '<=' && diff > 0) ||
        (operator === '>' && diff <= 0) ||
        (operator === '>=' && diff < 0) ||
        (operator === '==' && diff !== 0);

      return invalid ? { custom: true } : null;
    };
  }

  requiredIfOtherFieldFilled(otherField: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const parent = control.parent;
      if (!parent) return null;

      const currentValue = control.value;
      const otherValue = parent.get(otherField)?.value;

      if (!currentValue && !otherValue) return null;

      if (!currentValue && otherValue) {
        return { required: true };
      }

      return null;
    };
  }

  dateParser = (raw: any) => {
    if (!raw) return raw;

    if (typeof raw === 'string') {
      const match = /^(\d{1,4})-(\d{2})-(\d{2})$/.exec(raw);
      if (!match) return null;

      const year = match[1];
      if (year.length !== 4) return null;

      return raw;
    }

    return raw;
  };

  columns: ColumnsTbInput[] = [
    {
      key: 'orgCode',
      label: 'Chi nhánh',
      type: 'select',
      width: '150px',
      validate: {
        required: true,
        message: { required: 'Mã tổ chức là bắt buộc' },
      },
    },
    {
      key: 'dayOfWeek',
      label: 'Thứ',
      type: 'select',
      width: '150px',
      options: [
        { value: '2', label: 'Thứ 2' },
        { value: '3', label: 'Thứ 3' },
        { value: '4', label: 'Thứ 4' },
        { value: '5', label: 'Thứ 5' },
        { value: '6', label: 'Thứ 6' },
        { value: '7', label: 'Thứ 7' },
        { value: '8', label: 'Chủ nhật' },
      ],
      validate: {
        required: true,
        message: { required: 'Thứ trong tuần là bắt buộc' },
      },
    },
    {
      key: 'shiftCode',
      label: 'Mã ca',
      type: 'select',
      width: '150px',
      validate: {
        required: true,
        message: { required: 'Mã ca là bắt buộc' },
      },
    },
    {
      key: 'isWorkingDay',
      label: 'Có làm việc',
      type: 'select',
      width: '150px',
      defaultValue: '1',
      options: [
        { value: '1', label: 'Có' },
        { value: '0', label: 'Không' },
      ],
      validate: {
        required: true,
        message: { required: 'Ngày làm việc là bắt buộc' },
      },
    },
    {
      key: 'workingType',
      label: 'Khung giờ',
      type: 'select',
      width: '150px',
      validate: {
        required: true,
        message: { required: 'Khung giờ là bắt buộc' },
      },
    },
    {
      key: 'startTime',
      label: 'Bắt đầu',
      type: 'time',
      width: '150px',
      validate: {
        required: true,
        message: {
          required: 'Bắt đầu là bắt buộc',
          custom:
            'Thời gian bắt đầu < Thời gian bắt đầu nghỉ giữa ca < Thời gian kết thúc nghỉ giữa ca < Thời gian kết thúc',
        },
        validators: [
          this.compareTimes([
            ['endTime', '<'],
            ['breakStartTime', '<'],
            ['breakEndTime', '<'],
          ]),
        ],
      },
      enableWhen: { field: 'isWorkingDay', equals: '1' },
      disableWhen: { field: 'isWorkingDay', equals: '0' },
      requiredWhen: { field: 'isWorkingDay', equals: '1' },
    },
    {
      key: 'endTime',
      label: 'Kết thúc',
      type: 'time',
      width: '150px',
      validate: {
        required: true,
        message: {
          required: 'Thời gian kết thúc là bắt buộc',
          custom:
            'Thời gian bắt đầu < Thời gian bắt đầu nghỉ giữa ca < Thời gian kết thúc nghỉ giữa ca < Thời gian kết thúc',
        },
        validators: [
          this.compareTimes([
            ['startTime', '>'],
            ['breakStartTime', '>'],
            ['breakEndTime', '>'],
          ]),
        ],
      },
      enableWhen: { field: 'isWorkingDay', equals: '1' },
      disableWhen: { field: 'isWorkingDay', equals: '0' },
      requiredWhen: { field: 'isWorkingDay', equals: '1' },
    },
    {
      key: 'breakStartTime',
      label: 'Bắt đầu nghỉ giữa ca',
      type: 'time',
      width: '150px',
      validate: {
        message: {
          required: 'Giờ nghỉ giữa ca bắt đầu là bắt buộc',
          custom:
            'Thời gian bắt đầu < Thời gian bắt đầu nghỉ giữa ca < Thời gian kết thúc nghỉ giữa ca < Thời gian kết thúc',
        },
        validators: [
          this.requiredIfOtherFieldFilled('breakEndTime'),
          this.compareTimes([
            ['startTime', '>'],
            ['endTime', '<'],
            ['breakEndTime', '<'],
          ]),
        ],
      },
      enableWhen: { field: 'isWorkingDay', equals: '1' },
      disableWhen: { field: 'isWorkingDay', equals: '0' },
    },
    {
      key: 'breakEndTime',
      label: 'Kết thúc nghỉ giữa ca',
      type: 'time',
      width: '150px',
      validate: {
        message: {
          required: 'Giờ nghỉ giữa ca kết thúc là bắt buộc',
          custom:
            'Thời gian bắt đầu < Thời gian bắt đầu nghỉ giữa ca < Thời gian kết thúc nghỉ giữa ca < Thời gian kết thúc',
        },
        validators: [
          this.requiredIfOtherFieldFilled('breakStartTime'),
          this.compareTimes([
            ['startTime', '>'],
            ['breakStartTime', '>'],
            ['endTime', '<'],
          ]),
        ],
      },
      enableWhen: { field: 'isWorkingDay', equals: '1' },
      disableWhen: { field: 'isWorkingDay', equals: '0' },
    },
    {
      key: 'effectiveDate',
      label: 'Ngày hiệu lực',
      type: 'date',
      width: '150px',
      parser: this.dateParser,
      validate: {
        required: true,
        message: { required: 'Ngày hiệu lực là bắt buộc' },
      },
      enableWhen: { field: 'isWorkingDay', equals: '1' },
      disableWhen: { field: 'isWorkingDay', equals: '0' },
      requiredWhen: { field: 'isWorkingDay', equals: '1' },
    },
    {
      key: 'expiryDate',
      label: 'Ngày hết hiệu lực',
      type: 'date',
      width: '150px',
      parser: this.dateParser,
      validate: {
        required: false,
        message: { custom: 'Ngày hết hiệu lực phải ≥ ngày hiệu lực' },
        validators: [this.compareDate('effectiveDate', '>=')],
      },
      enableWhen: { field: 'isWorkingDay', equals: '1' },
      disableWhen: { field: 'isWorkingDay', equals: '0' },
    },
  ];

  actions: ActionTbIpConfig[] = [
    { type: 'add', icon: 'add_circle', label: 'Thêm dòng', colorIcon: 'green' },
    { type: 'delete', icon: 'delete', label: 'Xóa dòng', colorIcon: 'red' },
  ];
}
