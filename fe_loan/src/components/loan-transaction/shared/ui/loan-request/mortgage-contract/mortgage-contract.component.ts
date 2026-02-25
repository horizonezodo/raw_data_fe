import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TbFeComponent, FormFieldComponent, TbfeConfig, ActionTbfeConfig, ColumnsTbfeConfig, ConfirmDialogComponent, MODAL_SIZE, BtnComponent, Action } from '@epas/core';
import { SecuredAssetsComponent } from '../../popups/secured-assets/secured-assets.component';
import { NumberFormatDirective } from "@/components/interest-process/shared/directive/number-format-directive.directive";

@Component({
  selector: 'app-mortgage-contract',
  imports: [
    TbFeComponent,
    ReactiveFormsModule,
    FormFieldComponent,
    BtnComponent,
    NumberFormatDirective
  ],
  standalone: true,
  templateUrl: './mortgage-contract.component.html',
  styleUrl: './mortgage-contract.component.scss',
})
export class MortgageContractComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  readonly fb = inject(FormBuilder);

  title: string = 'Thông tin tài sản bảo đảm';
  formData!: FormGroup;
  totalAssetValue = 0;
  isResult: boolean = false;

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

  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: any) => this.editRow(row),
    },
    {
      type: 'delete',
      onClick: (row: any) => {
        this.openConfirmDelete(row);
      },
    },
  ];

  columns: ColumnsTbfeConfig[] = [
    { key: 'assetCode', label: 'Mã tài sản' },
    { key: 'assetType', label: 'Loại tài sản' },
    { key: 'assetName', label: 'Tên tài sản' },
    { key: 'quantity', label: 'Số lượng' },
    { key: 'unit', label: 'Đơn vị' },
    { key: 'unitPrice', label: 'Đơn giá' },
    { key: 'amount', label: 'Giá trị tài sản' },
  ];

  getControl(controlName: string): FormControl {
    return this.formData.get(controlName) as FormControl;
  }

  initForm() {
    this.formData = this.fb.group({
      mortgageContractNo: [''], // Số hợp đồng thế chấp
      contractDate: [''],       // Ngày lập HĐTC
      expireDate: [''],         // Ngày hết hiệu lực
      description: [''],
      totalAssetValue: [{ value: '', disabled: true }]        // Mô tả hợp đồng
    });
  }

  ngOnInit(): void {
    this.initForm();

    this.dataTable = [
      {
        assetCode: 'TS001',
        assetType: 'Bất động sản',
        assetName: 'Đất thổ cư',
        quantity: 1000,
        unit: 'm²',
        unitPrice: 50000,
        amount: 1000 * 50000,
      },
      {
        assetCode: 'TS002',
        assetType: 'Máy móc',
        assetName: 'Máy cày',
        quantity: 2,
        unit: 'Bộ',
        unitPrice: 15000000,
        amount: 2 * 15000000,
      },
      {
        assetCode: 'TS003',
        assetType: 'Chăn nuôi',
        assetName: 'Bò thịt',
        quantity: 10,
        unit: 'Con',
        unitPrice: 3000000,
        amount: 10 * 3000000,
      },
    ];

    this.reCalcTotal();
  }

  calcAmount(row: any) {
    row.amount = (row.quantity || 0) * (row.unitPrice || 0);
  }

  reCalcTotal() {
    this.totalAssetValue = this.dataTable.reduce((sum, item) => sum + (item.amount || 0), 0);
    this.formData.get('totalAssetValue')?.setValue(this.totalAssetValue);
  }

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  editRow(data: any) {
    this.openModal(data, Action.EDIT);
  }

  openModal(data: any, action?: string) {
    const dialogRef = this.dialog.open(SecuredAssetsComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.EXTRA_LARGE,
      autoFocus: false,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          if (action === Action.ADD) {
            // thêm mới
            this.dataTable = [data, ...this.dataTable];
          }

          if (action === Action.EDIT) {
            // cập nhật
            const index = this.dataTable.findIndex(
              item => item.id === data.id // đổi id theo key của bạn
            );

            if (index !== -1) {
              this.dataTable[index] = data;
              this.dataTable = [...this.dataTable]; // trigger change detection
            }
          }
        }
      },
    });
  }

  openConfirmDelete(row: any) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        const index = this.dataTable.indexOf(row);
        if (index > -1) {
          this.dataTable.splice(index, 1);
          this.dataTable = [...this.dataTable];
          this.reCalcTotal();
        }
      }
    });
  }
}
