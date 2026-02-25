import { Component, inject, Input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BtnComponent, FormFieldComponent, MODAL_SIZE } from '@epas/core';
import { ChooseAccountPopupComponent } from '../../popup/choose-account-popup/choose-account-popup.component';
import { MatDialog } from '@angular/material/dialog';
import { ChooseUserPopupComponent } from '../../popup/choose-user-popup/choose-user-popup.component';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'app-disbursement-info',
  imports: [
    FormFieldComponent,
    ReactiveFormsModule,
    BtnComponent,
    MatExpansionModule
  ],
  templateUrl: './disbursement-info.component.html',
  styleUrl: './disbursement-info.component.scss',
})
export class DisbursementInfoComponent {
  @Input() formBasicInfo!: FormGroup;
  @Input() isResult: boolean = false;

  private readonly dialog = inject(MatDialog);

  creditAccountNumber: string = '';
  debitAccountNumber: string = '';
  creditAccountAvailableBalance: string = '';
  availableBalance: string = '';
  userData: string = '';
  dataTransaction: string = '';

  getControl(controlName: string): FormControl {
    return this.formBasicInfo.get(controlName) as FormControl;
  }

  get isFormDisabled(): boolean {
    return this.formBasicInfo.disabled;
  }

  chooseAccount(type: 'DEBIT' | 'CREDIT') {
    if (this.isFormDisabled) {
      return;
    }
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(ChooseAccountPopupComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          if (type === 'DEBIT') {
            this.formBasicInfo.controls['debitAccount'].setValue(res.accNumber);
            this.debitAccountNumber = res.accNumber;
            this.availableBalance = res.balance;
          } else if (type === 'CREDIT') {
            this.formBasicInfo.controls['creditAccount'].setValue(res.accNumber);
            this.creditAccountNumber = res.accNumber;
            this.creditAccountAvailableBalance = res.balance;
          }
        }
      },
    });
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
  }
}
