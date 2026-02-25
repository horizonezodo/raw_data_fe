import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ToastService } from '@mfe/service-common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Users, UserService } from 'admin/data-access';

@Component({
  selector: 'lib-form-user',
  templateUrl: './form-user.component.html',
  styleUrls: ['./form-user.component.scss'],
})
export class FormUserComponent implements OnInit, OnDestroy{
  formGroup: FormGroup;
  disable = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  emailRegex = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$';
  passwordRegex = '^[a-zA-Z0-9]+$';


  constructor(private fb: FormBuilder,
              private userService: UserService,
              private toastService: ToastService,
              private dialogRef: MatDialogRef<FormUserComponent>,
              @Inject(MAT_DIALOG_DATA) public user: Users

  ) {}

  ngOnInit() {
    this.initForm();
  }


  initForm() {
    this.formGroup = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.pattern(this.passwordRegex), Validators.minLength(4)]],
      email: ['', Validators.pattern(this.emailRegex)],
      lastName: ['', [Validators.minLength(2)]],
      enabled: ['', [Validators.minLength(2)]]
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }




  saveData(user: Users) {
    if (this.formGroup.invalid) {
      return;
    }
    user = this.formGroup.value as Users;
    this.userService.create(user).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.toastService.showSuccess('Thêm thành công', 'Success');
        this.closeModal();
      },
      error: (err) => {
        this.toastService.showError("Thêm thất bại", "Errors")
        console.error(err);
      }
    })
  };



  closeModal() {
    this.dialogRef.close(true);
  }


  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
