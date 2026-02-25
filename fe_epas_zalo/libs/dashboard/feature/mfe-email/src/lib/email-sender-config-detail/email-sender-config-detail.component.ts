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
import { MODAL_SIZE } from 'regex';
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialog,
} from '@angular/material/dialog';
import {
  Action,
  DataDialog,
  ToastService,
  SearchFilter,
} from '@mfe/service-common';
import {
  ListBranch,
  EmailTemplate,
  EmailSenderConfig,
  EmailSenderConfigService,
} from 'admin/data-access';
import { finalize, ReplaySubject, takeUntil } from 'rxjs';
import { TableAction, TableColumn, TableConfig } from 'table-select';
import { EmailSenderConfigModalComponent } from '../email-sender-config-modal/email-sender-config-modal.component';

@Component({
  selector: 'lib-email-sender-config-detail',
  templateUrl: './email-sender-config-detail.component.html',
  styleUrls: ['./email-sender-config-detail.component.scss'],
})
export class EmailSenderConfigDetailComponent implements OnInit, OnDestroy {
  selectedTab = 0;
  formGroup: FormGroup;
  action: Action;
  id: number;
  isLoading = false;
  pageSizes = [5, 10, 25, 100];
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  searchFilter = new SearchFilter();
  columns: TableColumn[] = [
    {
      key: 'mailTemplateCode',
      label: 'Mã code mail',
      sortable: true,
      primaryKey: true,
    },
    { key: 'mailTemplateName', label: 'Tên cấu hình mail', sortable: true },
  ];

  config: TableConfig = {
    title: 'Danh sách template mail',
    showSearch: false,
  };

  actions: TableAction[] = [
    {
      label: 'Thêm mới',
      icon: 'add',
      customType: 'add',
      action: () => this.onAdd(),
    },
    {
      label: 'Xóa',
      icon: 'delete',
      customType: 'cancel',
      width: 80,
      action: (items: EmailTemplate[]) => this.onDelete(items),
      btnSelect: true,
    },
  ];

  templateIds: number[] = [];
  emailTemplate: EmailTemplate[] = [];
  listBranch: { label: string; value: string; name: string }[] = [];

  private destroyed$ = new ReplaySubject<false>(1);

  constructor(
    private formBuilder: FormBuilder,
    private emailSenderConfigService: EmailSenderConfigService,
    private toastService: ToastService,
    private changeDetectorRef: ChangeDetectorRef,
    private dialog: MatDialog,
    private matDialogRef: MatDialogRef<EmailSenderConfigDetailComponent>,
    @Inject(MAT_DIALOG_DATA) public resource: DataDialog<EmailSenderConfig>
  ) {
    this.action = resource.action;
    this.id = resource.data?.id;
  }

  get isView(): boolean {
    return this.action === Action.VIEW;
  }

  get isEdit(): boolean {
    return this.action === Action.EDIT;
  }

  get isAdd(): boolean {
    return !this.isView && !this.isEdit;
  }

  get title(): string {
    if (this.isEdit) return 'Chỉnh sửa cấu hình mail gửi';
    if (this.isView) return 'Xem cấu hình mail gửi';
    return 'Thêm mới cấu hình mail gửi';
  }

  getControl(controlName: string): FormControl {
    return this.formGroup.get(controlName) as FormControl;
  }

  selectTab(index: number) {
    this.selectedTab = index;
    this.changeDetectorRef.detectChanges();
  }

  ngOnInit(): void {
    this.initForm();
    this.getListBranch();

    if (this.isView || this.isEdit) {
      this.getDetail();
    }

    if (this.isView) {
      this.actions = [];
      this.formGroup.disable();
    } else if (this.isEdit) {
      this.formGroup.get('mailCode')?.disable();
    } else if (this.isAdd) {
      this.formGroup.get('mailCode')?.disable();
    }
  }

