import {Component, Inject, OnDestroy, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {ReplaySubject, takeUntil} from 'rxjs';
import {ToastService} from '@mfe/service-common';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {ClientRoleRq, ClientRoleService} from 'admin/data-access';

@Component({
  selector: 'lib-form-client-role',
  templateUrl: './form-client-role.component.html',
  styleUrls: ['./form-client-role.component.scss'],
})
export class FormClientRoleComponent implements OnInit, OnDestroy{
  formGroup: FormGroup;
  disable = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(private fb: FormBuilder,
              private clientRoleService: ClientRoleService,
              private toastService: ToastService,
              private dialogRef: MatDialogRef<FormClientRoleComponent>,
              @Inject(MAT_DIALOG_DATA) public id: string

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


  saveData(role: ClientRoleRq) {
    if (this.formGroup.invalid) {
      return;
    }
    role.id = this.id
    this.clientRoleService.create(role).pipe(takeUntil(this.destroyed$)).subscribe({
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
