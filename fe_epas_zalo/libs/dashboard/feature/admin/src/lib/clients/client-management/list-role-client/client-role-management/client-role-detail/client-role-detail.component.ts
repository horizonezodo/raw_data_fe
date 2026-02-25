import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import {ClientRole, ClientRoleService, Role} from 'admin/data-access';
import {FormBuilder, FormControl, FormGroup} from '@angular/forms';
import {ReplaySubject, takeUntil} from 'rxjs';
import {ToastService} from '@mfe/service-common';
import {Location} from '@angular/common';

@Component({
  selector: 'lib-client-role-detail',
  templateUrl: './client-role-detail.component.html',
  styleUrls: ['./client-role-detail.component.scss'],
})
export class ClientRoleDetailComponent implements OnInit, OnDestroy{
  @Input() clientId: string;
  @Input() roleName: string;
  roleData: ClientRole;
  formGroup: FormGroup;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);


  constructor(private fb: FormBuilder,
              private clientRoleService: ClientRoleService,
              private toastService: ToastService,
              private location: Location
  ) {

  }

  ngOnInit() {
    this.getRole();
    this.initForm();
  }

  getRole() {
    if (this.clientId && this.roleName) {
      this.clientRoleService.findOne(this.roleName, this.clientId).pipe(takeUntil(this.destroyed$)).subscribe({
        next: (res) => {
          this.roleData = res.data;
          this.formGroup.patchValue(this.roleData);
        },
        error: (err) => {
          this.toastService.showError('Lỗi lấy dữ liệu role', 'Errors');
          console.error(err);
        }
      });
    }

  }


  initForm() {
    this.formGroup = this.fb.group({
      id: [''],
      name: [''],
      description: ['']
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
    if (this.formGroup.invalid) {
      return;
    }
    this.formGroup.get("id")?.setValue(this.clientId);
    this.clientRoleService.update(this.formGroup.getRawValue()).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật role thành công', 'Success');

      },
      error: (err) => {
        this.toastService.showError('Cập nhật role thất bại', 'Errors');
        console.error(err);
      }
    });
  };

  onBack() {
    this.location.back()

  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
