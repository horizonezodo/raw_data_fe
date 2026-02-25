import { SheetProcessStateService } from '@/components/sheet-import-export-proocess/shared/service/sheet-process-state.service';
import { CommonService } from '@/services/common.service';
import { FacInfAccService } from '@/services/fac-inf-acc.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, Input, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  formatDateForJava,
  formatDateTimeForJava,
  reformatDateForDisplay,
} from '@/components/sheet-import-export-proocess/shared/utils/format-date.utils';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
} from '@angular/material/expansion';
import {
  Action,
  ColumnsTbInput,
  FormFieldComponent,
  InputTableConfigComponent,
  MODAL_SIZE,
  ProcessFileDto,
  TbIpConfig,
  ToastService,
} from '@epas/core';
import { finalize, map, Observable, tap } from 'rxjs';
import { SelectedPopupComponent } from './selected-popup/selected-popup.component';

@Component({
  standalone: true,
  selector: 'entry-information',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    FormFieldComponent,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
    InputTableConfigComponent,
  ],
  templateUrl: './entry-infomation.component.html',
})
export class EntryInfomationComponent implements OnInit {
  @Input() isView = false;
  @Input() mode: string = 'INIT';
  @Input() taskProcessFiles: ProcessFileDto[] = [];

  private readonly fb = inject(FormBuilder);
  private readonly commonService = inject(CommonService);
  private readonly facInfAccService = inject(FacInfAccService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);
  private readonly stateService = inject(SheetProcessStateService, { optional: true });

  formTransaction!: FormGroup;

  titleTransaction = 'Thông tin giao dịch';
  titleControl = 'Thông tin kiểm soát';
  titleObject = 'Thông tin đối tượng';
  titleAccounting = 'Thông tin hạch toán kế toán';

  listVoucherTypeCode: any[] = [];

  listObjectType: any[] = [
    { value: 'EMPL', label: 'Nhân viên' },
    { value: 'CUST', label: 'Khách hàng' },
  ];

  listCtgCfgAccClass: string[] = [];
  listAccNo: any[] = [];

  selectedType: string = '';
  private orgCodeValue: string = '';

  rows: any[] = [];
  config: TbIpConfig = {
    paginator: false,
    search: false,
    stt: true,
    showHeader: false,
    showTotalRecord: false,
    minRows: 1,
  };

  columns: ColumnsTbInput[] = [
    {
      key: 'accClassCode',
      label: 'Mã phân loại',
      type: 'select',
      loadOptions: (row: any): Observable<any[]> | any[] => {
        return this.loadAccClasses();
      },
    },
    {
      key: 'accNo',
      label: 'Số tài khoản',
      type: 'select',
      dependOn: 'accClassCode',
      loadOptions: (row: any): Observable<any[]> | any[] => {
        if (!row?.accClassCode) return [];
        return this.loadAccounts(row.accClassCode);
      },
    },
    {
      key: 'entryType',
      label: 'Ghi nhận',
      type: 'select',
      disabled: true,
      options: [
        { value: 'D', label: 'Nợ' },
        { value: 'C', label: 'Có' },
      ],
    },
    {
      key: 'lineForeignAmt',
      label: 'Số tiền phát sinh',
      type: 'text',
      disabled: true,
      formatter: (value: any) => this.formatBal(value),
    },
    {
      key: 'balAvailable',
      label: 'Số dư khả dụng',
      type: 'text',
      disabled: true,
      formatter: (value: any) => this.formatBal(value),
    },
    {
      key: 'balActual',
      label: 'Số dư thực tế',
      type: 'text',
      disabled: true,
      formatter: (value: any) => this.formatBal(value),
    },
  ];

  ngOnInit(): void {
    this.initForm();
    this.getVoucherTypes();
    this.loadAccClasses().subscribe();

    this.stateService?.register({
      getData: () => this.getFormData(),
      setData: (data) => this.setData(data),
    });

    // Khôi phục dữ liệu nếu đã có trong service (trường hợp chuyển tab quay lại)
    const savedData = (this.stateService as any)?.data;
    if (savedData) {
      this.setData(savedData);
    }

    this.destroyRef.onDestroy(() => {
      // Lưu lại trạng thái hiện tại vào service trước khi hủy component
      const currentData = this.getFormData(true);
      if (currentData) this.stateService?.setData(currentData);
      this.stateService?.unregister();
    });
  }

