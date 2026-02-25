import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ReplaySubject, takeUntil } from 'rxjs';
import { RemoteDynamicService, RemoteUrl } from 'admin/data-access';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'lib-remotes-dynamic-detail',
  templateUrl: './remotes-dynamic-detail.component.html',
  styleUrls: ['./remotes-dynamic-detail.component.scss'],
})
export class RemotesDynamicDetailComponent implements OnInit, OnDestroy{
  formGroup: FormGroup;
  disable = false;
  isEdit: boolean;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);


  constructor(private fb: FormBuilder,
              private remoteService: RemoteDynamicService,
              private toastService: ToastService,
              private dialogRef: MatDialogRef<RemotesDynamicDetailComponent>,
              @Inject(MAT_DIALOG_DATA) public remote: DataDialog<RemoteUrl>
  ) {
    if (remote.action == Action.EDIT) {
      this.isEdit = true;
    }
  }

  ngOnInit() {
    this.initForm();
  }


  initForm() {
    this.formGroup = this.fb.group({
      remoteName: ['', [Validators.required, Validators.minLength(3)]],
      remotePath: ['', [Validators.required]],
      remoteUrl: ['', [Validators.required]],
    });
    if (this.remote) {
      this.formGroup.patchValue(this.remote.data);
    }
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  onAdd(data: RemoteUrl) {
    if (this.formGroup.invalid) {
      return;
    }
    this.remoteService.create(data).pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.dialogRef.close(true);
          this.toastService.showSuccess('Thêm thành công', 'Success');
        },
        error: () => {
          this.dialogRef.close(true);
          this.toastService.showError('Thêm thất bại', 'Error');
        }
      });

  }

  onUpdate(remoteUrl: RemoteUrl) {
    if (this.formGroup.invalid) {
      return;
    }
    const remoteName = this.remote.data?.remoteName
    if (remoteUrl) {
      this.remoteService.update(remoteName, remoteUrl).pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.dialogRef.close(true);
            this.toastService.showSuccess('Cập nhật thành công', 'Success');
          },
          error: () => {
            this.dialogRef.close(true);
            this.toastService.showError('Cập nhật thất bại', 'Error');
          }
        });
    }

  }


  closeModal() {
    this.dialogRef.close(true);
  }


  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
