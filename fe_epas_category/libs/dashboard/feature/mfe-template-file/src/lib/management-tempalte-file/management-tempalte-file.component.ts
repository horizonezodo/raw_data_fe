import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Action, ToastService } from '@mfe/service-common';
import {
  TemplateFile,
  TemplateFileSearch,
  TemplateFileService,
} from 'admin/data-access';
import { MODAL_SIZE } from 'regex';
import { TempalteFileDetailComponent } from './tempalte-file-detail/tempalte-file-detail.component';
import { FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'tb-be';

@Component({
  selector: 'lib-management-tempalte-file',
  templateUrl: './management-tempalte-file.component.html',
  styleUrls: ['./management-tempalte-file.component.scss'],
})
export class ManagementTempalteFileComponent implements OnInit, OnDestroy {
  title = 'Thông tin template file';
  subtitle = 'Danh sách template file';
  formSearch: FormGroup;
  dataTable: TemplateFile[];
  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  isLoading = true;

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    add: false,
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
    { key: 'description', label: 'Mô tả' },
  ];

  constructor(
    private dialog: MatDialog,
    private templateFileService: TemplateFileService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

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
        next: (data) => {
          this.dataTable = data.content;
          this.totalElements = data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
          console.log(err.message);
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onAdd(){
    this.openModal(null, Action.ADD)
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm;
    this.getData();
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(TempalteFileDetailComponent, {
      data: { data, action: action },
      width: sizeModal.width,
      height: sizeModal.height,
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
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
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
        this.toastService.showSuccess('Xóa thành công', 'Success');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại', 'Errors');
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
        error: (e: any) => {
          console.error(e);
          this.toastService.showError('Lỗi tải file', 'Errors');
        },
      });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
