import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { RemoteDynamicService } from '@/services/remote-dynamic.service';
import { Action, BtnComponent, DataDialog, FormFieldComponent, ToastService } from '@epas/core';
import { RemoteUrl } from '@/interfaces/remote-url.interface';

@Component({
  selector: 'app-remotes-mfe-detail',
  imports: [CommonModule, ReactiveFormsModule, BtnComponent, FormFieldComponent],
  templateUrl: './remotes-mfe-detail.component.html',
  styleUrls: ['./remotes-mfe-detail.component.scss'],
})
export class RemotesMfeDetailComponent implements OnInit, OnDestroy {
  formGroup!: FormGroup;
  disable = false;
  isEdit = false;
  isView = false;
  title = '';
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly fb = inject(FormBuilder);
  private readonly remoteService = inject(RemoteDynamicService);
  private readonly toastService = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<RemotesMfeDetailComponent>);
  public remote: DataDialog<RemoteUrl> = inject<DataDialog<RemoteUrl>>(MAT_DIALOG_DATA);

  ngOnInit() {
    this.isEdit = this.remote?.action === Action.EDIT;
    this.isView = this.remote?.action === Action.VIEW;
    this.initForm();
    let title = 'Thêm mới Remote-MFE';
    if (this.isView) {
      title = 'Xem Remote-MFE';
    } else if (this.isEdit) {
      title = 'Cập nhật Remote-MFE';
    }
    this.title = title;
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
    if (this.isView) {
      this.formGroup.disable({ emitEvent: false });
    } else if (this.isEdit) {
      this.getControl('remoteName').disable({ emitEvent: false });
    }
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  onAdd(data: RemoteUrl) {
    if (this.formGroup.invalid) {
      return;
    }
    this.remoteService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.dialogRef.close(true);
          this.toastService.showSuccess('Thêm thành công', 'Thành công');
        },
        error: () => {
          this.dialogRef.close(true);
          this.toastService.showError('Thêm thất bại', 'Lỗi');
        },
      });
  }

  onUpdate(remoteUrl: RemoteUrl) {
    if (this.formGroup.invalid) {
      return;
    }
    const remoteName = this.remote.data?.remoteName;
    if (remoteUrl) {
      this.remoteService
        .update(remoteName, remoteUrl)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.dialogRef.close(true);
            this.toastService.showSuccess('Cập nhật thành công', 'Thành công');
          },
          error: () => {
            this.dialogRef.close(true);
            this.toastService.showError('Cập nhật thất bại', 'Lỗi');
          },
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
