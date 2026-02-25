import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject } from '@angular/core';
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
import { EmailSenderDetailConfigComponent } from './email-sender-detail-config/email-sender-detail-config.component';
import { EmailSenderDetailTemplateComponent } from './email-sender-detail-template/email-sender-detail-template.component';
import {
  Action,
  BtnComponent,
  DataDialog,
  TabFlexComponent,
  TabItem,
  ToastService,
} from '@epas/core';
import { EmailSenderConfigService } from '@/services/email-sender-config.service';
import { EmailSenderConfig, ListBranch } from '@/interfaces/email-sender-config.interface';
import { EmailTemplateModel } from '@/interfaces/email-template.interface';

@Component({
  selector: 'app-email-sender-detail',
  imports: [
    ReactiveFormsModule,
    CommonModule,
    BtnComponent,
    TabFlexComponent,
    EmailSenderDetailTemplateComponent,
    EmailSenderDetailConfigComponent,
  ],
  templateUrl: './email-sender-detail.component.html',
  styleUrl: './email-sender-detail.component.scss',
})
export class EmailSenderDetailComponent {
  private readonly fb = inject(FormBuilder);
  private readonly emailSenderConfigService = inject(EmailSenderConfigService);
  private readonly toast = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<EmailSenderDetailComponent>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly resource = inject(MAT_DIALOG_DATA) as DataDialog<EmailSenderConfig>;

  // ========== STATE ==========
  selectedTab = 0;
  isLoading = false;
  formGroup!: FormGroup;

  action: Action = this.resource.action;
  id: number = this.resource.data?.id ?? 0;
  tabs: TabItem[] = [
    { id: 0, label: 'Cấu hình Email' },
    { id: 1, label: 'Địa chỉ Email' },
  ];

  // data
  listBranch: { label: string; value: string; name: string }[] = [];
  emailTemplate: EmailTemplateModel[] = [];
  templateIds: number[] = [];

  // ========== GETTERS ==========
  get isView(): boolean {
    return this.action === Action.VIEW;
  }

  get isEdit(): boolean {
    return this.action === Action.EDIT;
  }

  get isAdd(): boolean {
    return this.action === Action.ADD;
  }

  get title(): string {
    if (this.isEdit) return 'Chỉnh sửa cấu hình mail gửi';
    if (this.isView) return 'Xem cấu hình mail gửi';
    return 'Thêm mới cấu hình mail gửi';
  }

  getControl(name: string): FormControl {
    return this.formGroup.get(name) as FormControl;
  }

  // ========== INIT ==========
  constructor() {
    queueMicrotask(() => {
      this.initForm();
      this.getListBranch();

      if (this.isEdit || this.isView) this.getDetail();
      if (this.isView) {
        this.formGroup.disable();
      } else if (this.isEdit) {
        this.formGroup.get('mailCode')?.disable();
      }
    });
  }

  private initForm(): void {
    this.formGroup = this.fb.group({
      orgCode: [''],
      mailCode: [''],
      mailFrom: ['', Validators.required],
      mailFromName: [''],
      mailPassword: ['', Validators.required],
      isEncrypted: [false],
      host: [''],
      port: [''],
      isUseSsl: [false],
      mailProtocol: [''],
      templateIds: [[]],
    });
  }

  // ========== TABS ==========
  selectTab(index: number) {
    this.selectedTab = index;
    this.cdr.markForCheck();
  }

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
  }

  // ========== BRANCH ==========
  private getListBranch(): void {
    this.emailSenderConfigService
      .listBranch()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          if (res.status === 200) {
            const allOption = { label: 'Tất cả', value: '%', name: 'Tất cả' };
            this.listBranch = [
              allOption,
              ...res.data.map((b: ListBranch) => ({
                label: `${b.orgCode} - ${b.orgName}`,
                value: b.orgCode,
                name: b.orgName,
              })),
            ];
            if (this.isAdd || this.isEdit)
              this.formGroup.get('orgCode')?.setValue(this.listBranch[0]?.value ?? '%');
          }
        },
        error: () => this.toast.showError('Lỗi tải mã chi nhánh', 'Thất bại'),
      });
  }

  // ========== DETAIL ==========
  private getDetail(): void {
    this.isLoading = true;
    this.emailSenderConfigService
      .getDetail(this.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (res: any) => {
          if (res.status !== 200) return;
          const data = res.data;
          this.formGroup.patchValue({
            mailCode: data.mailCode ?? '',
            mailFrom: data.mailFrom ?? '',
            mailFromName: data.mailFromName ?? '',
            mailPassword: data.mailPassword ?? '',
            isEncrypted: data.isEncrypted ?? false,
            host: data.host ?? '',
            port: data.port ?? '',
            isUseSsl: data.isUseSsl ?? false,
            mailProtocol: data.mailProtocol ?? '',
            orgCode: data.orgCode ?? '',
            templateIds: data.templateIds ?? [],
          });
          this.emailTemplate = data.templateResponses ?? [];
        },
        error: () => this.toast.showError('Lỗi tải dữ liệu', 'Thất bại'),
      });
  }

  onDelete(items: EmailTemplateModel[]): void {
    if (!items?.length) return;
    this.emailTemplate = this.emailTemplate.filter(
      (e) => !items.some((i) => i.mailTemplateCode === e.mailTemplateCode),
    );
    this.formGroup.patchValue({
      templateIds: this.emailTemplate
        .map((i) => i.id)
        .filter((id): id is number => id !== undefined),
    });
  }

  // ========== CRUD ==========
  private create(data: EmailSenderConfig): void {
    this.isLoading = true;
    this.emailSenderConfigService
      .create(data)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (res: any) => {
          if (res.status === 201) {
            this.toast.showSuccess('Thêm mới thành công!', 'Success');
            this.closeModal(true);
          }
        },
        error: () => this.toast.showError('Lỗi thêm mới', 'Thất bại'),
      });
  }

  private update(data: EmailSenderConfig): void {
    this.isLoading = true;
    this.emailSenderConfigService
      .update(this.id, data)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: () => {
          this.toast.showSuccess('Cập nhật thành công!', 'Success');
          this.closeModal(true);
        },
        error: () => this.toast.showError('Lỗi cập nhật', 'Thất bại'),
      });
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      this.toast.showError('Vui lòng kiểm tra lại thông tin!', 'Thất bại');
      return;
    }

    const data: EmailSenderConfig = this.formGroup.getRawValue();
    data.templateIds = this.emailTemplate
      .map((i) => i.id)
      .filter((id): id is number => id !== undefined);
    if (this.action == Action.EDIT) {
      this.update(data);
    }
    if (this.action == Action.ADD) {
      this.create(data);
    }
  }
  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
}
