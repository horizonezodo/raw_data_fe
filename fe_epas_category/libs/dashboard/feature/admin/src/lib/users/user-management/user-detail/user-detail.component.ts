import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ReplaySubject, takeUntil } from 'rxjs';
import { Users, UserService } from 'admin/data-access';
import { ToastService } from '@mfe/service-common';
import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'lib-user-detail',
  templateUrl: './user-detail.component.html',
  styleUrls: ['./user-detail.component.scss']
})
export class UserDetailComponent implements OnInit, OnDestroy {

  @Input() id: string;
  @Input() action: string;
  userData: Users;
  formGroup: FormGroup;
  disable = false;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  emailRegex = '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$';
  passwordRegex = '^[a-zA-Z0-9]+$';
  isView = false;
  isEdit = false;
  isAdd = false;


  constructor(private fb: FormBuilder,
    private userService: UserService,
    private toastService: ToastService,
    private route: ActivatedRoute,
    private location: Location
  ) {

  }

  ngOnInit() {
    this.getUser();
    this.initForm();
    this.route.url.subscribe(segments => {
      const action = segments[segments.length - 1].path;
      if (action === 'view') {
        this.isView = true;
      } else if (action === 'edit') {
        this.isEdit = true;
      } else if (action === 'add') {
        this.isAdd = true;
      }
    });
  }

  getUser() {
    if (this.id) {
      this.userService.findOne(this.id).pipe(takeUntil(this.destroyed$)).subscribe({
        next: (res) => {
          this.userData = res.data;
          this.formGroup.patchValue({
            username: this.userData.username,
            password: '', // nếu muốn để trống
            lastName: this.userData.lastName,
            email: this.userData.email,
            enabled: this.userData.enabled ? 'true' : 'false'
          });
          console.log(this.formGroup.value);
        },
        error: (err) => {
          this.toastService.showError('Lỗi lấy dữ liệu user', 'Errors');
          console.error(err);
        }
      });
    }

  }


  initForm() {
    this.formGroup = this.fb.group({
      id: [''],
      createdTimestamp: [''],
      username: [''],
      email: ['', Validators.pattern(this.emailRegex)],
      firstName: ['', [Validators.minLength(2)]],
      lastName: ['', [Validators.minLength(2)]],
      enabled: ['', [Validators.required]],
      password: ['', [Validators.required, Validators.pattern(this.passwordRegex), Validators.minLength(4)]]
    });

    this.formGroup.get('id')?.disable();
    this.formGroup.get('createdTimestamp')?.disable();
    this.formGroup.get('username')?.disable();

    if (this.userData) {
      this.formGroup.patchValue(this.userData);
    }
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }


  saveData() {
    if (this.formGroup.invalid) {
      return;
    }
    this.userService.update(this.id, this.formGroup.getRawValue()).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.toastService.showSuccess('Cập nhật user thành công', 'Success');
        this.location.back();
      },
      error: (err) => {
        this.toastService.showError('Cập nhật user thất bại', 'Errors');
        console.error(err);
      }
    });
  };


  onRefresh() {
    if (this.userData) {
      this.formGroup.patchValue(this.userData);
    }

  }

  onBack() {
    this.location.back();
  }
  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
