import { ChooseUserPopupComponent } from '@/components/disbursement/share/ui/popup/choose-user-popup/choose-user-popup.component';
import { Component, inject, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { BtnComponent, FormFieldComponent, MODAL_SIZE } from '@epas/core';
import { ChooseConstructComponent } from '../../popup/choose-construct/choose-construct.component';
import { MatExpansionModule } from '@angular/material/expansion';
import { Common } from '@/interfaces/common.interface';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';

@Component({
  selector: 'app-transaction-info',
  imports: [
    FormFieldComponent,
    ReactiveFormsModule,
    BtnComponent,
    MatExpansionModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule
  ],
  providers: [MatNativeDateModule],
  templateUrl: './transaction-info.component.html',
  styleUrl: './transaction-info.component.scss',
})
export class TransactionInfoComponent implements OnInit {

  @Input() formBasicInfo!: FormGroup;
  @Input() isResult!: boolean;

  private readonly dialog = inject(MatDialog);

  userData: string = '';
  selectedTypeArises = '';

  listTypeArises: Common[] = [{
    commonCode: 'T01',
    commonName: 'Phát sinh từ khách hàng'
  },
  {
    commonCode: 'T02',
    commonName: 'Phát sinh từ cán bộ nghiệp vụ'
  },
  {
    commonCode: 'T03',
    commonName: 'Phát sinh từ hệ thống'
  },
  {
    commonCode: 'T04',
    commonName: 'Phát sinh từ thay đổi chính sách'
  },
  {
    commonCode: 'T05',
    commonName: 'Phát sinh từ đối tác/đơn vị liên kết'
  },
  {
    commonCode: 'T06',
    commonName: 'Khác'
  }]

  ngOnInit(): void {
    this.formBasicInfo.get('typeArises')?.valueChanges.subscribe(value => {
      const found = this.listTypeArises.find(x => x.commonCode === value);
      this.selectedTypeArises = found?.commonName || '';
    });
  }

  getControl(controlName: string): FormControl {
    return this.formBasicInfo.get(controlName) as FormControl;
  }

  chooseUser() {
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

  chooseAccount() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(ChooseConstructComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.formBasicInfo.controls['creditConstractNumber'].setValue(res.contractNumber);
        }
      },
    });
  }

  getSelectedTypeArises(): string {
    const value = this.formBasicInfo.get('reason')?.value;
    const found = this.listTypeArises.find(x => x.commonCode === value);
    return found?.commonName || '';
  }
}
