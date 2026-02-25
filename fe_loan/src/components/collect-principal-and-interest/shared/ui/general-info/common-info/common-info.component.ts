import { Component, inject, Input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BtnComponent, FormFieldComponent, MODAL_SIZE } from '@epas/core';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { ChooseUserPopupComponent } from '@/components/disbursement/share/ui/popup/choose-user-popup/choose-user-popup.component';
import { NumberFormatDirective } from '@/components/interest-process/shared/directive/number-format-directive.directive';

@Component({
  selector: 'app-common-info',
  imports: [
    FormFieldComponent,
    ReactiveFormsModule,
    BtnComponent,
    MatExpansionModule,
    NumberFormatDirective
  ],
  templateUrl: './common-info.component.html',
  styleUrl: './common-info.component.scss',
})
export class CommonInfoComponent {

  @Input() formBasicInfo!: FormGroup;
  @Input() isResult: boolean = false;

  private readonly dialog = inject(MatDialog);
  userData: string = '';
  dataTransaction: string = '';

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
  }
}