  private getUserInfo() {
    const logInfoStr = localStorage.getItem('login_info');
    const logInfo = logInfoStr ? JSON.parse(logInfoStr) : null;
    return {
      username: logInfo?.username || '',
      orgName: logInfo?.resource?.resourceName || '',
      orgCode: logInfo?.resource?.resourceCode || '',
    };
  }

  initForm() {
    const { username, orgName, orgCode } = this.getUserInfo();
    this.orgCodeValue = orgCode;

    this.formTransaction = this.fb.group({
      voucherTypeCode: ['', Validators.required],
      totalForeignAmt: ['', Validators.required],
      txnDate: [{ value: new Date().toLocaleDateString('vi-VN'), disabled: true }],
      txnContent: [''],

      orgCode: [{ value: orgName, disabled: true }],
      status: [{ value: 'Nhập chờ duyệt', disabled: true }],
      txnTime: [{ value: new Date().toLocaleString('vi-VN'), disabled: true }],
      username: [{ value: username, disabled: true }],

      objectTypeCode: ['', Validators.required],
      objectTxnCode: [''],
      objectTxnName: ['', Validators.required],
      identificationID: ['', Validators.required],
      issueDate: ['', Validators.required],
      issuePlace: ['', Validators.required],
      address: ['', Validators.required],
    });

    this.formTransaction
      .get('totalForeignAmt')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((val) => {
        this.rows = this.rows.map((row) => ({ ...row, lineForeignAmt: this.formatBal(val || 0) }));
      });
  }

  getVoucherTypes() {
    const params = ['CM131.004', 'CM131.005'];
    this.commonService
      .getList(params)
      .pipe(
        finalize(() => {
          this.cdr.detectChanges();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          this.listVoucherTypeCode = res.data;
        },
        error: () => {
          this.listVoucherTypeCode = [];
        },
      });
  }

  loadAccClasses() {
    return this.facInfAccService.getAccClasses().pipe(
      tap((res) => {
        this.listCtgCfgAccClass = res;
        this.cdr.detectChanges();
      }),
      map((res: any[]) => res.map((item) => ({ value: item, label: item }))),
    );
  }

  loadAccounts(accClassCode: string, orgCode?: string) {
    const org = orgCode || this.orgCodeValue;
    return this.facInfAccService.getAccounts(accClassCode, org).pipe(
      tap((res) => {
        this.listAccNo = res;
        this.cdr.detectChanges();
      }),
      map((res: any[]) => res.map((item) => ({ value: item.accNo, label: item.accNo }))),
    );
  }

  onTableChange(data: any[]) {
    this.rows = data.map((row) => {
      if (row.accNo) {
        const account = this.listAccNo.find((a) => a.accNo === row.accNo);
        if (account) {
          return {
            ...row,
            balAvailable: this.formatBal(account.balAvailable),
            balActual: this.formatBal(account.balActual),
          };
        }
      }
      return row;
    });
  }

  onTypeChange(event: any) {
    const voucherType = this.formTransaction.get('voucherTypeCode')?.value;
    this.selectedType = voucherType;
    this.formTransaction.get('entryTypeCode')?.setValue('');
    let entryType = '';
    if (voucherType === 'NNB') {
      entryType = 'D';
    } else if (voucherType === 'XNB') {
      entryType = 'C';
    }
    this.rows = this.rows.map((row) => ({ ...row, entryType }));
  }

  onObjectTypeChange() {
    this.formTransaction.patchValue({
      objectTxnCode: '',
      objectTxnName: '',
      identificationID: '',
      issueDate: '',
      issuePlace: '',
      address: '',
    });
  }

