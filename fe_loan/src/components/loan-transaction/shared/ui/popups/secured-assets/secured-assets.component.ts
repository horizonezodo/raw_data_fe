import { ChooseUserPopupComponent } from '@/components/disbursement/share/ui/popup/choose-user-popup/choose-user-popup.component';
import { NumberFormatDirective } from '@/components/interest-process/shared/directive/number-format-directive.directive';
import { Common } from '@/interfaces/common.interface';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { Action, BtnComponent, FormFieldComponent, MODAL_SIZE } from '@epas/core';

@Component({
  selector: 'app-secured-assets',
  imports: [
    FormFieldComponent,
    BtnComponent,
    ReactiveFormsModule,
    NumberFormatDirective,
    MatCheckboxModule
  ],
  templateUrl: './secured-assets.component.html',
  styleUrl: './secured-assets.component.scss',
})
export class SecuredAssetsComponent implements OnInit {
  readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);
  private readonly dialogRef = inject(MatDialogRef<SecuredAssetsComponent>);
  public data = inject(MAT_DIALOG_DATA);

  securedAssetsForm!: FormGroup;
  isView: boolean = false;
  isEdit: boolean = false;
  title: string = 'Thêm mới tài sản bảo đảm'

  listAssetType: Common[] = [
    { commonCode: 'LAND', commonName: 'Đất đai' },
    { commonCode: 'HOUSE', commonName: 'Nhà ở' },
    { commonCode: 'CAR', commonName: 'Ô tô' },
    { commonCode: 'MACHINE', commonName: 'Máy móc thiết bị' },
    { commonCode: 'OTHER', commonName: 'Tài sản khác' },
  ];

  constructor() {
    const { action, data } = this.data;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    if (this.isEdit || this.isView) {
      this.securedAssetsForm.patchValue(data);
    }
  }

  getControl(controlName: string): FormControl {
    return this.securedAssetsForm.get(controlName) as FormControl;
  }

  initForm() {
    this.securedAssetsForm = this.fb.group({
      assetCode: [''],      // Mã tài sản
      assetType: [''],      // Loại tài sản
      assetName: [''],      // Tên tài sản

      ownerCode: [''],      // Mã chủ tài sản
      ownerName: [''],      // Chủ tài sản

      assetAddress: [''],   // Địa chỉ tài sản
      description: [''],    // Mô tả

      quantity: [1],        // Số lượng
      unitValue: [0],       // Giá trị 1 đơn vị
      totalValue: [0],      // Tổng giá trị

      isOffBalance: [false] // Hạch toán ngoại bảng
    });

    this.calcTotalValue();
  }


  chooseOwner() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(ChooseUserPopupComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.securedAssetsForm.controls['ownerCode'].setValue(res.transactionUserCode);
          this.securedAssetsForm.controls['ownerName'].setValue(res.transactionUserName);
        }
      },
    });
  }

  ngOnInit(): void {
    this.initForm();
  }

  calcTotalValue() {
    this.securedAssetsForm.get('quantity')?.valueChanges.subscribe(() => this.updateTotal());
    this.securedAssetsForm.get('unitValue')?.valueChanges.subscribe(() => this.updateTotal());
  }

  updateTotal() {
    const quantity = Number(this.securedAssetsForm.get('quantity')?.value || 0);
    const unitValue = Number(this.securedAssetsForm.get('unitValue')?.value || 0);
    const total = quantity * unitValue;

    this.securedAssetsForm.patchValue(
      { totalValue: total },
      { emitEvent: false }
    );
  }


  closeModal() {
    this.dialogRef.close();
  }

  onSubmit() {
    this.dialogRef.close(this.securedAssetsForm.getRawValue());
  }

}
