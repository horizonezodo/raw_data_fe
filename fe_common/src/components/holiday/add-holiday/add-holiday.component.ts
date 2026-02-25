import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  Action,
  ActionTbIpConfig,
  BtnComponent,
  ColumnsTbInput,
  DataDialog,
  InputTableConfigComponent,
  TbIpConfig,
  ToastService,
} from '@epas/core';

import { ReplaySubject } from 'rxjs';
import { HolidayService } from '@/services/holiday.service';
import { Holiday } from '@/interfaces/holiday.interface';
import { OrganizationService } from '@/services/organization.service';
import { Organization } from '@/interfaces/organization.interface';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';

@Component({
  selector: 'app-holiday-detail',
  templateUrl: './add-holiday.component.html',
  imports: [ReactiveFormsModule, BtnComponent, InputTableConfigComponent],
  standalone: true,
})
export class AddHolidayComponent implements OnInit, OnDestroy {
  @ViewChild(InputTableConfigComponent) tableComponent!: InputTableConfigComponent;
  private readonly toastService = inject(ToastService);
  private readonly holidayService = inject(HolidayService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<AddHolidayComponent>);
  public country = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly organizationService = inject(OrganizationService);
  private readonly commonService = inject(CommonService);
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);
  lstCommon: Common[] = [];

  formHoliday!: FormGroup;
  data: Holiday;
  title = '';
  lstOrganization: Organization[] = [];
  isAdd = false;

  config: TbIpConfig = {
    paginator: true,
    search: false,
    stt: true,
    showHeader: true,
    showTotalRecord: false,
  };

  columns: ColumnsTbInput[] = [
    {
      key: 'orgCode',
      label: 'Chi nhánh',
      type: 'select',
      validate: {
        required: true,
        message: {
          required: 'Chi nhánh là bắt buộc',
        },
      },
    },
    {
      key: 'holidayDate',
      label: 'Ngày nghỉ lễ',
      type: 'date',
      validate: {
        required: true,
      }
    },
    {
      key: 'holidayType',
      label: 'Loại nghỉ lễ',
      type: 'select',
      validate: {
        required: true,
      }
    },
    {
      key: 'holidayName',
      label: 'Tên loại nghỉ lễ',
      type: 'text',
      disabled: true,
    },
    {
      key: 'isRepeatAnnual',
      label: 'Lặp lại hàng năm',
      type: 'select',
      width: '150px',
      options: [
        { value: 'YES', label: 'Có' },
        { value: 'NO', label: 'Không' },
      ],
      validate: {
        required: true,
      }
    },
    {
      key: 'description',
      label: 'Mô tả',
      type: 'text',
    },
  ];
  actions: ActionTbIpConfig[] = [
    { type: 'add', icon: 'add_circle', label: 'Thêm dòng', colorIcon: 'green' },
    { type: 'delete', icon: 'delete', label: 'Xóa dòng', colorIcon: 'red' },
  ];

  rows: any[] = [];

  constructor() {
    const { action } = this.country;
    this.isAdd = action === Action.ADD;
    this.data = this.country.data;
  }

  initForm() {
    this.formHoliday = this.fb.group({
      id: [''],
      orgCode: ['', [Validators.required]],
      holidayDate: ['', [Validators.required]],
      holidayType: ['', Validators.required],
      isRepeatAnnual: [''],
      description: [''],
    });
  }

  ngOnInit(): void {
    this.getAllOrganization();
    this.getAllHolidayType('CM086');
    this.initForm();
    this.formHoliday.patchValue(this.data);
    this.title = 'Thêm mới ngày nghỉ lễ';
  }

  public create(): void {
    const payload = this.rows.map(row => ({
      ...row,
      isRepeatAnnual: row.isRepeatAnnual === 'YES' ? 1 : 0,
    }));
    this.holidayService.create(payload).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm mới thành công!');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Thêm mới thất bại!');
      },
    });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  getAllOrganization() {
    this.organizationService.getAllOrganization().subscribe({
      next: (res: any) => {
        this.lstOrganization = [{ orgCode: '%', orgName: 'Tất cả' }, ...res];
        this.patchColumnOptions('orgCode', this.lstOrganization, 'orgCode', 'orgName');
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
      },
    });
  }

  getAllHolidayType(commonCode: string) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res: any) => {
        this.lstCommon = res;
        this.patchColumnOptions('holidayType', res, 'commonCode', 'commonCode');
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
      },
    });
  }

  private patchColumnOptions(key: string, source: any[], valueKey: string, labelKey: string) {
    const col = this.columns.find((c) => c.key === key);
    if (!col) return;
    col.options = source.map((x) => ({
      value: x[valueKey],
      label: x[labelKey],
    }));
  }

  onTableChange(rows: any[]) {
    this.rows = rows.map((row) => {
      if (row.holidayType) {
        const found = this.lstCommon.find((x) => x.commonCode === row.holidayType);
        return {
          ...row,
          holidayName: found?.commonName ?? row.holidayName,
        };
      }
      return row;
    });
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
