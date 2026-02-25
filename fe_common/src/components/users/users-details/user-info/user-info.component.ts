import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  inject,
  Input,
  OnDestroy,
  OnInit,
  } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { UsersDetailsComponent } from '../users-details.component';

import { FormFieldComponent, ToastService } from '@epas/core';
import { UserService } from '@/services/user.service';
import { User } from '@/interfaces/user.interface';

@Component({
  selector: 'app-user-info',
  imports: [ReactiveFormsModule, CommonModule, FormFieldComponent],
  templateUrl: './user-info.component.html',
  styleUrls: ['./user-info.component.scss'],
})
export class UserInfoComponent implements OnInit, OnDestroy {
  private readonly userService = inject(UserService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<UsersDetailsComponent>);
  private readonly dialog = inject(MatDialog);

  @Input() userId!: string;
  @Input() isView!: boolean;
  @Input() isEdit!: boolean;
  @Input() isAdd!: boolean;
  @Input() formGroup!: FormGroup;
  userData!: User;
  disable = false;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  ngOnInit() {
    this.getUserData();
    if (this.isView) {
      this.formGroup.disable();
    }
    if (this.isEdit) {
      this.formGroup.get('username')?.disable();
    }
  }

  getUserData() {
    if (this.userId) {
      this.userService
        .findOne(this.userId)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: { data: User }) => {
            this.userData = res.data;
            this.formGroup.patchValue({
              username: this.userData.username,
              password: '',
              firstName: this.userData.firstName,
              lastName: this.userData.lastName,
              email: this.userData.email,
              enabled: this.userData.enabled ? 'true' : 'false',
            });
          },
          error: () => {
            this.toastService.showError('Lỗi lấy dữ liệu người dùng', 'Lỗi');
          },
        });
    }
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  saveData(user: User) {
    if (this.formGroup.invalid) {
      return;
    }
    const userToCreate = this.formGroup.value as User;
    this.userService
      .create(userToCreate)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Thêm người dùng thành công', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showError('Thêm người dùng thất bại', 'Lỗi');
        },
      });
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