  openModal() {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(EmailSenderConfigModalComponent, {
      data: {
        formData: this.formGroup,
        dataSelected: this.emailTemplate,
      },
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.emailTemplate = [...this.emailTemplate, ...res];
          this.formGroup.patchValue({
            templateIds: this.emailTemplate
              .map((item) => item.id)
              .filter((id): id is number => id !== undefined),
          });
        }
      },
    });
  }

  onAdd() {
    this.openModal();
  }

  initForm(): void {
    this.formGroup = this.formBuilder.group({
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

  onListBranchChange(event: any) {
    if (event) {
      const selectedItem = this.listBranch.find(
        (item) => item.value === event.value
      );
      if (selectedItem) {
        this.formGroup.get('orgCode')?.setValue(selectedItem.value);
      }
    }
  }

  getListBranch() {
    this.emailSenderConfigService
      .listBranch()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          if (res.status === 200) {
            const allOption = {
              label: 'Tất cả',
              value: '%',
              name: 'Tất cả',
            };

            this.listBranch = [
              allOption,
              ...res.data.map((item: ListBranch) => ({
                label: `${item.orgCode} - ${item.orgName}`,
                value: item.orgCode,
                name: item.orgName,
              })),
            ];

            if (this.isAdd || this.isEdit) {
              this.formGroup
                .get('orgCode')
                ?.setValue(this.listBranch[0]?.value ?? '%');
            }
          }
        },
        error: (err) => {
          this.toastService.showError(
            err?.error?.message || 'Lỗi tải mã chi nhánh',
            'Errors'
          );
        },
      });
  }

  getDetail(): void {
    this.isLoading = true;
    this.emailSenderConfigService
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
            const data = res.data;
            this.formGroup.patchValue({
              mailCode: data.mailCode || '',
              mailFrom: data.mailFrom || '',
              mailFromName: data.mailFromName || '',
              mailPassword: data.mailPassword || '',
              isEncrypted: data.isEncrypted || false,
              host: data.host || '',
              port: data.port || '',
              isUseSsl: data.isUseSsl || false,
              mailProtocol: data.mailProtocol || '',
              orgCode: data.orgCode || '',
              templateIds: data.templateIds || [],
            });

            if (data.templateResponses && data.templateResponses.length > 0) {
              this.emailTemplate = data.templateResponses;
            }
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

  create(data: EmailSenderConfig): void {
    this.isLoading = true;
    this.emailSenderConfigService
      .create(data)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => {
          this.isLoading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (res) => {
          if (res.status === 201) {
            this.toastService.showSuccess('Thêm mới thành công!', 'Success');
            this.closeModal(true);
          }
        },
        error: (err) => {
          this.toastService.showError(
            err?.error?.message || 'Lỗi thêm mới',
            'Errors'
          );
        },
      });
  }

  update(data: EmailSenderConfig): void {
    this.isLoading = true;
    this.emailSenderConfigService
      .update(this.id, data)
      .pipe(
        takeUntil(this.destroyed$),
        finalize(() => {
          this.isLoading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Cập nhật thành công!', 'Success');
          this.closeModal(true);
        },
        error: (err) => {
          this.toastService.showError(
            err?.error?.message || 'Lỗi cập nhật',
            'Errors'
          );
        },
      });
  }

  onSubmit(): void {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      this.toastService.showError('Vui lòng kiểm tra lại thông tin!', 'Error');
      return;
    }

    const data: EmailSenderConfig = this.formGroup.getRawValue();

    if (this.emailTemplate.length > 0) {
      data.templateIds = this.emailTemplate
        .map((item) => item.id)
        .filter((id): id is number => id !== undefined);
    }

    if (this.isEdit) {
      this.update(data);
    } else {
      this.create(data);
    }
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  closeModal(ok: boolean): void {
    this.matDialogRef.close(ok);
  }

  onDelete(items: EmailTemplate[]): void {
    if (items.length === 0) {
      return;
    }

    this.emailTemplate = this.emailTemplate.filter(
      (item) => !items.some((i) => i.mailTemplateCode === item.mailTemplateCode)
    );
    this.formGroup.patchValue({
      templateIds: this.emailTemplate
        .map((item) => item.id)
        .filter((id): id is number => id !== undefined),
    });
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }
}
