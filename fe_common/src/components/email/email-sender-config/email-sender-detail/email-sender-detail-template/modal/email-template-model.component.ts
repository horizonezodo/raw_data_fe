import { EmailTemplateModel } from '@/interfaces/email-template.interface';
import { EmailTemplateService } from '@/services/email-template.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import {
  BtnComponent,
  ColumnsTbbeConfig,
  DataDialog,
  SearchChangedEvent,
  SearchFilter,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';

@Component({
  selector: 'app-email-template-model',
  imports: [ReactiveFormsModule, CommonModule, TitleFlexComponent, BtnComponent, TbBeComponent],
  templateUrl: './email-template-model.component.html',
  styleUrl: './email-template-model.component.scss',
})
export class EmailTemplateModelComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  private readonly dialogRef = inject(MatDialogRef<EmailTemplateModelComponent>);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly emailTemplateService = inject(EmailTemplateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly dlgData = inject(MAT_DIALOG_DATA) as DataDialog<{
    formData: FormGroup;
    dataSelected: EmailTemplateModel[];
  }>;
  private readonly toastService = inject(ToastService);

  // ====== State ======
  title = 'Danh sách chọn template mail';
  isLoading = false;
  // Pagination
  pageSizes = [5, 10, 25, 100];
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;

  // Data binding in/out
  formData!: FormGroup;
  dataSelected: EmailTemplateModel[] = [];
  data: EmailTemplateModel[] = [];

  searchFilter: SearchFilter = {
    filter: '',
    pageable: {
      page: this.currentPage,
      size: this.pageSize,
    },
  };

  // Table metadata
  columns: ColumnsTbbeConfig[] = [
    { key: 'mailTemplateCode', label: 'Mã code mail' },
    { key: 'mailTemplateName', label: 'Tên cấu hình mail', width: '250px' },
  ];

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: false,
    emitOnSortChange: false,
    showHeader: true,
  };

  constructor() {
    this.formData = this.dlgData?.data?.formData;
    this.dataSelected = this.dlgData?.data?.dataSelected ?? [];
    queueMicrotask(() => this.loadEmailTemplate());
  }

  loadEmailTemplate(): void {
    this.isLoading = true;
    this.emailTemplateService
      .getAll(this.searchFilter)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res: any) => {
          const content = res?.data?.content ?? [];
          this.data = content.filter((item: EmailTemplateModel) => item.mailCode === null);
          this.totalItems = this.data.length;
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.toastService.showError('Lỗi khi tải danh sách cấu hình mail', 'Thất bại');
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }
  // ====== Pagination ======
  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchFilter = {
      ...this.searchFilter,
      filter: dataSearch.searchTerm,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };
    this.loadEmailTemplate();
  }

  // ====== Selection ======
  onSelect(items: EmailTemplateModel[]): void {
    if (!items?.length) return;
    const nonDup = items.filter(
      (item) => !this.dataSelected.some((s) => s.mailTemplateCode === item.mailTemplateCode),
    );
    if (!nonDup.length) {
      this.dialogRef.close([]);
      return;
    }
    this.dataSelected.push(...nonDup);
  }

  onAddSelected(): void {
    if (!this.dataSelected.length) {
      this.toastService.showWarning('Vui lòng chọn ít nhất một template để thêm', 'Warning');
      return;
    }
    this.dialogRef.close(this.dataSelected);
  }

  // ====== Close ======
  onClose(): void {
    this.dialogRef.close();
  }
}
