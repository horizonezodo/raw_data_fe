import { Tenant } from '@/interfaces/tenant.interface';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import {
  TitleFlexComponent,
  BtnComponent,
  TbBeComponent,
  TbbeConfig,
  ColumnsTbbeConfig,
  ActionTbbeConfig,
  Action,
  ToastService,
  SearchChangedEvent,
  ConfirmDialogComponent,
  MODAL_SIZE,
} from '@epas/core';
import { ReplaySubject, takeUntil } from 'rxjs';
import { TenantDetailComponent } from './tenant-detail/tenant-detail.component';
import { TenantService } from '@/services/tenant.service';

@Component({
  selector: 'app-tenant',
  imports: [TitleFlexComponent, BtnComponent, TbBeComponent],
  templateUrl: './tenant.component.html',
  styleUrl: './tenant.component.scss',
})
export class TenantComponent implements OnInit, OnDestroy {
  private readonly dialog = inject(MatDialog);
  private readonly tenantService = inject(TenantService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);

  title = 'Danh sách TENANT';
  subTitle = 'Quản lý Tenant';
  currentPage = 0;
  totalItems = 0;
  isLoading = true;
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  dataTable: Tenant[] = [];

  tbConfig: TbbeConfig = {
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'tenantId', label: 'Tenant Id' },
    { key: 'dbType', label: 'DB Type' },
    { key: 'username', label: 'Username' },
    { key: 'active', label: 'Active' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'view',
      onClick: (row: Tenant) => this.openModal(row, Action.VIEW),
    },
    {
      type: 'delete',
      onClick: (row: Tenant) => this.openConfirmDelete(row),
    },
  ];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  getData() {
    this.isLoading = true;

    const params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.filter = this.searchTerm;

    this.tenantService.search(params).subscribe({
    
      next: (res: any) => {
        this.dataTable = res.data.content;
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }
  //
  // resetPage() {
  //   (this.currentPage = 0), (this.pageSize = 10);
  // }

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  filter = '';

  openConfirmDelete(row: Tenant) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteData(row);
        }
      },
    });
  }

  deleteData(row: Tenant) {
    if (row.id) {
      this.tenantService
        .delete(row.id)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.getData();
            this.toastService.showSuccess('Xóa thành công', 'Thành công');
          },
          error: () => {
            this.toastService.showError('Xóa thất bại', 'Thất bại');
          },
        });
    }
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(TenantDetailComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.LARGE,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0;
          this.pageSize = 10;
          this.getData();
        }
      },
    });
  }
  ngOnInit(): void {
    this.getData();
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
