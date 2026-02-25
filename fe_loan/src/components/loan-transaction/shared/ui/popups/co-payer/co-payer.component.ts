import { Common } from '@/interfaces/common.interface';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Action, BtnComponent, FormFieldComponent } from '@epas/core';

@Component({
  selector: 'app-co-payer',
  imports: [
    ReactiveFormsModule,
    FormFieldComponent,
    BtnComponent
  ],
  templateUrl: './co-payer.component.html',
  styleUrl: './co-payer.component.scss',
})
export class CoPayerComponent implements OnInit {

  readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<CoPayerComponent>);
  public data = inject(MAT_DIALOG_DATA);

  coPayerForm!: FormGroup;
  isView: boolean = false;
  isEdit: boolean = false;
  title: string = 'Thêm mới người đồng trả nợ'
  listGender: Common[] = [
    { commonCode: 'M', commonName: 'Nam' },
    { commonCode: 'F', commonName: 'Nữ' },
    { commonCode: 'O', commonName: 'Khác' },
  ];

  listRelationship: Common[] = [
    { commonCode: 'WIFE', commonName: 'Vợ' },
    { commonCode: 'HUSBAND', commonName: 'Chồng' },
    { commonCode: 'FATHER', commonName: 'Bố' },
    { commonCode: 'MOTHER', commonName: 'Mẹ' },
    { commonCode: 'BROTHER', commonName: 'Anh/Em' },
    { commonCode: 'FRIEND', commonName: 'Bạn bè' },
  ];

  constructor() {
    const { action, data } = this.data;
    this.isView = action === Action.VIEW;
    this.isEdit = action === Action.EDIT;
    if (this.isView || this.isEdit) {
      this.coPayerForm.patchValue(data);
    }
  }


  initForm() {
    this.coPayerForm = this.fb.group({
      fullName: [''],
      gender: [''],
      dateOfBirth: [null],
      identityNo: [''],
      identityIssueDate: [null],
      identityIssuePlace: [''],
      phoneNumber: [''],
      relationship: [''],
      permanentAddress: [''],
      currentAddress: [''],
    });

  }

  ngOnInit(): void {
    this.initForm();
  }

  getControl(controlName: string): FormControl {
    return this.coPayerForm.get(controlName) as FormControl;
  }

  onSubmit() {
    this.dialogRef.close(this.coPayerForm.getRawValue());
  }

  closeModal() {
    this.dialogRef.close();
  }
}
