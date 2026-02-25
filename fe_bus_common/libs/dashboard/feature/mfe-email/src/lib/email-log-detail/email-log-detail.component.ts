import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import { EmailLogDetail, EmailLogService } from 'admin/data-access';
import { finalize, ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-email-log-detail',
  templateUrl: './email-log-detail.component.html',
  styleUrls: ['./email-log-detail.component.scss'],
})
export class EmailLogDetailComponent implements OnInit, OnDestroy {
  formGroup: FormGroup;
  action: Action;
  id: number;
  isLoading = false;

  private destroyed$ = new ReplaySubject<false>(1);

  mapStatusToVietnamese(status: string): string {
    switch (status) {
      case 'SUCCESS':
        return 'Thành công';
      case 'FAILED':
        return 'Thất bại';
      case 'PENDING':
        return 'Đang xử lý';
      default:
        return status || '';
    }
  }

  constructor(
    private formBuilder: FormBuilder,
    private emailLogService: EmailLogService,
    private toastService: ToastService,
    private changeDetectorRef: ChangeDetectorRef,
    private matDialogRef: MatDialogRef<EmailLogDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public resource: DataDialog<EmailLogDetail>
  ) {
    this.action = resource.action;
    this.id = resource.data?.id;
  }

  get isView(): boolean {
    return this.action === Action.VIEW;
  }

  get title(): string {
    if (this.isView) return 'Thông tin chi tiết email log';
    return 'Default Title';
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  ngOnInit(): void {
    this.initForm();

    if (this.isView) {
      this.getDetail();
    }

    if (this.isView) {
      this.formGroup.disable();
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }

  initForm(): void {
    this.formGroup = this.formBuilder.group({
      processInstanceCode: [''],
      mailTempCode: [''],
      mailSubject: [''],
      sendTime: [''],
      mailStatus: [''],
      toEmails: [''],
      ccEmails: [''],
      bccEmails: [''],
      description: [''],
      mailBody: [''],
    });
  }

  getDetail(): void {
    this.isLoading = true;
    this.emailLogService
      .getDetail(this.id)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => {
          this.isLoading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          if (res.status === 200) {
            this.formGroup.patchValue({
              processInstanceCode: res.data?.processInstanceCode,
              mailTempCode: res.data?.mailTempCode,
              mailSubject: res.data?.mailSubject,
              sendTime: res.data?.sendTime,
              mailStatus: this.mapStatusToVietnamese(
                res.data?.mailStatus || ''
              ),
              toEmails: res.data?.toEmails,
              ccEmails: res.data?.ccEmails,
              bccEmails: res.data?.bccEmails,
              description: res.data?.description,
              mailBody: res.data?.mailBody,
            });
          }
        },
        error: (err) => {
          this.toastService.showError(
            err?.error?.message || 'Lỗi tải dữ liệu',
            'Errors'
          );
        },
      });
  }

  closeModal(ok: boolean): void {
    this.matDialogRef.close(ok);
  }
}
