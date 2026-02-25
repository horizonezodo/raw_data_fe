import { forkJoin, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  Component,
  inject,
  ViewChild,
  ChangeDetectorRef,
  OnInit,
  DestroyRef,
  Input,
  ElementRef,
} from '@angular/core';

import {
  Action,
  TbfeConfig,
  MODAL_SIZE,
  TbFeComponent,
  ActionTbfeConfig,
  ColumnsTbfeConfig,
  BtnComponent,
  FormFieldComponent,
  ConfirmDialogComponent,
  ToastService,
} from '@epas/core';

import {
  EducationInfoModalData,
  EducationInfo,
  PositionHistoryInfo,
  GeneralInfoTab,
  EmployeeMode,
} from '@/interfaces/employee-tabs.interface';
import { Organization } from '@/interfaces/organization.interface';
import { CommonItem, SelectOption } from '@/interfaces/common.interface';

import { CommonService } from '@/services/common.service';
import { OrganizationService } from '@/services/organization.service';
import { EmployeeFacade } from '@/services/employee.facade';

import { EducationInfoModalComponent } from './education-info-modal/education-info-modal.component';

@Component({
  selector: 'app-employee-general-info-tab',
  imports: [
    CommonModule,
    MatExpansionModule,
    ReactiveFormsModule,
    BtnComponent,
    TbFeComponent,
    FormFieldComponent,
  ],
  templateUrl: './employee-general-info-tab.component.html',
  styleUrl: './employee-general-info-tab.component.scss',
  standalone: true,
})
export class EmployeeGeneralInfoTabComponent implements OnInit {
  @ViewChild('tablePositionHistory') childTablePositionHistory!: TbFeComponent;
  @ViewChild('generalInfoForm', { read: ElementRef })
  private readonly generalInfoForm?: ElementRef<HTMLFormElement>;

  private _viewMode: EmployeeMode = 'view';
  isViewMode = true;
  isEditable = false;

  @Input()
  set viewMode(mode: EmployeeMode) {
    this._viewMode = mode;
    this.isViewMode = mode === 'view';
    this.isEditable = mode === 'create' || mode === 'edit';
    this.applyFormMode();
  }

  get viewMode(): EmployeeMode {
    return this._viewMode;
  }

  private applyFormMode(): void {
    if (this.isEditable) {
      this.formGroup.enable({ emitEvent: false });
      this.disableReadOnlyControls();
      return;
    }
    this.formGroup.disable({ emitEvent: false });
  }

  private disableReadOnlyControls(): void {
    const readonlyControls = ['employeeCode', 'statusCode', 'terminateReasonName', 'endDate'];
    readonlyControls.forEach((name) => {
      this.getControl(name).disable({ emitEvent: false });
    });
  }

  private readonly commonTypeCodes = {
    employeeType: 'CM144',
    gender: 'CM001',
    maritalStatus: 'CM002',
  } as const;
  private readonly fb = inject(FormBuilder);
  private readonly ts = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly commonService = inject(CommonService);
  private readonly organizationService = inject(OrganizationService);
  private readonly employeeFacade = inject(EmployeeFacade);

  employeeTypeOptions: SelectOption[] = [];
  orgOptions: SelectOption[] = [];
  genderOptions: SelectOption[] = [];
  maritalStatusOptions: SelectOption[] = [];
  orgUnitOptions: SelectOption[] = [];
  positionOptions: SelectOption[] = [];

  positionHistoryInfo: PositionHistoryInfo[] = [this.createEmptyRow()];
  educationInfo: EducationInfo[] = [];
  keywordSearch = '';
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = false;
  pageSizes = [5, 10, 25, 100];
  tbConfig: TbfeConfig = {
    sort: false,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: false,
    viewColumn: false,
    showHeader: false,
  };

  columnsPositionHistoryInfo: ColumnsTbfeConfig[] = [
    {
      key: 'orgCode',
      label: 'Đơn vị làm việc',
      width: '200px',
      type: 'select',
      selectOptions: [],
    },
    {
      key: 'orgUnitCode',
      label: 'Phòng ban',
      width: '200px',
      type: 'select',
      selectOptions: [],
    },
    {
      key: 'positionCode',
      label: 'Chức vụ',
      width: '200px',
      type: 'select',
      selectOptions: [],
    },
    {
      key: 'validFrom',
      label: 'Ngày hiệu lực',
      width: '200px',
      type: 'input',
      typeInput: 'date',
    },
    {
      key: 'validTo',
      label: 'Ngày hết hiệu lực',
      width: '200px',
      type: 'input',
      typeInput: 'date',
    },
  ];
  columnsEducationInfo: ColumnsTbfeConfig[] = [
    {
      key: 'eduLevelCode',
      label: 'Cấp đào tạo',
      type: 'text',
    },
    {
      key: 'eduTypeCode',
      label: 'Loại hình đào tạo',
      width: '150px',
      type: 'text',
    },
    {
      key: 'schoolName',
      label: 'Trường đào tạo',
      type: 'text',
    },
    {
      key: 'majorName',
      label: 'Chuyên ngành',
      type: 'text',
    },
    {
      key: 'fromYear',
      label: 'Từ năm',
      type: 'text',
    },
    {
      key: 'toYear',
      label: 'Đến năm',
      type: 'text',
    },
  ];

