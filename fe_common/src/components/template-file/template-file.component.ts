import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { TempalteFileDetailsComponent } from './template-file-details/template-file-details.component';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { TemplateFile, TemplateFileSearch } from '@/interfaces/template-file.interface';
import { TemplateFileService } from '@/services/template-file.service';

@Component({
  selector: 'app-template-file',
  imports: [TitleFlexComponent, BtnComponent, TbBeComponent],
  templateUrl: './template-file.component.html',
  styleUrls: ['./template-file.component.scss'],
})
export class ManagementTempalteFileComponent implements OnInit, OnDestroy {
  title = 'Thông tin template file';
  subTitle = 'Danh sách template file';
  formSearch!: FormGroup;
  dataTable: TemplateFile[] = [];
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  isLoading = true;

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
  };

  actions: ActionTbbeConfig[] = [
    {
      type: 'view',
      onClick: (row: TemplateFile) => this.openModal(row, Action.VIEW),
    },
    {
      type: 'edit',
      onClick: (row: TemplateFile) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: TemplateFile) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbbeConfig[] = [
    { key: 'templateCode', label: 'Mã file template' },
    { key: 'fileName', label: 'Tên file template' },
    { key: 'fileMappingPath', label: 'Tên file mapping' },
    { key: 'description', label: 'Mô tả' },
  ];

  private readonly templateFileService = inject(TemplateFileService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);

  ngOnInit() {
    this.getData();
  }

  private filter(): TemplateFileSearch {
    return {
      pageable: {
        page: this.pageIndex,
        size: this.pageSize,
      },
    };
  }

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'templateCode,desc',
    };

    this.templateFileService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (data: any) => {
          this.dataTable = data.content;
          this.totalElements = data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm;
    this.getData();
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(TempalteFileDetailsComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: TemplateFile) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.templateCode);
        }
      },
    });
  }

  deleteItem(templateCode: string): void {
    this.templateFileService.delete(templateCode).subscribe({
      next: () => {
        this.getData();
        this.toastService.showSuccess('Xóa thành công', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Lỗi');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const searchValue = this.filter();
      searchValue.label = this.columns.map((col) => ({
        key: col.key,
        value: col.label,
      }));

      const fileName = 'danh-sach-template-file';
      this.templateFileService.downloadExcel(searchValue, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (y) => {
          this.toastService.showError('Lỗi tải file', 'Lỗi');
        },
      });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = globalThis.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    globalThis.URL.revokeObjectURL(url);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
