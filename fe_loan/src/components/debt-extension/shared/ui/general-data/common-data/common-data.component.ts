import { ChooseUserPopupComponent } from '@/components/disbursement/share/ui/popup/choose-user-popup/choose-user-popup.component';
import { ChooseConstructComponent } from '@/components/refund-of-debt-group/shared/popup/choose-construct/choose-construct.component';
import { Component, inject, Input } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { FormFieldComponent, BtnComponent, MODAL_SIZE } from '@epas/core';

@Component({
  selector: 'app-common-data',
  imports: [
    FormFieldComponent,
    BtnComponent,
    ReactiveFormsModule,
    MatExpansionModule
  ],
  templateUrl: './common-data.component.html',
  styleUrl: './common-data.component.scss',
})
export class CommonDataComponent {
  private readonly dialog = inject(MatDialog);

  @Input() formBasicInfo!: FormGroup;
  @Input() isResult: boolean = false;
  userData: string = '';

  getControl(controlName: string): FormControl {
    return this.formBasicInfo.get(controlName) as FormControl;
  }

  get isFormDisabled(): boolean {
    return this.formBasicInfo.disabled;
  }

  chooseUser() {
    if (this.isFormDisabled) {
      return;
    }
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(ChooseUserPopupComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.formBasicInfo.controls['transactionUser'].setValue(res.transactionUserCode);
          this.userData = `${res.transactionUserName} ; Số CCCD: ${res.identificationNumber} ; Địa chỉ: ${res.address}`;
        }
      },
    });
  }

  chooseTransaction() {
    if (this.isFormDisabled) {
      return;
    }
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(ChooseConstructComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.formBasicInfo.controls['constractNumber'].setValue(res.contractNumber);
          const userData = `Tên KH: ${res.customerName} ; Số CCCD: ${res.idNumber} ; Địa chỉ: ${res.address}`;
          this.formBasicInfo.controls['customerInfo'].setValue(userData);
        }
      },
    });
  }
}
