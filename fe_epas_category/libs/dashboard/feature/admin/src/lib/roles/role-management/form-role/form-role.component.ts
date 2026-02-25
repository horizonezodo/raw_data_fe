import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ToastService } from '@mfe/service-common';
import { MatDialogRef } from '@angular/material/dialog';
import { Role, RolesService } from 'admin/data-access';

@Component({
  selector: 'lib-form-role',
  templateUrl: './form-role.component.html',
  styleUrls: ['./form-role.component.scss'],
})
export class FormRoleComponent implements OnInit, OnDestroy{
  formGroup: FormGroup;
  disable = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(private fb: FormBuilder,
              private roleService: RolesService,
              private toastService: ToastService,
              private dialogRef: MatDialogRef<FormRoleComponent>,

  ) {}

  ngOnInit() {
    this.initForm();
  }


  initForm() {
    this.formGroup = this.fb.group({
      roleName: ['', [Validators.required, Validators.minLength(3)]],
      description: ['']
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }


  saveData(role: Role) {
    if (this.formGroup.invalid) {
      return;
    }
    this.roleService.create(role).pipe(takeUntil(this.destroyed$)).subscribe({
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
