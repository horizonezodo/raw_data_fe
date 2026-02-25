import { CommonModule, NgClass } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import {
  BtnComponent,
  ColumnsTbfeConfig,
  DataDialog,
  FormFieldComponent, TbFeComponent,
  TbfeConfig,
  ToastService,
} from '@epas/core';
import { ReplaySubject, takeUntil } from 'rxjs';

import { Common } from '@/interfaces/common.interface';
import { CurrencyType } from '@/interfaces/currency-type.interface';
import { IbmCfgDepIntRateDTO, IbmCfgDepIntRateDtlDtTO, IbmCfgDepIntRateSearch, StatusOption } from '@/interfaces/ibm-cfg-dep-int-rate';
import { Organization } from '@/interfaces/organization.interface';
import { CommonService } from '@/services/common.service';
import { CurrencyTypeService } from '@/services/currency-type.service';
import { IbmCfgDepIntRateService } from '@/services/ibm-cfg-dep-int-rate.service';
import { OrganizationService } from '@/services/organization.service';
import { CfgDefIntRateHistoryTableComponent } from './cfg-def-int-rate-history-table/cfg-def-int-rate-history-table.component';
import { CONSTANT } from '@/constants/common.constant';

@Component({
  selector: 'app-cfg-def-int-rate-detail',
  imports: [
    BtnComponent,
    CommonModule,
    CfgDefIntRateHistoryTableComponent,
    FormFieldComponent,
    NgClass,
    ReactiveFormsModule,
    TbFeComponent,
    MatCheckboxModule
  ],
  templateUrl: './cfg-def-int-rate-detail.component.html',
  standalone: true,
})
export class CfgDefIntRateDetailComponent implements OnInit, OnDestroy {
  private readonly toastService = inject(ToastService);
  private readonly service = inject(IbmCfgDepIntRateService);
  private readonly commonService = inject(CommonService);
  private readonly organizationService = inject(OrganizationService);
  private readonly currencyTypeService = inject(CurrencyTypeService);
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<CfgDefIntRateDetailComponent>);
  private readonly dialogData = inject(MAT_DIALOG_DATA) as DataDialog<IbmCfgDepIntRateSearch>;
  private readonly destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  historyData: IbmCfgDepIntRateDtlDtTO[] = [];

  formData!: FormGroup;
  data?: IbmCfgDepIntRateSearch;
  action: string;
  title = '';
  organizations: Organization[] = [];
  interestRateTypes: Common[] = [];
  currencyTypes: CurrencyType[] = [];

  detailData?: IbmCfgDepIntRateDTO;
  isHistoryReady = false;
  @ViewChild(CfgDefIntRateHistoryTableComponent)
  historyTable?: CfgDefIntRateHistoryTableComponent;
  isEdit = false;

  statusOptions: StatusOption[] = [
    { value: 1, label: 'Hiệu lực' },
    { value: 0, label: 'Hết hiệu lực' },
  ];

  constructor() {
    const { action, data } = this.dialogData;
    this.action = action;
    this.data = data;
  }

  ngOnInit(): void {
    this.initForm();
    this.loadOrganizations();
    this.loadInterestRateTypes();
    this.loadCurrencyTypes();
    this.isHistoryReady = this.action === 'add';

    if (this.action === 'edit' || this.action === 'view') {
      this.getDetail(this.data?.id);
    }

    if (this.action === 'edit') {
      this.title = 'Sửa thông tin lãi suất';
      return;
    }

    if (this.action === 'view') {
      this.title = 'Xem thông tin lãi suất';
      return;
    }

    this.title = 'Thêm mới thông tin lãi suất';
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  initForm(): void {
    const isView = this.action === 'view';
    const isEdit = this.action === 'edit';
    this.isEdit = !isView;
    this.formData = this.fb.group({
      interestRateCode: ['', [Validators.required]],
      orgCode: ['', [Validators.required]],
      interestRateName: ['', [Validators.required]],
      interestRateType: ['', [Validators.required]],
      currencyCode: ['', [Validators.required]],
      isActive: [1],
      description: [''],
      isAllOrg: [false]
    });

    if (isView) {
      this.formData.disable();
    } else if (isEdit) {
      this.formData.get('interestRateCode')?.disable();
      this.formData.get('isAllOrg')?.disable();
      this.formData.get('orgCode')?.disable();
    }

  }

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: false,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };
  columns: ColumnsTbfeConfig[] = [
    { key: 'effectiveDate', label: 'Ngày hiệu lực', type: 'date' },
    { key: 'interestRate', label: 'Lãi suất' },
    { key: 'interestRateMin', label: 'Lãi suất min' },
    { key: 'interestRateMax', label: 'Lãi suất max' },
  ];

  getControl(controlName: string): FormControl {
    return this.formData.get(controlName) as FormControl;
  }

  loadOrganizations(): void {
    this.organizationService
      .getAllOrganization()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: Organization[]) => {
          this.organizations = [...response];
          if (this.action !== 'edit' && this.action !== 'view' && response.length) {
              this.formData.get('orgCode')?.setValue(response[0]?.orgCode);
          }
        },
        error: () => {
          this.toastService.showError('Lấy thông tin chi nhánh thất bại!');
        },
      });
  }

  loadInterestRateTypes(): void {
    this.commonService
      .getAllByTypeCode(CONSTANT.CFG_DEP_INT_RATE.INTEREST_RATE_TYPES)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: Common[]) => {
          this.interestRateTypes = response;
        },
        error: () => {
          this.toastService.showError('Lấy thông tin loại lãi suất thất bại!');
        },
      });
  }

  loadCurrencyTypes(): void {
    this.currencyTypeService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (response: CurrencyType[]) => {
          this.currencyTypes = response;
          if (this.action !== 'edit' && this.action !== 'view') {
            this.formData.get('currencyCode')?.setValue(CONSTANT.CFG_DEP_INT_RATE.DEFAULT_CURRENCY_TYPE);
          }
        },
        error: () => {
          this.toastService.showError('Lấy thông tin loại tiền tệ thất bại!');
        },
      });
  }

  onSubmit(): void {
    if (this.formData.invalid || this.action === 'view' || !this.historyTable?.isFormValid()) {
      this.toastService.showWarning(
        'Vui lòng kiểm tra và nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo',
      );
      this.formData.markAllAsTouched();
      return;
    }

    if (this.action !== 'add' && this.action !== 'edit') {
      return;
    }

    this.historyTable?.markAllAsTouched();
    const detailRows = this.normalizeHistoryData(this.historyData);

    const formValue = this.formData.getRawValue();

    const payload: IbmCfgDepIntRateDTO = {
      interestRateCode: (formValue.interestRateCode ?? '').trim(),
      orgCode: formValue.orgCode,
      interestRateName: (formValue.interestRateName ?? '').trim(),
      interestRateType: formValue.interestRateType,
      currencyCode: formValue.currencyCode,
      isActive: formValue.isActive,
      isAllOrg: formValue.isAllOrg,
      description: (formValue.description ?? '').trim(),
      ibmCfgDepIntRateDtls: detailRows,
    };
    if (this.action === 'edit') {
      this.updateItem(payload);
      return;
    }

    this.createItem(payload);
  }

  private createItem(payload: IbmCfgDepIntRateDTO): void {
    this.service.create(payload).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm mới thành công!');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Thêm mới thất bại!');
      },
    });
  }

  private updateItem(payload: IbmCfgDepIntRateDTO): void {
    if (!this.data) {
      return;
    }
    this.service.update(payload, this.data.id).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật thành công!');
        this.closeModal(true);
      },
      error: () => {
        this.toastService.showError('Cập nhật thất bại!');
      },
    });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  private getDetail(id?: number): void {
    if (!id) {
      return;
    }
    this.service
      .getDetail(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          const data: IbmCfgDepIntRateDTO = res.data;
          this.detailData = data;
          this.formData.patchValue({...data});
          const historyRows = data.ibmCfgDepIntRateDtls ?? [];
          const sortedRows = this.sortHistoryData(historyRows);
          this.historyData = sortedRows.map((row) => ({
            ...row,
          }));
          this.isHistoryReady = true;
        },
        error: () => {
          this.toastService.showError('Lấy thông tin lãi suất thất bại!');
        },
      });
  }

  handleHistoryChange(newData: IbmCfgDepIntRateDtlDtTO[]): void {
    this.historyData = newData;
  }

  private normalizeHistoryData(rows: IbmCfgDepIntRateDtlDtTO[]): IbmCfgDepIntRateDtlDtTO[] {
    type NormalizedRow = Omit<IbmCfgDepIntRateDtlDtTO, 'effectiveDate'> & {
      effectiveDate: string | null;
    };

    const normalizedRows: NormalizedRow[] = rows.map((row) => ({
      ...row,
      effectiveDate: this.normalizeHistoryDate(row.effectiveDate),
      interestRate: this.normalizeHistoryNumber(row.interestRate),
      interestRateMin: this.normalizeHistoryNumber(row.interestRateMin),
      interestRateMax: this.normalizeHistoryNumber(row.interestRateMax),
    }));

    return normalizedRows
      .filter(
        (row) =>
          !this.isEmptyHistoryValue(row.effectiveDate) ||
          !this.isEmptyHistoryValue(row.interestRate) ||
          !this.isEmptyHistoryValue(row.interestRateMin) ||
          !this.isEmptyHistoryValue(row.interestRateMax),
      )
      .map((row) => ({
        ...row,
        effectiveDate: row.effectiveDate ?? '',
      }));
  }

  private normalizeHistoryNumber(value: unknown): number | null {
    if (this.isEmptyHistoryValue(value)) {
      return null;
    }
    const parsed = Number(value);
    return Number.isNaN(parsed) ? null : parsed;
  }

  private normalizeHistoryDate(value: unknown): string | null {
    if (this.isEmptyHistoryValue(value)) {
      return null;
    }
    return String(value);
  }

  private isEmptyHistoryValue(value: unknown): boolean {
    return value === null || value === undefined || value === '';
  }

  private sortHistoryData(rows: IbmCfgDepIntRateDtlDtTO[]): IbmCfgDepIntRateDtlDtTO[] {
    return [...rows].sort((a, b) => {
      const aDate = new Date(a.effectiveDate).getTime();
      const bDate = new Date(b.effectiveDate).getTime();
      return bDate - aDate;
    });
  }
}

