import { Component, DestroyRef, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import {
  BtnComponent,
  ColumnsTbInput,
  FormFieldComponent,
  InputTableConfigComponent,
  MODAL_SIZE,
  ProcessFileDto,
  TbIpConfig,
  ToastService,
} from '@epas/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonService } from '@/services/common.service';
import { Common } from '@/interfaces/common.interface';
import { MatDialog } from '@angular/material/dialog';
import { AccountEntryService } from '@/services/account-entry.service';
import { CtgCfgAccClassService } from '@/services/ctg-cfg-acc-class.service';
import { FacInfAccService } from '@/services/fac-inf-acc.service';
import { AccountingInfoDTO } from '@/interfaces/account-entry-process.interface';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { EntryTypeCodePopupComponent } from '@/components/single-entry-acct/shared/ui/transaction-info/entry-type-code-popup/entry-type-code-popup.component';
import { TxnCodePopupComponent } from '@/components/single-entry-acct/shared/ui/transaction-info/txn-code-popup/txn-code-popup.component';
import { RequestMapperService } from '@/components/single-entry-acct/shared/services/request-mapper.service';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
} from '@angular/material/expansion';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'transaction-info',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    FormFieldComponent,
    BtnComponent,
    InputTableConfigComponent,
    MatAccordion,
    MatExpansionPanel,
    MatExpansionPanelHeader,
  ],
  templateUrl: './transaction-info.component.html',
  styleUrls: [],
  standalone: true,
})
export class TransactionInfoComponent implements OnInit {
  private readonly commonService = inject(CommonService);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly accountEntryService = inject(AccountEntryService);
  private readonly accClassService = inject(CtgCfgAccClassService);
  private readonly facInfAccService = inject(FacInfAccService);
  private readonly destroyRef = inject(DestroyRef);
  titleTransaction = 'Thông tin giao dịch';
  titleObject = 'Thông tin đối tượng';
  titleAccounting = 'Thông tin hạch toán kế toán';
  titleControl = 'Thông tin kiểm soát';
  @Input() formGroup!: FormGroup;
  listVoucherTypeCode: Common[] = [];
  listEntryTypeCode: Common[] = [];
  listObjectType = [
    { label: 'Nhân viên', value: 'EMPL' },
    { label: 'Khách hàng', value: 'CUST' },
  ];
  entryTypeCode: string | undefined = '';
  selectedType = '';
  entryTypeName: string | undefined = '';
  rows: any[] = [
    { entryType: 'DEBIT', entryName: 'Dòng Nợ' },
    { entryType: 'CREDIT', entryName: 'Dòng Có' },
  ];

  @Input() action: 'approve' | 'edit' | 'init' = 'init';

