import {
  Component,
  Inject,
  OnInit,
  OnDestroy,
  inject,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';


import { ReplaySubject, takeUntil } from 'rxjs';
import { DviItem } from '@/interfaces/ZOA.interface';
import { ZaloAppService } from '@/services/zalo-app.service';
import { ToastService, DataDialog, Action, BtnComponent } from '@epas/core';
import { NgSelectComponent } from '@ng-select/ng-select';

// import form-field của bạn
@Component({
  selector: 'lib-zalo-app-detail',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    NgSelectComponent,
    BtnComponent
  ],
  templateUrl: './zalo-app-detail.component.html',
  styleUrls: ['./zalo-app-detail.component.scss'],
})
export class ZaloAppDetailComponent implements OnInit, OnDestroy {

  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private zaloAppService = inject(ZaloAppService);

  dialogRef = inject(MatDialogRef<ZaloAppDetailComponent>);
  country: DataDialog<any> = inject(MAT_DIALOG_DATA);

  appId!: string;
  isEdit = false;
  isView = false;

  formAppZalo!: FormGroup;
  listDvi!: DviItem[];

  private destroyed$ = new ReplaySubject<false>(1);

  constructor() {
    // Xác định action
    if (this.country.action === Action.EDIT) this.isEdit = true;
    if (this.country.action === Action.VIEW) this.isView = true;

    // Nhận dữ liệu từ modal
    if (this.country.data) {
      this.appId = this.country.data.appId;
      this.listDvi = this.country.data.listDvi;
    }
  }

  ngOnInit(): void {
    this.initFormDetail();

    if (this.appId && (this.isEdit || this.isView)) {
      this.loadZaloAppDetails();
    }
  }

  initFormDetail(): void {
    this.formAppZalo = this.fb.group({
      appId: [
        { value: '', disabled: this.isEdit },
        [
          Validators.required,
          Validators.maxLength(32),
          Validators.pattern(/^[a-zA-Z0-9._-]+$/),
        ],
      ],
      maDvi: [''],
      appName: [''],
      appSecret: [''],
      webhookSecret: [''],
      webhookVerificationFile: [''],
      webhookVerificationContent: [''],
      pcfWhUrl: [''],
    });

    if (this.isView) {
      this.formAppZalo.disable();
    }
  }

  loadZaloAppDetails(): void {
    this.zaloAppService
      .getDetail(this.appId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res.status === 200) {
            this.formAppZalo.patchValue(res.data);
          }
        },
        error: () => console.error('Lỗi tải chi tiết Zalo app'),
      });
  }

  get title(): string {
    if (this.isEdit) return 'Cập nhật Zalo app';
    if (this.isView) return 'Xem thông tin Zalo app';
    return 'Khai báo Zalo app';
  }

  onSubmit(): void {
    if (!this.formAppZalo.valid) {
      this.toastService.showWarning('Vui lòng kiểm tra lại thông tin');
      return;
    }

    let dataForm = this.formAppZalo.getRawValue();

    if (this.isEdit) {
      dataForm.appId = this.appId;

      this.zaloAppService
        .update(this.appId, dataForm)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.toastService.showSuccess('Cập nhật thành công!', 'Thành công');
            this.closeModal(true);
          },
          error: () => {
            this.toastService.showWarning('Cập nhật thất bại!', 'Thất bại');
            this.closeModal(false);
          },
        });

      return;
    }

    // Create mới
    this.zaloAppService
      .create(dataForm)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Thêm mới thành công!', 'Thành công');
          this.closeModal(true);
        },
        error: () => {
          this.toastService.showWarning('Thêm mới thất bại!', 'Thất bại');
          this.closeModal(false);
        },
      });
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
