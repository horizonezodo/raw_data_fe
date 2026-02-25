import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonService } from '@/services/common.service';

import { MatDialog } from '@angular/material/dialog';
import { Common } from '@/interfaces/common.interface';
import { catchError, map, Observable, of, ReplaySubject, takeUntil } from 'rxjs';

import { FacInfAccService } from '@/services/fac-inf-acc.service';
import { CommonItem } from '@/interfaces/com-cfg-common.interface';
import { TraderInfoComponent } from './trader-info/trader-info.component';
import { FacTxnAcct } from '@/interfaces/fac-txn-acct.interface';
import { FacTxnAcctEntry } from '@/interfaces/fac-txn-acct-entry.interface';
import { FacTxnAcctEntryDtl } from '@/interfaces/fac-txn-acct-entry-dtl.interface';
import { DoubleEntryAcct } from '@/interfaces/double-entry-acct.interface';
import { DoubleEntryAccountingService } from '@/services/double-entry-accounting.service';
import { FacInfAccDetailDto } from '@/interfaces/fac-inf-acc.interface';
import { FacCfgAccClassCoaMapService } from '@/services/acc-class-coa-map.service';
import { FacCfgAccCoaMap } from '@/interfaces/acc-class-coa-map.interface';
import {
  BtnComponent,
  FormFieldComponent,
  MODAL_SIZE,
  ToastService,
  ProcessFileDto,
  BpmFormActionsService,
  FormatNumberDirective,
  ComCfgProcessFileDto,
  TbIpConfig,
  ActionTbIpConfig,
  ColumnsTbInput,
  InputTableConfigComponent,
} from '@epas/core';
import { ComCfgProcessFileService } from '@/services/com-cfg-process-file.service';
import { DoubleEntryFormStateService } from '@/services/double-entry-state.service';

import { MatExpansionModule } from '@angular/material/expansion';
import { BpmClientService } from '@/services/bpm-client.service';
import { TabManagerService } from '../service/double-entry-manger.service';

@Component({
  selector: 'app-double-entry-acct-shared-tab',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BtnComponent,
    FormFieldComponent,
    FormatNumberDirective,
    MatExpansionModule,
    InputTableConfigComponent,
  ],
  templateUrl: './double-entry-acct-shared-tab.component.html',
  styleUrl: './double-entry-acct-shared-tab.component.scss',
})
export class DoubleEntryAcctSharedTabComponent implements OnInit {
  @Input() formGroup?: FormGroup;
  @Input() isReadonly = false;
  @Input() taskId?: string;
  @Output() viewLoaded = new EventEmitter<any>();
  @Input() action!: string;

