import { CommonModule } from '@angular/common';
import { Component, EventEmitter, HostBinding, Input, OnInit, Output, ViewChild } from '@angular/core';
import { AbstractControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ActionTbIpConfig, ColumnsTbIpConfig, InputTableComponent, TbIpConfig } from '@epas/core';

import { IbmCfgDepIntRateDTO, IbmCfgDepIntRateDtlDtTO } from '@/interfaces/ibm-cfg-dep-int-rate';

@Component({
  selector: 'app-cfg-def-int-rate-history-table',
  standalone: true,
  imports: [CommonModule, InputTableComponent, MatIconModule],
  templateUrl: './cfg-def-int-rate-history-table.component.html',
  styleUrls: ['./cfg-def-int-rate-history-table.component.scss'],
})
export class CfgDefIntRateHistoryTableComponent implements OnInit {
  @HostBinding('class.delete-disabled') get deleteDisabled(): boolean {
    return this.isDeleteDisabled;
  }
  @Input() data?: IbmCfgDepIntRateDTO;
  @Input() action: string = 'view';
  @Output() dataChange = new EventEmitter<IbmCfgDepIntRateDtlDtTO[]>();
  @ViewChild(InputTableComponent) inputTable?: InputTableComponent;

  private readonly numberPattern = /^(?:\d{1,2})(?:\.\d+)?$/;
  private readonly rowValueKeys = [
    'effectiveDate',
    'interestRate',
    'interestRateMin',
    'interestRateMax',
  ];

  isView = false;
  tableData: IbmCfgDepIntRateDtlDtTO[] = [];
  private readonly lastEditedKey = new WeakMap<FormGroup, string>();

  config: TbIpConfig = {
    paginator: false,
    search: true,
    stt: true,
    showHeader: true,
    showTotalRecord: true,
  };

  columns: ColumnsTbIpConfig[] = [
    {
      key: 'id',
      label: 'ID',
      type: 'text',
      editable: false,
      width: '0px',
    },
    {
      key: 'effectiveDate',
      label: 'Ngày hiệu lực',
      type: 'date',
      editable: true,
      validate: {
        validators: [],
        message: {
          required: 'Ngày hiệu lực bắt buộc.',
        },
      },
    },

    this.numberColumn('interestRate', 'Lãi suất', 'Lãi suất phải nằm trong khoảng Min và Max.'),

    this.numberColumn('interestRateMin', 'Lãi suất Min', 'Lãi suất Min phải nhỏ hơn Lãi suất Max.'),

    this.numberColumn('interestRateMax', 'Lãi suất Max', 'Lãi suất Min phải nhỏ hơn Lãi suất Max.'),
  ];

  private readonly addAction: ActionTbIpConfig = {
    type: 'add',
    icon: 'add_circle',
    label: 'Thêm dòng',
    colorIcon: 'green',
  };

  private readonly deleteAction: ActionTbIpConfig = {
    type: 'delete',
    icon: 'delete',
    label: 'Xóa dòng',
    colorIcon: 'red',
  };

  get actions(): ActionTbIpConfig[] {
    return [this.addAction, this.deleteAction];
  }

  ngOnInit(): void {
    this.isView = this.action === 'view';
    if (this.data?.ibmCfgDepIntRateDtls?.length) {
      this.tableData = this.data.ibmCfgDepIntRateDtls.map((item) => ({
        ...item,
        effectiveDate: this.toDateInputValue(item.effectiveDate),
      }));
    }
  }

