import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MatPaginator } from '@angular/material/paginator';
import { ResourceDetailComponent } from './resource-detail/resource-detail.component';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  SearchFilter,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { Resource, ResourceSearch } from '@/interfaces/resource.interface';
import { ResourceService } from '@/services/resource.service';

@Component({
  selector: 'app-resource',
  templateUrl: './resource.component.html',
  styleUrls: ['./resource.component.scss'],
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    FormsModule,
    MatButtonModule,
    TbBeComponent,
    TitleFlexComponent,
    BtnComponent,
  ],
})
export class ResourceComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  readonly title = 'Thông tin loại tài nguyên';
  readonly subtitle = 'Danh sách loại tài nguyên';
  pageSizes = [5, 10, 25, 100];

  isLoading = true;
  pageSize = 10;
  totalItems = 0;
  currentPage = 0;
  resource: Resource[] = [];
  searchFilter = {} as SearchFilter;

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    showHeader: true,
  };

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: Resource) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: Resource) => this.openConfirmDelete(row),
    },
  ];

  columns: ColumnsTbbeConfig[] = [
    { key: 'resourceTypeCode', label: 'Mã loại tài nguyên', width: '200px' },
    { key: 'resourceTypeName', label: 'Tên loại tài nguyên', width: '500px' },
  ];

  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  private readonly md = inject(MatDialog);
  private readonly resourceService = inject(ResourceService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);

  ngOnInit(): void {
    this.loadResources();
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }

  loadResources(resetPagination = false): void {
    this.isLoading = true;

    if (resetPagination) {
      this.resetPagination();
    }

    const params = {
      filter: this.searchFilter.filter,
      pageable: {
        page: this.currentPage,
        size: this.pageSize,
      },
    };

    this.resourceService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          if (res.status === 200 && res.data) {
            this.resource = res.data.content;
            this.totalItems = res.data.totalElements;
          } else {
            this.resource = [];
            this.totalItems = 0;
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi khi tải danh sách tài nguyên', 'Lỗi');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  onViewAll(): void {
    this.isLoading = true;

    const params = {
      filter: this.searchFilter.filter,
      pageable: {
        page: 0,
        size: this.totalItems || 999,
      },
    };

    this.resourceService
      .getAll(params)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          if (res.status === 200 && res.data) {
            this.resource = res.data.content;
            this.totalItems = res.data.totalElements;
            if (!this.pageSizes.includes(this.totalItems)) {
              this.pageSizes = [...this.pageSizes, this.totalItems].sort((a, b) => a - b);
            }
            this.pageSize = this.totalItems;
            this.currentPage = 0;
          } else {
            this.resource = [];
            this.totalItems = 0;
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi khi tải danh sách tài nguyên', 'Lỗi');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  openModal(data?: Resource, action?: string): void {
    const dialogRef = this.md.open(ResourceDetailComponent, {
      data: { data, action },
      ...MODAL_SIZE.LARGE,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((result) => {
        if (result) {
          this.loadResources();
        }
      });
  }

  onRowDoubleClick(row: Resource): void {
    this.openModal(row, Action.VIEW);
  }

  openConfirmDelete(row: Resource): void {
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe((confirmed) => {
        if (confirmed && row?.id) {
          this.deleteItem(row.id);
        }
      });
  }

  deleteItem(id: string): void {
    this.resourceService
      .delete(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => {
          this.toastService.showSuccess('Xóa thành công', 'Thành công');
          this.loadResources();
        },
        error: () => {
          this.toastService.showError('Xóa thất bại', 'Lỗi');
        },
      });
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

  private getSearchParams(): ResourceSearch {
    return {
      filter: this.searchFilter.filter,
      labels: this.columns.map((col) => col.label).filter((label) => !!label),
    };
  }

  downloadExcel(event: boolean) {
    if (event) {
      const searchValue = this.getSearchParams();
      const fileName = 'Danh_sach_loai_tai_nguyen';
      this.resourceService.downloadExcel(searchValue).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Lỗi tải file', 'Lỗi');
        },
      });
    }
  }

  private resetPagination(): void {
    this.currentPage = 0;
    this.pageSize = 10;
    if (this.paginator) {
      this.paginator.pageIndex = 0;
      this.paginator._changePageSize(this.pageSize);
    }
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchFilter.filter = dataSearch.searchTerm;
    this.loadResources();
  }
}