  actionsPositionHistoryInfo: ActionTbfeConfig[] = [
    {
      type: 'add',
      onClick: () => this.addPositionHistoryRow(),
    },
    {
      type: 'delete',
      onClick: (row: PositionHistoryInfo) => this.deletePositionHistoryRow(row),
    },
  ];
  actionsEducationInfo: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: EducationInfo) => this.editEducationRow(row),
    },
    {
      type: 'delete',
      onClick: (row: EducationInfo) => this.deleteEducationRow(row),
    },
  ];

  private createEmptyRow(): PositionHistoryInfo {
    return {
      orgCode: '',
      orgName: '',
      orgUnitCode: '',
      orgUnitName: '',
      positionCode: '',
      positionName: '',
      validFrom: '',
      validTo: '',
    };
  }

  formGroup = this.fb.nonNullable.group({
    employeeCode: [{ value: '', disabled: true }],
    employeeType: ['', Validators.required],
    orgCode: ['', Validators.required],
    employeeName: ['', [Validators.required, Validators.maxLength(256)]],
    dateOfBirth: ['', Validators.required],
    genderCode: ['', Validators.required],
    mobileNumber: ['', [Validators.required, Validators.maxLength(128)]],
    email: ['', Validators.maxLength(256)],
    maritalStatus: [''],
    currentAddress: ['', [Validators.required, Validators.maxLength(512)]],
    permanentAddress: ['', [Validators.required, Validators.maxLength(512)]],
    identificationId: ['', [Validators.required, Validators.maxLength(128)]],
    issueDate: ['', Validators.required],
    expiryDate: ['', Validators.required],
    issuePlace: ['', [Validators.required, Validators.maxLength(256)]],
    joinDate: ['', Validators.required],
    confirmDate: ['', Validators.required],
    statusCode: [{ value: '', disabled: true }],
    terminateReasonName: [{ value: '', disabled: true }],
    endDate: [{ value: '', disabled: true }],
  });

  ngOnInit(): void {
    this.loadDropdownData();
    this.formGroup.valueChanges
      .pipe(startWith(this.formGroup.getRawValue()), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.updateGeneralInfoFacade());
    this.updateGeneralInfoFacade();
  }

  private loadDropdownData(): void {
    this.isLoading = true;
    forkJoin({
      employeeType: this.commonService.getCommon(this.commonTypeCodes.employeeType),
      org: this.organizationService.getAllOrganization(),
      gender: this.commonService.getCommon(this.commonTypeCodes.gender),
      maritalStatus: this.commonService.getCommon(this.commonTypeCodes.maritalStatus),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.employeeTypeOptions = this.toOptions(this.readCommonItems(res.employeeType));
          this.orgOptions = this.toOrgOptions(res.org);
          this.genderOptions = this.toOptions(this.readCommonItems(res.gender));
          this.maritalStatusOptions = this.toOptions(this.readCommonItems(res.maritalStatus));
          this.applyPositionHistoryOptions();
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.isLoading = false;
          this.ts.showError('Lấy dữ liệu dropdown thất bại');
        },
      });
  }
  private readCommonItems(response: { data?: CommonItem[] } | null | undefined): CommonItem[] {
    return response?.data ?? [];
  }
  private toOptions(items: CommonItem[]): SelectOption[] {
    return items.map((item) => {
      return {
        value: item.commonCode,
        label: item.commonName,
      };
    });
  }
  private toOrgOptions(items: Organization[]): SelectOption[] {
    return items.map((item) => {
      return {
        value: item.orgCode,
        label: item.orgName,
      };
    });
  }
  private applyPositionHistoryOptions(): void {
    const optionMap: Record<string, SelectOption[]> = {
      orgCode: this.orgOptions,
      orgUnitCode: this.orgUnitOptions,
      positionCode: this.positionOptions,
    };
    this.columnsPositionHistoryInfo = this.columnsPositionHistoryInfo.map((col) => {
      const options = optionMap[col.key];
      if (!options) {
        return col;
      }
      return {
        ...col,
        selectOptions: options,
      };
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }
  onNumberKeydown(event: KeyboardEvent): void {
    const isNumber = event.key >= '0' && event.key <= '9';
    const controlKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Home', 'End'];

    if (!isNumber && !controlKeys.includes(event.key)) {
      event.preventDefault();
    }
  }

  addPositionHistoryRow(): void {
    const newRow = this.createEmptyRow();
    this.positionHistoryInfo = [...this.positionHistoryInfo, newRow];
    this.cdr.detectChanges();
    this.updateGeneralInfoFacade();
  }
  deletePositionHistoryRow(row: PositionHistoryInfo): void {
    if (this.positionHistoryInfo.length === 1) {
      this.ts.showWarning('Không thể xóa hàng đầu tiên');
      return;
    }

    if (row.orgCode) {
      this.positionHistoryInfo = this.positionHistoryInfo.filter(
        (item) => item.orgCode !== row.orgCode,
      );
    } else {
      const index = this.positionHistoryInfo.indexOf(row);
      if (index > -1) {
        this.positionHistoryInfo.splice(index, 1);
        this.positionHistoryInfo = [...this.positionHistoryInfo];
      }
    }
    this.cdr.detectChanges();
    this.updateGeneralInfoFacade();
  }

  viewEducationRow(row: EducationInfo): void {
    this.dialog.open(EducationInfoModalComponent, {
      data: {
        action: Action.VIEW,
        data: row,
      },
      ...MODAL_SIZE.EXTRA_LARGE,
    });
  }
  addEducationRow(): void {
    const dialogRef = this.dialog.open(EducationInfoModalComponent, {
      data: {
        action: Action.ADD,
        data: null,
      },
      ...MODAL_SIZE.EXTRA_LARGE,
    });
    dialogRef.afterClosed().subscribe((result: EducationInfoModalData) => {
      if (!result || result.action !== Action.ADD) {
        return;
      }

      this.educationInfo = [...this.educationInfo, result.data];
      this.cdr.detectChanges();
      this.updateGeneralInfoFacade();
    });
  }
  editEducationRow(row: EducationInfo): void {
    const index = this.educationInfo.indexOf(row);
    const dialogRef = this.dialog.open(EducationInfoModalComponent, {
      data: {
        action: Action.EDIT,
        data: row,
      },
      ...MODAL_SIZE.EXTRA_LARGE,
    });
    dialogRef.afterClosed().subscribe((result: EducationInfoModalData) => {
      if (!result || result.action !== Action.EDIT) {
        return;
      }
      if (index < 0) {
        return;
      }

      this.educationInfo = this.educationInfo.map((item, itemIndex) => {
        if (itemIndex !== index) {
          return item;
        }
        return result.data;
      });
      this.cdr.detectChanges();
      this.updateGeneralInfoFacade();
    });
  }
  deleteEducationRow(row: EducationInfo): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Xác nhận xóa',
        message: `Bạn có chắc chắn muốn xóa thông tin này không?`,
      },
      ...MODAL_SIZE.SMALL,
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        const index = this.educationInfo.indexOf(row);
        if (index < 0) {
          return;
        }
        this.educationInfo.splice(index, 1);
        this.educationInfo = [...this.educationInfo];
        this.cdr.detectChanges();
        this.updateGeneralInfoFacade();
      }
    });
  }

  private updateGeneralInfoFacade(): void {
    const generalInfo = this.formGroup.getRawValue();
    const data: GeneralInfoTab = {
      generalInfo,
      positionHistoryInfo: this.positionHistoryInfo,
      educationInfo: this.educationInfo,
    };
    this.employeeFacade.setGeneralInfoTab(data);
    this.employeeFacade.setGeneralInfoTabState({
      data,
      isFormValid: this.formGroup.valid,
      hasPositionHistoryRow: this.hasCompletePositionHistoryRow(),
      hasEducationRow: this.educationInfo.length > 0,
    });
  }

  private hasCompletePositionHistoryRow(): boolean {
    return this.positionHistoryInfo.some((row) => {
      return this.isPositionHistoryRowComplete(row);
    });
  }

  private isPositionHistoryRowComplete(row: PositionHistoryInfo): boolean {
    const requiredKeys: Array<keyof PositionHistoryInfo> = [
      'orgCode',
      'orgUnitCode',
      'positionCode',
      'validFrom',
    ];
    return requiredKeys.every((key) => this.isNonEmpty(row[key]));
  }

  private isNonEmpty(value: string): boolean {
    return value.trim().length > 0;
  }

  focusFirstInvalidControl(): void {
    this.formGroup.markAllAsTouched();
    const controlName = this.getFirstInvalidControlName();
    if (!controlName) {
      return;
    }
    this.focusByControlName(controlName);
  }

  private getFirstInvalidControlName(): string | null {
    const controls = this.formGroup.controls;
    const names = Object.keys(controls) as Array<keyof typeof controls>;
    const found = names.find((name) => controls[name].invalid);
    return found ? String(found) : null;
  }

  private focusByControlName(controlName: string): void {
    const formElement = this.generalInfoForm?.nativeElement;
    if (!formElement) {
      return;
    }
    const selector = `[formControlName="${controlName}"]`;
    const element = formElement.querySelector(selector) as HTMLElement | null;
    if (!element) {
      return;
    }
    requestAnimationFrame(() => element.focus());
  }
}
