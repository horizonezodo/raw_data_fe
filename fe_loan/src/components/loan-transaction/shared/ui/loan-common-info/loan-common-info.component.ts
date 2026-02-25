import { Common } from '@/interfaces/common.interface';
import { Component, inject, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { BtnComponent, FormFieldComponent, MODAL_SIZE } from '@epas/core';
import { LoanProductComponent } from '../popups/loan-product/loan-product.component';
import { LoanPurposeComponent } from '../popups/loan-purpose/loan-purpose.component';

@Component({
  selector: 'app-loan-common-info',
  imports: [
    ReactiveFormsModule,
    FormFieldComponent,
    BtnComponent
  ],
  templateUrl: './loan-common-info.component.html',
  styleUrl: './loan-common-info.component.scss',
})
export class LoanCommonInfoComponent implements OnInit {
  readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);

  @Input() formBasicInfo!: FormGroup;

  loanProductData: string = '';

  listCapitalSourceType: Common[] = [
    { commonCode: 'CS01', commonName: 'Vốn ngân sách nhà nước' },
    { commonCode: 'CS02', commonName: 'Vốn tín dụng ngân hàng' },
    { commonCode: 'CS03', commonName: 'Vốn tự có' },
    { commonCode: 'CS04', commonName: 'Vốn tài trợ / viện trợ' },
    { commonCode: 'CS05', commonName: 'Vốn huy động khác' }
  ];

  listContractType: Common[] = [
    { commonCode: 'CT01', commonName: 'Hợp đồng tín dụng ngắn hạn' },
    { commonCode: 'CT02', commonName: 'Hợp đồng tín dụng trung hạn' },
    { commonCode: 'CT03', commonName: 'Hợp đồng tín dụng dài hạn' },
    { commonCode: 'CT04', commonName: 'Hợp đồng bảo lãnh' },
    { commonCode: 'CT05', commonName: 'Hợp đồng hạn mức tín dụng' }
  ];

  listLoanDuration: Common[] = [
    { commonCode: 'D01', commonName: 'Tháng' },
    { commonCode: 'D02', commonName: 'Quý' },
    { commonCode: 'D03', commonName: 'Năm' }
  ];

  getControl(controlName: string): FormControl {
    return this.formBasicInfo.get(controlName) as FormControl;
  }

  initForm() {
    this.formBasicInfo = this.fb.group({
      capitalSourceType: [''],
      contractType: [''],
      loanProduct: [''],

      loanDurationValue: [null],
      loanDurationUnit: [''],

      loanStartDate: [null],
      loanEndDate: [null],

      interestRate: [null],

      disbursementSchedule: [''],
      interestSchedule: [''],
      interestPaymentPeriod: [''],
      principalPaymentPeriod: [''],

      loanPurpose: [''],
      loanPurposeName: [''],
    });
  }

  ngOnInit(): void {
    this.initForm();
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
          this.formBasicInfo.controls['loanProduct'].setValue(res.productCode);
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
          this.formBasicInfo.controls['loanPurpose'].setValue(res.accNumber);
          this.formBasicInfo.controls['loanPurposeName'].setValue(res.ccName);
        }
      },
    });
  }
}
