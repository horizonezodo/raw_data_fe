import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ReplaySubject, takeUntil } from 'rxjs';
import { Group, GroupsService } from 'admin/data-access';
import { ToastService } from '@mfe/service-common';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'lib-form-group',
  templateUrl: './form-group.component.html',
  styleUrls: ['./form-group.component.scss'],
})
export class FormGroupComponent implements OnInit, OnDestroy{
  formGroup: FormGroup;
  disable = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);


  constructor(private fb: FormBuilder,
              private groupService: GroupsService,
              private toastService: ToastService,
              private dialogRef: MatDialogRef<FormGroupComponent>,

  ) {}

  ngOnInit() {
    this.initForm();
  }


  initForm() {
    this.formGroup = this.fb.group({
      groupName: ['', [Validators.required, Validators.minLength(3)]],
    });
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }


  saveData() {
    if (this.formGroup.invalid) {
      return;
    }
    this.groupService.create(this.formGroup.get('groupName')?.value).pipe(takeUntil(this.destroyed$)).subscribe({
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
