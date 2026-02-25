import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Role, RolesService } from 'admin/data-access';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ToastService } from '@mfe/service-common';
import { Location } from '@angular/common';

@Component({
  selector: 'lib-role-detail',
  templateUrl: './role-detail.component.html',
  styleUrls: ['./role-detail.component.scss'],
})
export class RoleDetailComponent implements OnInit, OnDestroy {
  @Input() name: string;
  @Input() mode: string;
  roleData: Role;
  formGroup: FormGroup;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,
    private roleService: RolesService,
    private toastService: ToastService,
    private location: Location
  ) {}

  ngOnInit() {
    this.getRole();
    this.initForm();
  }

  getRole() {
    if (this.name) {
      this.roleService
        .findOne(this.name)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res) => {
            this.roleData = res.data;
            this.formGroup.patchValue(this.roleData);
            if (this.mode === 'view') {
              this.formGroup.disable();
            }
          },
          error: (err) => {
            this.toastService.showError('Lỗi lấy dữ liệu role', 'Errors');
            console.error(err);
          },
        });
    }
  }

  initForm() {
    this.formGroup = this.fb.group({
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

  saveData(role: Role) {
    if (this.formGroup.invalid) {
      return;
    }
    this.roleService
      .update(this.formGroup.getRawValue())
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật role thành công', 'Success');
        },
        error: (err) => {
          this.toastService.showError('Cập nhật role thất bại', 'Errors');
          console.error(err);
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
