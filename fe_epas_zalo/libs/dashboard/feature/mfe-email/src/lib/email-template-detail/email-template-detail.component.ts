import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import { EmailTemplate, EmailTemplateService } from 'admin/data-access';
import { ReplaySubject } from 'rxjs';

@Component({
  selector: 'lib-email-template-detail',
  templateUrl: './email-template-detail.component.html',
  styleUrls: ['./email-template-detail.component.scss'],
})
export class EmailTemplateDetailComponent implements OnInit, OnDestroy {
  selectedTab = 0;
  isView = false;
  isEdit = false;
  disable = false;
  isLoading = false;
  data: EmailTemplate;
  formGroup: FormGroup;
  mailTemplateCode: string;

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,
    private sb: EmailTemplateService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<EmailTemplateDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public emailTemplate: DataDialog<EmailTemplate>
  ) {
    if (emailTemplate.action === Action.VIEW) {
      this.isView = true;
    }
    if (emailTemplate.action === Action.EDIT) {
      this.isEdit = true;
    }
    if (emailTemplate.data && emailTemplate.data.mailTemplateCode) {
      this.mailTemplateCode = emailTemplate.data.mailTemplateCode;
    }
  }

  get title(): string {
    if (this.isEdit) return 'Sửa thông tin cấu hình mail';
    if (this.isView) return 'Xem thông tin cấu hình mail';
    return 'Thêm mới cấu hình mail';
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  selectTab(index: number) {
    this.selectedTab = index;
    this.cdr.detectChanges();
  }

  ngOnInit(): void {
    this.initForm();
    if (this.isEdit) {
      this.getDetail();
      this.formGroup.get('mailTemplateCode')?.disable();
    }
    if (this.isView) {
      this.getDetail();
      this.formGroup.disable();
    }
  }

  initForm(): void {
    this.formGroup = this.fb.group({
      mailTemplateCode: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\S.*$/),
          Validators.pattern(/^[^.].*$/),
          Validators.pattern(/^[^\/]*$/),
        ],
      ],
      mailTemplateName: ['', [Validators.required]],
      mailSubject: ['', [Validators.required]],
      mailBody: ['', [Validators.required]],
      toEmails: [''],
      ccEmails: [''],
      bccEmails: [''],
    });
  }

  getDetail() {
    this.isLoading = true;
    this.sb.getDetail(this.mailTemplateCode).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.status === 200) {
          this.formGroup.patchValue({
            mailTemplateCode: res.data.mailTemplateCode,
            mailTemplateName: res.data.mailTemplateName,
            mailSubject: res.data.mailSubject,
            mailBody: res.data.mailBody,
            toEmails: res.data.toEmails,
            ccEmails: res.data.ccEmails,
            bccEmails: res.data.bccEmails,
          });
          this.cdr.detectChanges();
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.toastService.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
        this.cdr.detectChanges();
      },
    });
  }

  create(data: EmailTemplate): void {
    this.isLoading = true;
    this.sb.create(data).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.status === 201) {
          this.toastService.showSuccess('Thêm mới thành công!', 'Success');
          this.closeModal(true);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.toastService.showError(err.message || 'Lỗi thêm mới', 'Errors');
      },
    });
  }

  update(data: EmailTemplate): void {
    this.isLoading = true;
    this.sb.update(this.mailTemplateCode, data).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.status === 200) {
          this.toastService.showSuccess('Cập nhật thành công!', 'Success');
          this.closeModal(true);
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.toastService.showError(err.message || 'Lỗi cập nhật', 'Errors');
      },
    });
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      this.toastService.showError('Vui lòng kiểm tra lại thông tin!', 'Error');
      return;
    }
    const data: EmailTemplate = this.formGroup.getRawValue();
    if (this.isEdit) {
      this.update(data);
    } else {
      this.create(data);
    }
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
