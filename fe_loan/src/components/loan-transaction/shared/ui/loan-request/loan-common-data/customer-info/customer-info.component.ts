import { Common } from '@/interfaces/common.interface';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { BtnComponent, FormFieldComponent } from '@epas/core';

@Component({
  selector: 'app-customer-info',
  imports: [
    ReactiveFormsModule,
    FormFieldComponent,
    BtnComponent
  ],
  templateUrl: './customer-info.component.html',
  styleUrl: './customer-info.component.scss',
})
export class CustomerInfoComponent implements OnInit {

  readonly fb = inject(FormBuilder);

  customerForm!: FormGroup;
  listGender: Common[] = [
    { commonCode: 'M', commonName: 'Nam' },
    { commonCode: 'F', commonName: 'Nữ' },
  ];
  listEthnic: Common[] = [
    { commonCode: 'K', commonName: 'Kinh' },
    { commonCode: 'T', commonName: 'Tày' },
    { commonCode: 'H', commonName: 'H\'Mông' },
  ];
  listMaritalStatus: Common[] = [
    { commonCode: 'S', commonName: 'Độc thân' },
    { commonCode: 'M', commonName: 'Đã kết hôn' },
  ];
  listProvince: Common[] = [
    { commonCode: 'HN', commonName: 'Hà Nội' },
    { commonCode: 'HCM', commonName: 'TP.HCM' },
  ];
  listWard: Common[] = [
    { commonCode: 'P01', commonName: 'Phường 1' },
    { commonCode: 'P02', commonName: 'Phường 2' },
  ];
  listBank: Common[] = [
    { commonCode: 'VCB', commonName: 'Vietcombank' },
    { commonCode: 'BIDV', commonName: 'BIDV' },
    { commonCode: 'VTB', commonName: 'VietinBank' },
  ];


  getControl(controlName: string): FormControl {
    return this.customerForm.get(controlName) as FormControl;
  }

  intiForm() {
    this.customerForm = this.fb.group({
      identityNo: [''],
      identityIssueDate: [''],
      identityIssuePlace: [''],

      customerName: [''],
      gender: [''],
      dob: [''],

      memberNo: [''],
      memberIssueDate: [''],
      memberIssuePlace: [''],

      phone: [''],
      ethnic: [''],
      maritalStatus: [''],

      province: [''],
      ward: [''],
      area: [''],

      permanentAddress: [''],
      currentAddress: [''],

      bankAccount: [''],
      bankCode: [''],
    });

  }

  ngOnInit(): void {
    this.intiForm();
  }
}
