import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActionTbfeConfig, BtnComponent, ColumnsTbfeConfig, ConfirmDialogComponent, FormFieldComponent, MODAL_SIZE, TbFeComponent, TbfeConfig } from '@epas/core';
import { LoanPurposeComponent } from '../../../popups/loan-purpose/loan-purpose.component';
import { LoanProductComponent } from '../../../popups/loan-product/loan-product.component';
import { Common } from '@/interfaces/common.interface';

@Component({
  selector: 'app-loan-request-data',
  imports: [
    TbFeComponent,
    ReactiveFormsModule,
    FormFieldComponent,
    BtnComponent
  ],
  templateUrl: './loan-request-data.component.html',
  styleUrl: './loan-request-data.component.scss',
})
export class LoanRequestDataComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  readonly fb = inject(FormBuilder);

  title: string = 'Tư liệu sản xuất kinh doanh';
  requestDataForm!: FormGroup;

  listLoanDuration: Common[] = [
    { commonCode: 'D01', commonName: 'Tháng' },
    { commonCode: 'D02', commonName: 'Quý' },
    { commonCode: 'D03', commonName: 'Năm' }
  ];

  listInterestPeriod: Common[] = [
    { commonCode: 'I01', commonName: 'Hàng tháng' },
    { commonCode: 'I02', commonName: 'Hàng quý' },
    { commonCode: 'I03', commonName: 'Hàng năm' }
  ];

  tbConfig: TbfeConfig = {
    sort: false,
    paginator: false,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: false,
    viewColumn: false,
    showHeader: false,
    stt: true
  };

  isLoading: boolean = false;
  dataTable: any[] = [];
  loanProductData: string = '';

  actions: ActionTbfeConfig[] = [
    {
      type: 'add',
      onClick: () => this.onAdd(),
    },
    {
      type: 'delete',
      onClick: (row: any) => {
        this.openConfirmDelete(row);
      },
    },
  ];

  columns: ColumnsTbfeConfig[] = [
    {
      key: 'assetType',
      label: 'Tư liệu sản xuất & lao động',
      type: 'select',
      selectOptions: [
        { value: 'LAND', label: 'Đất canh tác' },
        { value: 'MACHINE', label: 'Máy móc thiết bị' },
        { value: 'LIVESTOCK', label: 'Gia súc, gia cầm' },
        { value: 'WORKER', label: 'Lao động thuê' },
        { value: 'RAW_MATERIAL', label: 'Nguyên vật liệu' },
      ],
    },
    { key: 'unit', label: 'Đơn vị tính', type: 'input', typeInput: 'text' },
    { key: 'unitPrice', label: 'Đơn giá', type: 'input', typeInput: 'number' },
    { key: 'quantity', label: 'Số lượng / Sản lượng', type: 'input', typeInput: 'number' },
    { key: 'amount', label: 'Thành tiền' },
  ];

  getControl(controlName: string): FormControl {
    return this.requestDataForm.get(controlName) as FormControl;
  }

  initForm() {
    this.requestDataForm = this.fb.group({
      loanAmount: [''],           // Số vốn đề nghị vay
      ownCapital: [''],           // Vốn tự có

      loanDurationValue: [''],    // Thời gian vay (số)
      loanDurationUnit: [''],     // Đơn vị thời gian vay

      loanFromDate: [''],         // Thời gian vay từ
      loanToDate: [''],           // Thời gian vay đến

      interestRate: [''],         // Lãi suất
      interestPeriod: [''],       // Định kỳ trả lãi
      principalPeriod: [''],      // Định kỳ trả gốc

      disbursementSchedule: [''], // Lịch giải ngân

      loanProduct: [''],          // Sản phẩm cho vay
      loanPurposeName: [''],
      loanPurpose: ['']       // Mục đích vay vốn
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.dataTable = [
      {
        assetType: 'LAND',
        unit: 'm²',
        unitPrice: 50000,
        quantity: 1000,
        amount: 50000000,
      },
      {
        assetType: 'MACHINE',
        unit: 'Bộ',
        unitPrice: 15000000,
        quantity: 2,
        amount: 30000000,
      },
      {
        assetType: 'LIVESTOCK',
        unit: 'Con',
        unitPrice: 3000000,
        quantity: 10,
        amount: 30000000,
      },
      {
        assetType: 'WORKER',
        unit: 'Người',
        unitPrice: 7000000,
        quantity: 3,
        amount: 21000000,
      },
    ];
  }

  onAdd() {
    const newRow = {
      assetType: '',
      unit: '',
      unitPrice: 0,
      quantity: 0,
      amount: 0,
    };
    this.dataTable = [...this.dataTable, newRow];
  }

  openConfirmDelete(row: any) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        this.dataTable = this.dataTable.filter(item => item !== row);
      }
    });
  }

  chooseLoanProduct() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(LoanProductComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.requestDataForm.get('loanProduct')?.setValue(res.productCode);
          this.loanProductData = res.productName;
        }
      },
    });
  }

  chooseLoanPurpose() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(LoanPurposeComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.requestDataForm.get('loanPurpose')?.setValue(res.accNumber);
          this.requestDataForm.get('loanPurposeName')?.setValue(res.accName);
        }
      },
    });
  }

}