  private toDateInputValue(value: any): string {
    if (!value) {
      return '';
    }
    if (value instanceof Date) {
      const yyyy = value.getFullYear();
      const mm = String(value.getMonth() + 1).padStart(2, '0');
      const dd = String(value.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    }
    const str = value.toString();
    const isoMatch = /^(\d{4}-\d{2}-\d{2})/.exec(str);
    if (isoMatch) {
      return isoMatch[1];
    }
    return str;
  }

  onTableChange(data: IbmCfgDepIntRateDtlDtTO[]): void {
    this.tableData = data;
    this.applyMinMaxErrors();
    this.dataChange.emit(data);
  }

  markAllAsTouched(): void {
    const formArray = this.inputTable?.formArray;
    if (!formArray) {
      return;
    }

    for (const control of formArray.controls) {
      if (control instanceof FormGroup) {
        for (const c of Object.values(control.controls)) {
          c.markAsTouched();
        }
      }
    }

    this.applyMinMaxErrors();
  }

  private applyMinMaxErrors(): void {
    const formArray = this.inputTable?.formArray;
    if (!formArray) {
      return;
    }
    this.bindLastEditedTracking();
    this.applyRowRequiredRules();
    for (const group of formArray.controls) {
      if (!(group instanceof FormGroup)) {
        continue;
      }
      const minControl = group.get('interestRateMin');
      const maxControl = group.get('interestRateMax');
      const rateControl = group.get('interestRate');

      if (!minControl || !maxControl || !rateControl) {
        continue;
      }

      const min = this.parseNumber(minControl.value);
      const max = this.parseNumber(maxControl.value);
      const rate = this.parseNumber(rateControl.value);

      const hasMinMaxError = min !== null && max !== null && max <= min;
      this.setCustomError(minControl, 'custom_minmax', false);
      this.setCustomError(maxControl, 'custom_minmax', false);
      if (hasMinMaxError) {
        const targetControl = this.resolveMinMaxErrorTarget(group, minControl, maxControl);
        if (targetControl) {
          this.setCustomError(targetControl, 'custom_minmax', true);
        }
      }

      const hasRateMinError = rate !== null && min !== null && rate < min;
      const hasRateMaxError = rate !== null && max !== null && rate > max;
      this.setCustomError(rateControl, 'custom_range', hasRateMinError || hasRateMaxError);
    }
  }

  private bindLastEditedTracking(): void {
    const formArray = this.inputTable?.formArray;
    if (!formArray) {
      return;
    }

    for (const group of formArray.controls) {
      if (!(group instanceof FormGroup)) {
        continue;
      }
      this.trackLastEdited(group, 'interestRate');
      this.trackLastEdited(group, 'interestRateMin');
      this.trackLastEdited(group, 'interestRateMax');
    }
  }

  private trackLastEdited(group: FormGroup, key: string): void {
    const control = group.get(key);
    if (!control) {
      return;
    }
    const anyControl = control as AbstractControl & { __lastEditedTracked?: boolean };
    if (anyControl.__lastEditedTracked) {
      return;
    }
    anyControl.__lastEditedTracked = true;
    control.valueChanges.subscribe(() => {
      this.lastEditedKey.set(group, key);
    });
  }

  private resolveMinMaxErrorTarget(
    group: FormGroup,
    minControl: AbstractControl,
    maxControl: AbstractControl,
  ): AbstractControl {
    const lastEdited = this.lastEditedKey.get(group);
    if (lastEdited === 'interestRateMin') {
      return minControl;
    }
    if (lastEdited === 'interestRateMax') {
      return maxControl;
    }

    if (minControl.touched && !maxControl.touched) {
      return minControl;
    }
    if (maxControl.touched && !minControl.touched) {
      return maxControl;
    }

    return maxControl;
  }

  private applyRowRequiredRules(): void {
    const formArray = this.inputTable?.formArray;
    if (!formArray) {
      return;
    }

    const requiredKeys = this.columns
      .filter((col) => (col.validate?.required || col.validate?.message?.required) && !col.requiredWhen)
      .map((col) => col.key);

    if (!requiredKeys.length) {
      return;
    }

    for (const group of formArray.controls) {
      if (!(group instanceof FormGroup)) {
        continue;
      }
      const hasAnyValue = this.rowValueKeys.some(
        (key) => !this.isEmptyValue(group.get(key)?.value),
      );

      for (const key of requiredKeys) {
        const control = group.get(key);
        if (!control) {
          continue;
        }
        this.updateRequiredValidator(control, hasAnyValue);
      }
    }
  }

  private updateRequiredValidator(control: AbstractControl, shouldRequire: boolean): void {
    const anyControl = control as AbstractControl & {
      __baseValidators?: ValidatorFn[];
      __customValidators?: ValidatorFn[];
    };
    const baseValidators = anyControl.__baseValidators ?? [];
    const customValidators = anyControl.__customValidators ?? [];
    let validators = [...baseValidators, ...customValidators];
    const hasRequired = validators.includes(Validators.required);

    if (shouldRequire && !hasRequired) {
      validators = [...validators, Validators.required];
    } else if (!shouldRequire && hasRequired) {
      validators = validators.filter((validator) => validator !== Validators.required);
    }

    control.setValidators(validators);
    control.updateValueAndValidity({ emitEvent: false });
  }

  private isEmptyValue(value: unknown): boolean {
    return value === null || value === undefined || value === '';
  }

  private setCustomError(control: AbstractControl, key: string, hasError: boolean): void {
    const errors = control.errors ? { ...control.errors } : {};
    if (hasError) {
      errors[key] = true;
      control.markAsTouched();
    } else {
      delete errors[key];
    }
    control.setErrors(Object.keys(errors).length ? errors : null);
  }

  private parseNumber(value: unknown): number | null {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  private numberColumn(key: string, label: string, customMessage: string) {
    return {
      key,
      label,
      type: 'number' as const,
      editable: true,
      validate: {
        required: false,
        validators: [Validators.pattern(this.numberPattern)],
        message: {
          pattern: 'Chỉ được nhập số nhỏ hơn 100.',
          custom: customMessage,
        },
      },
    };
  }

  isFormValid(): boolean {
    const formArray = this.inputTable?.formArray;
    if (!formArray) {
      return true;
    }

    this.applyMinMaxErrors();
    formArray.markAllAsTouched();
    formArray.updateValueAndValidity({ onlySelf: false });

    return formArray.valid;
  }

  private get isDeleteDisabled(): boolean {
    const totalRows = this.inputTable?.formArray?.length ?? this.tableData.length;
    return totalRows <= 1;
  }
}
