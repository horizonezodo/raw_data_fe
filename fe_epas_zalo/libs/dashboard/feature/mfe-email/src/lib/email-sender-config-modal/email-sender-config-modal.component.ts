import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DataDialog, ToastService, SearchFilter } from '@mfe/service-common';
import { EmailTemplate, EmailTemplateService } from 'admin/data-access';
import { ReplaySubject, takeUntil } from 'rxjs';
import { TableAction, TableColumn, TableConfig } from 'table-select';
import { MatPaginator } from '@angular/material/paginator';

@Component({
  selector: 'lib-email-sender-config-modal',
  templateUrl: './email-sender-config-modal.component.html',
  styleUrls: ['./email-sender-config-modal.component.scss'],
})
export class EmailSenderConfigModalComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  isLoading = false;
  pageSizes = [5, 10, 25, 100];
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  formData: FormGroup;
  dataSelected: EmailTemplate[] = [];
  emailTemplate: EmailTemplate[] = [];
  searchFilter = new SearchFilter();

  private destroyed$ = new ReplaySubject<false>(1);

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
    title: 'Danh sách chọn template mail',
  };

  actions: TableAction[] = [
    {
      label: 'Chọn',
      icon: 'check',
      customType: 'save',
      action: (items: EmailTemplate[]) => this.onSelect(items),
      btnSelect: true,
    },
    {
      label: 'Quay lại',
      customType: 'back',
      action: () => this.onClose(),
    },
  ];

  constructor(
    private dialogRef: MatDialogRef<EmailSenderConfigModalComponent>,
    private toastService: ToastService,
    private changeDetectorRef: ChangeDetectorRef,
    private emailTemplateService: EmailTemplateService,
    @Inject(MAT_DIALOG_DATA) public email: DataDialog<any>
  ) {
    if (email.data) {
      this.formData = email.data.formData;
      this.dataSelected = email.data.dataSelected || [];
    }
  }

  ngOnInit(): void {
    this.loadEmailTemplate();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(false);
    this.destroyed$.complete();
  }

  loadEmailTemplate(): void {
    this.isLoading = true;

    const params = {
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
      filter: this.searchFilter.filter,
    };

    this.emailTemplateService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.emailTemplate = res.data.content.filter(
            (item) => item.mailCode === null
          );
          this.totalItems = res.data.totalElements;
          this.isLoading = false;
          this.changeDetectorRef.detectChanges();
        },
        error: (err) => {
          this.toastService.showError(
            'Lỗi khi tải danh sách cấu hình mail',
            err?.message || 'Errors'
          );
          this.isLoading = false;
          this.changeDetectorRef.detectChanges();
        },
      });
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadEmailTemplate();
  }

  onSelect(items: EmailTemplate[]) {
    if (items.length === 0) return;

    const selectedItems = items.filter(
      (item) =>
        !this.dataSelected.some(
          (selectedItem) =>
            selectedItem.mailTemplateCode === item.mailTemplateCode
        )
    );

    this.dataSelected.push(...selectedItems);

    this.dialogRef.close(selectedItems);

    this.changeDetectorRef.detectChanges();
  }

  onClose() {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }
}
