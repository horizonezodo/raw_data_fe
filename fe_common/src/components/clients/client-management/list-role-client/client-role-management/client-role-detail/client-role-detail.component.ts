import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule, Location } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ReplaySubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { BtnComponent, ToastService } from '@epas/core';

@Component({
  selector: 'app-client-role-detail',
  imports: [ReactiveFormsModule, CommonModule, MatFormFieldModule, MatInputModule, BtnComponent],
  templateUrl: './client-role-detail.component.html',
  styleUrls: ['./client-role-detail.component.scss'],
})
export class ClientRoleDetailComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);
  private readonly location = inject(Location);
  private readonly clientRoleService: any = null;

  @Input() clientId!: string;
  @Input() roleName!: string;
  roleData!: any;
  formGroup!: FormGroup;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  ngOnInit() {
    this.getRole();
    this.initForm();
  }

  getRole() {
    if (this.clientId && this.roleName && this.clientRoleService) {
      this.clientRoleService
        .findOne(this.roleName, this.clientId)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: { data: any }) => {
            this.roleData = res.data;
            this.formGroup.patchValue(this.roleData);
          },
          error: () => {
            this.toastService.showError('Lỗi lấy dữ liệu role', 'Lỗi');
          },
        });
    }
  }

  initForm() {
    this.formGroup = this.fb.group({
      id: [''],
      name: [''],
      description: [''],
    });

    this.formGroup.get('name')?.disable();
    if (this.roleData) {
      this.formGroup.patchValue(this.roleData);
    }
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  saveData() {
    if (this.formGroup.invalid || !this.clientRoleService) {
      return;
    }
    this.formGroup.get('id')?.setValue(this.clientId);
    this.clientRoleService
      .update(this.formGroup.getRawValue())
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật role thành công', 'Thành công');
        },
        error: () => {
          this.toastService.showError('Cập nhật role thất bại', 'Lỗi');
        },
      });
  }

  onBack() {
    this.location.back();
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
