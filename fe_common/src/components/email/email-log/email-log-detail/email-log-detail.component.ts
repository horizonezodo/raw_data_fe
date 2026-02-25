import { EmailLogDetail } from '@/interfaces/email-log.interface';
import { EmailLogService } from '@/services/email-log.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  Action,
  BtnComponent,
  DataDialog,
  FormFieldComponent,
  TextareaComponent,
  ToastService,
} from '@epas/core';

import { finalize } from 'rxjs';

@Component({
  selector: 'app-email-log-detail',
  imports: [ReactiveFormsModule, CommonModule, BtnComponent, FormFieldComponent, TextareaComponent],
  templateUrl: './email-log-detail.component.html',
  styleUrl: './email-log-detail.component.scss',
})
export class EmailLogDetailComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly emailService = inject(EmailLogService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<EmailLogDetailComponent>);
  private readonly dataDialog = inject(MAT_DIALOG_DATA) as DataDialog<EmailLogDetail>;
  private readonly destroyRef = inject(DestroyRef);

  formGroup!: FormGroup;
  action: Action = this.dataDialog.action;
  id = this.dataDialog.data?.id ?? 0;
  isLoading = false;

  dataStatus(status: string): string {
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

  get isView(): boolean {
    return this.action === Action.VIEW;
  }
  get title(): string {
    return this.isView ? 'Thông tin chi tiết email log' : 'Default Title';
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  ngOnInit(): void {
    console.log('Resource:', this.dataDialog);
    console.log('ID:', this.action);
    this.initForm();
    if (this.isView) {
      this.getDetail();
      this.formGroup.disable();
    }
  }

  private getDetail(): void {
    this.isLoading = true;
    this.emailService
      .getDetail(this.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: (res: any) => {
          if (res.status === 200 && res.data) {
            const d = res.data;
            this.formGroup.patchValue({
              processInstanceCode: d.processInstanceCode,
              mailTempCode: d.mailTempCode,
              mailSubject: d.mailSubject,
              sendTime: d.sendTime,
              mailStatus: this.dataStatus(d.mailStatus as string),
              toEmails: d.toEmails,
              ccEmails: d.ccEmails,
              bccEmails: d.bccEmails,
              description: d.description,
              mailBody: d.mailBody,
            });
          }
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
        },
      });
  }

  private initForm(): void {
    this.formGroup = this.fb.group({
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
  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
}
