import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { finalize } from 'rxjs';
import { AddressMailComponent } from './address-mail/address-mail.component';
import { ConfigMailComponent } from './config-mail/config-mail.component';
import {
  Action,
  BtnComponent,
  DataDialog,
  TabFlexComponent,
  TabItem,
  ToastService,
} from '@epas/core';
import { EmailTemplateService } from '@/services/email-template.service';
import { EmailTemplateModel } from '@/interfaces/email-template.interface';

@Component({
  selector: 'app-template-email-detail',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    BtnComponent,
    TabFlexComponent,
    ConfigMailComponent,
    AddressMailComponent,
  ],
  templateUrl: './template-email-detail.component.html',
  styleUrl: './template-email-detail.component.scss',
})
export class TemplateEmailDetailComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly emailService = inject(EmailTemplateService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<TemplateEmailDetailComponent>);
  private dataDialog = inject(MAT_DIALOG_DATA) as DataDialog<EmailTemplateModel>;
  private readonly destroyRef = inject(DestroyRef);

  selectedTab = 0;
  isView = false;
  isEdit = false;
  isAdd = false;
  disable = false;
  isLoading = false;
  data!: EmailTemplateModel;
  formGroup!: FormGroup;
  mailTemplateCode!: string;

  get title(): string {
    if (this.isEdit) return 'Sửa thông tin cấu hình mail';
    if (this.isView) return 'Xem thông tin cấu hình mail';
    return 'Thêm mới cấu hình mail';
  }

  tabs: TabItem[] = [
    { id: 0, label: 'Cấu hình Email' },
    { id: 1, label: 'Địa chỉ Email' },
  ];

  ngOnInit(): void {
    this.dataDialog = this.dataDialog || {
      data: {} as EmailTemplateModel,
      action: Action.ADD,
    };
    this.initMode();
    this.initForm();
    if (this.isEdit || this.isView) {
      this.loadDetail();
    }
  }

  private initMode(): void {
    const dialog = this.dataDialog;
    this.isView = dialog.action === Action.VIEW;
    this.isEdit = dialog.action === Action.EDIT;
    this.isAdd = dialog.action === Action.ADD;

    if (dialog.data?.mailTemplateCode) {
      this.mailTemplateCode = dialog.data.mailTemplateCode;
    }
  }

  private initForm(): void {
    this.formGroup = this.fb.group({
      mailTemplateCode: [
        { value: '', disabled: this.isEdit || this.isView },
        [
          Validators.required,
          Validators.pattern(/^\S.*$/),
          Validators.pattern(/^[^.].*$/),
          Validators.pattern(/^[^/]*$/),
        ],
      ],
      mailTemplateName: ['', Validators.required],
      mailSubject: ['', Validators.required],
      mailBody: ['', Validators.required],
      toEmails: [''],
      ccEmails: [''],
      bccEmails: [''],
    });

    if (this.isView) {
      this.formGroup.disable();
    }
  }

  private loadDetail(): void {
    this.isLoading = true;

    this.emailService
      .getDetail(this.mailTemplateCode)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (res: any) => {
          if (res.status === 200) {
            this.formGroup.patchValue(res.data);
          }
        },
        error: () => {
          this.isLoading = false;
          this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
          this.cdr.markForCheck();
        },
      });
  }
  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      this.toastService.showError('Vui lòng kiểm tra lại thông tin!', 'Thất bại');
      return;
    }

    const data = this.formGroup.getRawValue() as EmailTemplateModel;
    if (this.isEdit) {
      this.update(data);
    } else {
      this.create(data);
    }
  }

  private create(data: EmailTemplateModel): void {
    this.isLoading = true;
    this.emailService
      .create(data)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: (res: any) => {
          if (res.status === 201) {
            this.toastService.showSuccess('Thêm mới thành công!', 'Success');
            this.closeModal(true);
          }
        },
        error: () => {
          this.toastService.showError('Lỗi thêm mới', 'Thất bại');
        },
      });
  }

  private update(data: EmailTemplateModel): void {
    this.isLoading = true;
    this.emailService
      .update(this.mailTemplateCode, data)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: (res: any) => {
          if (res.status === 200) {
            this.toastService.showSuccess('Cập nhật thành công!', 'Success');
            this.closeModal(true);
          }
        },
        error: () => {
          this.toastService.showError('Lỗi cập nhật', 'Thất bại');
        },
      });
  }

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
}