  private readonly fb = inject(FormBuilder);
  private readonly commonService = inject(CommonService);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly facInfAcctService = inject(FacInfAccService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  private readonly doubleEntryAcctService = inject(DoubleEntryAccountingService);
  private readonly accCoaService = inject(FacCfgAccClassCoaMapService);
  private readonly processFileService = inject(ComCfgProcessFileService);
  private readonly formState = inject(DoubleEntryFormStateService);
  private readonly bpmActions = inject(BpmFormActionsService);
  private readonly bpmClientService = inject(BpmClientService);
  private readonly tabManager = inject(TabManagerService);
  titleTransaction = 'Thông tin giao dịch';
  titleObject = 'Thông tin đối tượng';
  titleAccounting = 'Thông tin hạch toán kế toán';
  titleControl = 'Thông tin kiểm soát';
  formTransaction!: FormGroup;
  formObject!: FormGroup;
  formControl!: FormGroup;
  commonVoucher!: Common[];
  commonEntry!: Common[];
  totalItems: number = 0;
  pageIndex: number = 0;
  pageSize: number = 10;
  totalElements: number = 0;
  isLoading = false;
  resourceCode!: string;
  resourceName!: string;
  accNos!: CommonItem[];
  facInfAcc!: FacInfAccDetailDto;
  facTxnAcct!: FacTxnAcct;
  facTxnAcctEntry!: FacTxnAcctEntry;
  facTxnAcctEntryDtl!: FacTxnAcctEntryDtl[];
  doubleEntryAcct: DoubleEntryAcct = {};
  doubleEntryAcctDetail: any = null;
  facCoaMap!: FacCfgAccCoaMap;
  @Output() processFileChange = new EventEmitter<any[]>();

  processFilesTemplate: ComCfgProcessFileDto[] = [];

  listObjectType = [
    { label: 'Nhân viên', value: 'EMPL' },
    { label: 'Khách hàng', value: 'CUST' },
  ];

  dataTable: any[] = [];
  entryTypeCode: string | undefined = '';
  selectedType = '';
  commons!: CommonItem[];
  columns: ColumnsTbInput[] = [
    { key: 'accNos', label: 'Số tài khoản', type: 'combobox', nameCode: 'accNo', width: '150px' },
    {
      key: 'accClassCode',
      label: 'Mã phân loại',
      width: '150px',
      disabled: true,
    },
    {
      key: 'accName',
      label: 'Tên tài khoản',
      type: 'number',
      width: '160px',
      disabled: true,
    },
    {
      key: 'commons',
      label: 'Ghi nhận',
      type: 'combobox',
      nameCode: 'entryType',
      disabled: false,
      width: '110px',
    },
    {
      key: 'lineForeignAmt',
      label: 'Số tiền phát sinh',
      type: 'currency',
      width: '180px',
      disabled: false,
    },
    {
      key: 'balAvailable',
      label: 'Số dư khả dụng',
      type: 'currency',

      width: '180px',
      disabled: true,
    },
    {
      key: 'balActual',
      label: 'Số dư thực tế',
      type: 'currency',

      width: '180px',
      disabled: true,
    },
  ];

  config: TbIpConfig = {
    paginator: false,
    search: false,
    stt: true,
    showHeader: true,
    showTotalRecord: false,
    minRows: 2,
  };

  actions: ActionTbIpConfig[] = [
    {
      type: 'add',
      onClick: (row: any) => {
        this.onAdd();
      },
      icon: 'add',
    },

    {
      type: 'delete',
      icon: 'delete',
      onClick: (row: any) => {
        this.deleteRow(row);
      },
    },
  ];

  // Lấy trạng thái disable của form (cả nested)
  getDisabledState(control: FormGroup | FormArray): any {
    const state: any = {};

    for (const key of Object.keys(control.controls)) {
      const c = control.get(key);
      if (!c) continue;

      if (c instanceof FormGroup || c instanceof FormArray) {
        state[key] = this.getDisabledState(c);
      } else {
        state[key] = c.disabled;
      }
    }

    return state;
  }

  // Restore trạng thái disable (nested)
  restoreDisabledState(control: FormGroup | FormArray, state: any): void {
    for (const key of Object.keys(state)) {
      const c = control.get(key);
      if (!c) continue;

      if (typeof state[key] === 'boolean') {
        state[key] ? c.disable({ emitEvent: false }) : c.enable({ emitEvent: false });
        continue;
      }

      if (c instanceof FormGroup || c instanceof FormArray) {
        this.restoreDisabledState(c, state[key]);
      }
    }
  }

  // Lưu trạng thái value + disable + table
  saveState() {
    this.formState.formTransactionValue = this.formTransaction.getRawValue();
    this.formState.formObjectValue = this.formObject.getRawValue();
    this.formState.formControlValue = this.formControl.getRawValue();

    this.formState.disabledState = {
      formTransaction: this.getDisabledState(this.formTransaction),
      formObject: this.getDisabledState(this.formObject),
      formControl: this.getDisabledState(this.formControl),
    };

    this.formState.tableData = [...this.dataTable];
  }

  // Restore value + disable + table
  restoreState() {
    if (this.formState.formTransactionValue) {
      this.formTransaction.patchValue(this.formState.formTransactionValue, { emitEvent: false });
    }
    if (this.formState.formObjectValue) {
      this.formObject.patchValue(this.formState.formObjectValue, { emitEvent: false });
    }
    if (this.formState.formControlValue) {
      this.formControl.patchValue(this.formState.formControlValue, { emitEvent: false });
    }

    if (this.formState.disabledState?.formTransaction) {
      this.restoreDisabledState(this.formTransaction, this.formState.disabledState.formTransaction);
    }
    if (this.formState.disabledState?.formObject) {
      this.restoreDisabledState(this.formObject, this.formState.disabledState.formObject);
    }
    if (this.formState.disabledState?.formControl) {
      this.restoreDisabledState(this.formControl, this.formState.disabledState.formControl);
    }

    this.dataTable = [...this.formState.tableData];
  }

  ngOnInit(): void {
    this.getCommonNameByCommonCode('CM131').subscribe((data) => {
      this.commonVoucher = data;
    });

    this.getCommonNameByCommonCode('CM132').subscribe((data) => {
      this.commonEntry = data;
    });

    this.getCommonNameByCommonCode('CM049').subscribe((data) => {
      this.commons = data.map((row: any) => {
        let codeValue = null;
        if (row.commonCode === 'DEBIT') {
          codeValue = 'D';
        } else if (row.commonCode === 'CREDIT') {
          codeValue = 'C';
        }
        return {
          ...row,
          code: codeValue,
          name: row.commonName,
        };
      });

      for (const row of this.dataTable) {
        row.commons = this.commons;
      }
    });

    this.initForm();
    this.getAccNos(this.resourceCode);
    this.getAllFile('FAC.202.01');
    this.loadProcessFilesTemplate();

    if (this.formState.tableData?.length) {
      this.dataTable = [...this.formState.tableData];
    } else {
      this.dataTable = []; // nếu service rỗng, khởi tạo mảng rỗng
    }

    if (this.formState.formTransactionValue || this.formState.isViewMode) {
      this.restoreState();
    }

    if (this.formState.accCoaMapByClassCode) {
      this.accCoaMapByClassCode = { ...this.formState.accCoaMapByClassCode };
    }

    if (this.formState.columns) {
      this.columns = [...this.formState.columns];
    }

    // Lắng nghe thay đổi để lưu state liên tục
    this.formTransaction.valueChanges.subscribe(() => this.saveState());
    this.formObject.valueChanges.subscribe(() => this.saveState());
    this.formControl.valueChanges.subscribe(() => this.saveState());

    this.tabManager.registerComponent(this);
  }

  private loadProcessFilesTemplate(): void {
    this.bpmClientService.getProcessFiles('FAC.202.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFileChange.emit(response.data);
        }
      },
    });
  }

  initForm() {
    this.formTransaction = this.fb.group({
      voucherTypeCode: ['', [Validators.required]],
      entryTypeCode: ['', [Validators.required]],
      totalForeignAmt: [{ value: '', disabled: true }],
      totalForeignAmt1: [{ value: '', disabled: true }],
      txnDate: ['', { disabled: true }],
      txnContent: ['', Validators.required],
    });

    this.formObject = this.fb.group({
      objectTypeCode: ['', [Validators.required]],
      objectTxnCode: ['', [Validators.required]],
      objectTxnName: ['', [Validators.required]],
      identificationId: ['', Validators.required],
      issueDate: ['', Validators.required],
      issuePlace: ['', Validators.required],
      address: ['', Validators.required],
    });

    this.formControl = this.fb.group({
      orgCode: [''],
      status: [''],
      txnTime: [''],
      username: [],
    });

    this.formControl.disable();

    const loginInfoStr = localStorage.getItem('login_info');

    if (loginInfoStr) {
      const loginInfo = JSON.parse(loginInfoStr);
      this.resourceCode = loginInfo.resource?.resourceCode;
      this.resourceName = loginInfo.resource?.resourceName;

      this.formControl.get('orgCode')?.setValue(this.resourceName);
      this.formControl.get('username')?.setValue(loginInfo.username);
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, '0');
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const yyyy = today.getFullYear();

      const isoDate = `${yyyy}-${mm}-${dd}`;

      this.formControl.get('txnTime')?.setValue(isoDate);
      const displayDate = `${dd}/${mm}/${yyyy}`;
      this.formTransaction.get('txnDate')?.setValue(displayDate);
      this.formTransaction.get('txnDate')?.disable();
      this.formControl.get('status')?.setValue('Nhập chờ duyệt');
    }
  }

  entryTypeName: string | undefined = '';

  openModel() {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(TraderInfoComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
      data: {
        objectTypeCode: this.formObject.get('objectTypeCode')?.value,
      },
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res == null) return;
        if (res.code) {
          this.formObject.get('objectTxnCode')?.setValue(res.code);
          this.formObject.get('objectTxnName')?.setValue(res.name);
          this.formObject.patchValue(res);
        }
      },
    });
  }

  getCommonNameByCommonCode(commonCode: string): Observable<Common[]> {
    return this.commonService.getAll(commonCode).pipe(
      map((res: any) => res.data),
      catchError(() => {
        this.toastService.showError('Lấy danh sách thất bại!');
        return of([]);
      }),
    );
  }

  onTypeChange($event: Event) {
    this.selectedType = ($event.target as HTMLSelectElement).value;
    if (this.selectedType == 'CKH') {
      this.formTransaction.get('entryTypeCode')?.enable();
    } else {
      this.formTransaction.get('entryTypeCode')?.disable();
      this.formTransaction.get('entryTypeCode')?.setValue('');
    }
  }

  changeSelect(data: any) {
    this.facInfAcctService
      .getByAccNo(data.value)
      .pipe(takeUntil(this.destroyed$))
      .subscribe((res) => {
        if (!res.data) return;

        this.dataTable[data.index] = {
          ...this.dataTable[data.index],
          accClassCode: res.data.accClassCode,
          accName: res.data.accName,
          balAvailable: res.data.balAvailable,
          balActual: res.data.balActual,
        };
        this.dataTable = [...this.dataTable];
        this.getAccCoaMap(this.resourceCode, res.data.accClassCode);
      });
  }

  getAccNos(orgCode: string) {
    this.facInfAcctService
      .getAllByOrgCode(orgCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.accNos = res.data.map((row: any) => ({
            ...row,
            code: row.accNo,
            name: row.accNo,
          }));
          for (const row of this.dataTable) {
            row.accNos = this.accNos;
          }
        },
      });
  }

  onAdd() {
    this.dataTable = [...this.dataTable, { commons: this.commons, accNos: this.accNos }];
    this.formState.tableData = [...this.dataTable];
  }
  deleteRow(row: any) {
    // Nếu chỉ còn 1 hàng thì không cho xóa
    if (this.dataTable.length === 1) {
      return;
    }

    if (row.id) {
      // Nếu có id → xóa tất cả hàng có cùng id
      this.dataTable = this.dataTable.filter((item) => item.id !== row.id);
    } else {
      // Nếu id null → chỉ xóa đúng hàng đó (tham chiếu)
      const index = this.dataTable.indexOf(row);
      if (index > -1) {
        this.dataTable.splice(index, 1);
        // Gán lại mảng để Angular nhận biết thay đổi
        this.dataTable = [...this.dataTable];
        this.formState.tableData = [...this.dataTable];
      }
    }
    this.changeInput();
  }

  changeInput() {
    const totalDebit = this.dataTable
      .filter((item) => item.entryType === 'D')
      .reduce((sum, item) => sum + (Number(item.lineForeignAmt) || 0), 0);

    const totalCredit = this.dataTable
      .filter((item) => item.entryType === 'C')
      .reduce((sum, item) => sum + (Number(item.lineForeignAmt) || 0), 0);

    this.formTransaction.get('totalForeignAmt')?.setValue(totalDebit);
    this.formTransaction.get('totalForeignAmt1')?.setValue(totalCredit);
    this.formState.tableData = [...this.dataTable];
    this.cdr.detectChanges();
  }

  accCoaMapByClassCode: Record<string, string> = {};

  getAccCoaMap(orgCode: string, accClassCode: string) {
    this.accCoaService
      .getByOrgAndAccClassCode(orgCode, accClassCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.facCoaMap = res.data;

          if (this.facCoaMap?.accCoaCode) {
            this.accCoaMapByClassCode[accClassCode] = this.facCoaMap.accCoaCode;
            this.formState.accCoaMapByClassCode[accClassCode] = this.facCoaMap.accCoaCode;
          }
        },
      });
  }
  dateToLocalDateTime(value: Date | string | null | undefined): string {
    if (!value) return '';

    let date: Date;

    if (value instanceof Date) {
      date = value;
    } else {
      date = new Date(value);
    }

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}T00:00:00`;
  }

  onSave(taskProcessFiles: ProcessFileDto[]): boolean {
    if (this.formControl.invalid || this.formTransaction.invalid || this.formObject.invalid) {
      this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.formTransaction.markAllAsTouched();
      this.formObject.markAllAsTouched();
      this.formControl.markAllAsTouched();
      return false;
    }

    const businessStatus = 'ACTIVE';
    const currencyCode = 'VND';

    this.facTxnAcctEntry = this.formTransaction.value;
    this.facTxnAcctEntry.entryForeignAmt = this.formTransaction.get('totalForeignAmt')?.value;
    this.facTxnAcct = this.formTransaction.value;
    const totalBaseAmt = this.facTxnAcctEntry.entryForeignAmt;
    const totalForeignAmt = totalBaseAmt;

    const rawTxnDate = this.formTransaction.get('txnDate')?.value;

    let txnDate: Date | null = null;

    if (rawTxnDate) {
      const [dd, mm, yyyy] = rawTxnDate.split('/');
      txnDate = new Date(
        new Date(`${yyyy}-${mm}-${dd}T00:00:00`).setDate(
          new Date(`${yyyy}-${mm}-${dd}T00:00:00`).getDate() + 1,
        ),
      );
    }

    const txnTime: Date = this.formControl.get('txnTime')?.value;

    this.facTxnAcct = {
      ...this.facTxnAcct,
      ...this.formControl.value,
      ...this.formObject.value,
      txnDate,
      businessStatus,
      currencyCode,
      totalBaseAmt,
      totalForeignAmt,
      orgCode: this.resourceCode,
      txnTime: this.dateToLocalDateTime(txnTime),
    };

    this.facTxnAcctEntry = {
      ...this.facTxnAcctEntry,
      ...this.formObject.value,
      ...this.formControl.value,
      txnDate,
      businessStatus,
      currencyCode,
      entryBaseAmt: totalBaseAmt,
      entryContent: this.facTxnAcct.txnContent,
      orgCode: this.resourceCode,
      ...(this.selectedType && this.selectedType !== 'CKH' && { entryTypeCode: 'CTNB' }),
    };

    this.facTxnAcctEntryDtl = this.dataTable
      .filter((item) => Object.keys(item).length > 0)
      .map((item) => ({
        id: item.id,
        entryType: item.entryType,
        lineForeignAmt: item.lineForeignAmt,
        accNo: item.accNo,
        businessStatus,
        currencyCode,
        accClassCode: item.accClassCode,
        orgCode: this.resourceCode,
      }));

    this.facTxnAcctEntryDtl = this.facTxnAcctEntryDtl.map((item) => ({
      ...item,
      ...this.formControl.value,
      businessStatus,
      currencyCode,
      txnDate,
      accCoaCode: item.accClassCode
        ? this.accCoaMapByClassCode[item.accClassCode] || 'null'
        : 'null',
      lineBaseAmt: item.lineForeignAmt,
      orgCode: this.resourceCode,
    }));

    this.doubleEntryAcct.facTxnAcctDTO = this.facTxnAcct;
    this.doubleEntryAcct.facTxnAcctEntryDto = this.facTxnAcctEntry;
    this.doubleEntryAcct.facTxnAcctEntryDtlDtos = this.facTxnAcctEntryDtl;

    if (!this.checkAcct(this.doubleEntryAcct)) return false;
    if (this.action != 'EDIT') {
      this.startProcess(this.doubleEntryAcct, taskProcessFiles);
    }
    return true;
  }

  startProcess(data: any, taskProcessFiles: ProcessFileDto[]) {
    this.bpmActions.saveProcess({
      businessData: data,
      taskProcessFiles: taskProcessFiles,
      service: this.doubleEntryAcctService,
      redirectPath: '/bpm/transaction-inbox',
      processDefinitionKey: 'FAC.202.01',
    });
  }

  getDetailDoubleEntryAcct(taskId?: string) {
    this.doubleEntryAcctService
      .getDetail(taskId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.doubleEntryAcct = res.data.businessData;
          this.doubleEntryAcctDetail = res.data;
          this.viewLoaded.emit(res.data);
          this.formObject.patchValue(this.doubleEntryAcct.facTxnAcctDTO ?? {});
          const dto = this.doubleEntryAcct.facTxnAcctDTO;

          this.formObject.patchValue({
            ...dto,
            issueDate: this.formatDateText(dto?.issueDate),
            txnDate: this.formatDateText(dto?.txnDate),
          });
          this.formTransaction.patchValue(this.doubleEntryAcct.facTxnAcctDTO ?? {});
          this.formTransaction
            .get('totalForeignAmt1')
            ?.setValue(this.doubleEntryAcct.facTxnAcctDTO?.totalForeignAmt);
          this.formTransaction.patchValue(this.doubleEntryAcct.facTxnAcctEntryDto ?? {});
          this.formObject.patchValue(this.doubleEntryAcct.facTxnAcctEntryDto ?? {});
          this.dataTable = this.doubleEntryAcct.facTxnAcctEntryDtlDtos ?? [];
          this.formTransaction.get('txnDate')?.setValue(this.formatDateDisplay(dto?.txnDate));

          for (const item of this.dataTable) {
            item.commons = this.commons;
            item.accNos = this.accNos;
          }
          this.formState.tableData = [...this.dataTable];
        },
      });
  }

  formatDateDisplay(value?: string | Date | null): string {
    if (!value) return '';

    const d = new Date(value);

    if (Number.isNaN(d.getTime())) {
      return '';
    }

    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();

    return `${dd}/${mm}/${yyyy}`;
  }

  getAllFile(processTypeCode: string) {
    this.processFileService
      .getAll(processTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {},
      });
  }

  onView() {
    this.formState.isViewMode = true;
    this.getDetailDoubleEntryAcct(this.taskId);
    this.disableAll();
  }

  private disableAll() {
    this.formTransaction.disable({ emitEvent: false });
    this.formObject.disable({ emitEvent: false });
    this.formControl.disable({ emitEvent: false });

    for (const col of this.columns) {
      col.disabled = true;
    }
    this.formState.columns = this.columns;
  }

  private formatDateText(value: Date | string | null | undefined): string | null {
    if (!value) return null;

    const d = new Date(value);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd}`;
  }

  checkAcct(data: DoubleEntryAcct): boolean {
    let creditCount = 0;
    let debitCount = 0;

    for (const item of data.facTxnAcctEntryDtlDtos ?? []) {
      if (item.entryType === 'CREDIT') {
        creditCount++;
      } else if (item.entryType === 'DEBIT') {
        debitCount++;
      }
    }

    if (creditCount >= 2 && debitCount > 1) {
      this.toastService.showWarning('Chỉ cho phép hạch toán 1 nợ - nhiều có hoặc 1 có - nhiều nợ');
      return false;
    }

    if (debitCount >= 2 && creditCount > 1) {
      this.toastService.showWarning('Chỉ cho phép hạch toán 1 nợ - nhiều có hoặc 1 có - nhiều nợ');
      return false;
    }

    if (
      data.facTxnAcctEntryDto?.entryForeignAmt !==
      this.formTransaction.get('totalForeignAmt1')?.value
    ) {
      this.toastService.showWarning('Tổng phát sinh nợ và Tổng phát sinh có đang không bằng nhau');
      return false;
    }

    return true;
  }
}