  columns: ColumnsTbInput[] = [
    {
      key: 'entryType',
      label: 'Ghi nhận',
      type: 'select',
      disabled: (rowValue: any) => {
        return rowValue?.entryType === 'DEBIT' || rowValue?.entryType === 'CREDIT';
      },
      options: [
        {
          value: 'DEBIT',
          label: 'Nợ',
        },
        {
          value: 'CREDIT',
          label: 'Có',
        },
      ],
    },
    {
      key: 'accClassCode',
      label: 'Mã phân loại',
      type: 'select',
      dependOn: 'entryType',
      loadOptions: (row: any): Observable<any[]> | any[] => {
        if (!row?.entryType) {
          return [];
        }
        return this.getAccClassCode(this.entryTypeCodeSelected, row.entryType);
      },
    },

    {
      key: 'accNo',
      label: 'Số tài khoản',
      type: 'select',
      dependOn: 'accClassCode',
      loadOptions: (row: any): Observable<any[]> | any[] => {
        if (!row?.accClassCode) {
          return [];
        }
        return this.getAccNo(row.accClassCode, this.orgCodeSelected);
      },
    },
    {
      key: 'lineForeignAmt',
      label: 'Số tiền phát sinh',
      type: 'number',
      disabled: true,
    },
    {
      key: 'balActual',
      label: 'Số dư khả dụng',
      type: 'number',
      disabled: true,
    },
    {
      key: 'balAvailable',
      label: 'Số dư thực tế',
      type: 'number',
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

  orgCodeSelected = '';
  entryTypeCodeSelected = '';
  @Input() type!: string;
  @Input() taskProcessFiles: ProcessFileDto[] = [];
  @Output() taskProcessFilesChange = new EventEmitter<ProcessFileDto[]>();
  @Input() accountingInfo!: AccountingInfoDTO[];
  @Output() dataRow: any[] = [];
  private accountingInfoDataList: AccountingInfoDTO[] = [];

  @Input()
  set accountingInfoData(value: AccountingInfoDTO[]) {
    if (value.length > 0) this.rows = [...value];
    this.accountingInfoDataList = value ?? [];
  }

  get accountingInfoData(): AccountingInfoDTO[] {
    return this.accountingInfoDataList;
  }

  constructor() {}

  private readonly store = inject(RequestMapperService);

  ngOnInit(): void {
    const savedData = this.requestMapperService.inputTableData();

    if (savedData && savedData.length > 0) {
      this.rows = [...savedData];
    } else {
      const storeData = this.store.inputTableData();
      this.rows = storeData?.length > 0 ? [...storeData] : [
        { entryType: 'DEBIT', entryName: 'Dòng Nợ' },
        { entryType: 'CREDIT', entryName: 'Dòng Có' },
      ];
      this.requestMapperService.setRows(this.rows);
    }

    this.formGroup.get('voucherTypeCode')?.valueChanges.subscribe((value) => {
      this.onTypeChange(value);
      this.getNameByTypeCode('CM132');
    });

    this.orgCodeSelected = this.formGroup.get('orgCode')?.value;
    this.formGroup.get('entryTypeCode')?.valueChanges.subscribe((value) => {
      this.entryTypeCodeSelected = value;
    });

    this.getNameByTypeCode('CM131');

    if (this.action === 'approve') {
      this.formGroup?.disable();
    }

    this.formGroup.get('orgCode')?.disable();
    this.formGroup.get('status')?.disable();
    this.formGroup.get('txnTime')?.disable();
    this.formGroup.get('username')?.disable();

    this.formGroup
      .get('entryForeignAmt')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((val) => {
        this.rows = this.rows.map((row) => ({ ...row, lineForeignAmt: this.formatBal(val || 0) }));
      });
  }

  onTypeChange(value: string) {
    this.selectedType = value;
  }

  private readonly requestMapperService = inject(RequestMapperService);

  getRows() {
    return this.rows;
  }

  onTableUpdate() {
    const data = this.getRows();
    this.requestMapperService.setRows(data);
  }

  openModelEntryType() {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(EntryTypeCodePopupComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.formGroup.patchValue({ entryTypeCode: res.commonCode });
          this.entryTypeName = res.commonName;
        }
      },
    });
  }

  openModelTxnCode() {
    const value = this.formGroup.get('objectTypeCode')?.value;

    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(TxnCodePopupComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
      data: {
        value: value,
      },
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.formGroup.patchValue({
            objectTxnCode: res.code,
            objectTxnName: res.name,
            identificationId: res.identificationId,
            issueDate: res.issueDate,
            issuePlace: res.issuePlace,
            address: res.address,
          });
        }
      },
    });
  }

  getNameByTypeCode(commonTypeCode: string) {
    this.commonService.getAll(commonTypeCode).subscribe({
      next: (res: any) => {
        if (commonTypeCode == 'CM131') {
          this.listVoucherTypeCode = res.data;
        } else if (commonTypeCode == 'CM132') {
          this.listEntryTypeCode = res.data;
        }
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
      },
    });
  }

  getAccClassCode(entryTypeCode?: string, entryType?: string): Observable<any[]> {
    return this.accountEntryService.getAccClassCode(entryTypeCode, entryType).pipe(
      switchMap((res: any) => {
        if (res && res.data.length > 0) {
          return of(res.data); // Trả về data chính luôn
        }
        return this.accClassService.getAll().pipe(map((allRes: any) => allRes.data || []));
      }),
      // Map lại format label/value cho đồng nhất nếu cần
      map((data) =>
        data.map((item: { accClassCode: any }) => ({
          label: item.accClassCode,
          value: item.accClassCode,
        })),
      ),
      catchError(() => {
        this.toastService.showError('Lấy danh sách thất bại!');
        return of([]);
      }),
    );
  }

  getAccNo(accClassCode?: string, orgCode?: string): Observable<any[]> {
    return this.facInfAccService.getAccNo(accClassCode, orgCode).pipe(
      map((res: any) => {
        return res.data || [];
      }),
      map((data) =>
        data.map((item: any) => ({
          label: item,
          value: item,
        })),
      ),
      catchError(() => {
        this.toastService.showError('Lấy danh sách thất bại!');

        return of([]);
      }),
    );
  }

  getBalanceByAccNo(accNo: string, index: number) {
    this.facInfAccService.getAllByAccNo(accNo).subscribe({
      next: (res: any) => {
        if (res.data) {
          this.rows[index].balAvailable = this.formatBal(res.data.balAvailable);
          this.rows[index].balActual = this.formatBal(res.data.balActual);
          this.rows = [...this.rows];
        }
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
      },
    });
  }

  onTableChange(rows: any[]) {
    const updatedRows = rows.map((r, index) => ({
      ...r,
      idDtl: this.accountingInfoDataList[index]?.idDtl ?? null,
      balAvailable: r.balAvailable ?? this.rows[index]?.balAvailable,
      balActual: r.balActual ?? this.rows[index]?.balActual,
    }));

    for (const [index, element] of rows.entries()) {
      const currentAccNo = element.accNo;
      this.getBalanceByAccNo(currentAccNo, index);
    }
    this.rows = updatedRows;

    this.onTableUpdate();
  }

  onView(action: 'approve' | 'edit' | 'init') {
    return action === 'approve';
  }

  onObjectTypeChange() {
    this.formGroup.patchValue({
      objectTxnCode: '',
      objectTxnName: '',
      identificationId: '',
      issueDate: '',
      issuePlace: '',
      address: '',
    });
  }

  formatBal(value: any): string {
    if (value === 0 || value === '0') return '0';
    if (!value) return '';
    return value.toString().replaceAll(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  onBalInput(event: any): void {
    const input = event.target as HTMLInputElement;
    const rawValue = input.value.replaceAll('.', '');

    if (rawValue === '') {
      this.formGroup.get('totalForeignAmt')?.setValue(null);
      return;
    }

    const numberValue = Number(rawValue);
    if (Number.isNaN(numberValue)) {
      input.value = this.formatBal(this.formGroup.get('totalForeignAmt')?.value);
    } else {
      this.formGroup.get('totalForeignAmt')?.setValue(numberValue);
      input.value = this.formatBal(numberValue);
    }
  }
}