  openModelTxnCode() {
    const objectTypeCode = this.formTransaction.get('objectTypeCode')?.value;
    if (!objectTypeCode) {
      this.toastService.showWarning('Vui lòng chọn Loại đối tượng trước khi chọn người giao dịch.');
      return;
    }
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(SelectedPopupComponent, {
      data: {
        data: { value: objectTypeCode },
        action: Action.VIEW,
      },
      ...sizeModal,
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.formTransaction.patchValue({
            objectTxnCode: res.code,
            objectTxnName: res.name,
            identificationID: res.identificationId,
            issueDate: res.issueDate,
            issuePlace: res.issuePlace,
            address: res.address,
          });
        }
      },
    });
  }

  getFormData(skipValidation = false) {
    if (!skipValidation && this.formTransaction.invalid) {
      this.formTransaction.markAllAsTouched();
      this.toastService.showError('Vui lòng điền đầy đủ thông tin giao dịch bắt buộc');
      return null;
    }

    const trans = this.formTransaction.getRawValue();

    const accounts = this.rows.map((row) => ({
      ...row,
      lineForeignAmt: this.unformatBal(row.lineForeignAmt),
      balAvailable: this.unformatBal(row.balAvailable),
      balActual: this.unformatBal(row.balActual),
    }));

    if (!skipValidation && trans.voucherTypeCode === 'XNB') {
      const invalidRow = accounts.find((row) => (row.lineForeignAmt || 0) > (row.balActual || 0));
      if (invalidRow) {
        this.toastService.showWarning('Số tiền phát sinh đang vượt quá Số dư thực tế');
        return null;
      }
    }

    const params = {
      voucherTypeCode: trans.voucherTypeCode,
      totalForeignAmt: trans.totalForeignAmt,
      txnContent: trans.txnContent,
      orgCode: this.orgCodeValue,
      txnDate: formatDateForJava(trans.txnDate),
      txnTime: formatDateTimeForJava(new Date()),
      objectTypeCode: trans.objectTypeCode,
      objectTxnCode: trans.objectTxnCode,
      objectTxnName: trans.objectTxnName,
      identificationId: trans.identificationID,
      issueDate: formatDateForJava(trans.issueDate),
      issuePlace: trans.issuePlace,
      address: trans.address,
      accounts: accounts,
      attachments: [],
      task: {
        taskComment: '',
      },
    };
    return params;
  }

  setData(data: any) {
    if (!data) return;
    const { username } = this.getUserInfo();
    this.formTransaction.patchValue(
      {
        voucherTypeCode: data.voucherTypeCode,
        totalForeignAmt: data.totalForeignAmt,
        txnContent: data.txnContent,
        txnDate: reformatDateForDisplay(data.txnDate),
        objectTypeCode: data.objectTypeCode,
        objectTxnCode: data.objectTxnCode,
        objectTxnName: data.objectTxnName,
        identificationID: data.identificationId,
        issueDate: data.issueDate,
        issuePlace: data.issuePlace,
        address: data.address,
        orgCode: this.orgCodeValue,
        username: username,
        status: 'Nhập chờ duyệt',
        txnTime: data.txnTime,
      },
      { emitEvent: false },
    );

    if (data.accounts && data.accounts.length > 0) {
      this.rows = data.accounts.map((acc: any) => ({
        ...acc,
        lineForeignAmt: this.formatBal(acc.lineForeignAmt),
        balAvailable: this.formatBal(acc.balAvailable),
        balActual: this.formatBal(acc.balActual),
      }));
    }

    if (this.isView) {
      this.formTransaction.disable({ emitEvent: false });
    }
  }

  formatBal(value: any): string {
    if (value === 0 || value === '0') return '0';
    if (!value) return '';
    return value.toString().replaceAll(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  unformatBal(value: any): number {
    if (!value) return 0;
    if (typeof value === 'number') return value;
    return Number(value.toString().replaceAll('.', ''));
  }

  onBalInput(event: any): void {
    const input = event.target as HTMLInputElement;
    const rawValue = input.value.replaceAll('.', '');

    if (rawValue === '') {
      this.formTransaction.get('totalForeignAmt')?.setValue(null);
      return;
    }

    const numberValue = Number(rawValue);
    if (Number.isNaN(numberValue)) {
      input.value = this.formatBal(this.formTransaction.get('totalForeignAmt')?.value);
    } else {
      this.formTransaction.get('totalForeignAmt')?.setValue(numberValue);
      input.value = this.formatBal(numberValue);
    }
  }

  onIsPrimaryAccountChange(event: Event): void {
    const checked = (event?.target as HTMLInputElement).checked;
    this.formTransaction.get('isPrimaryAccount')?.setValue(checked ? 1 : 0);
  }
}
