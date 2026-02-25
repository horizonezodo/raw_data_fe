import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil } from 'rxjs';
import { Columns, OptionTable, SearchFilter, ToastService } from '@mfe/service-common';
import { DviItem, ZOA, ZOASearch, ZOAService } from 'mfe-zalo/data-access';
import { ZOADetailComponent } from './ZOA-detail/ZOA-detail.component';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { ZOAReturnComponent } from './ZOA-return/ZOA-return.component';

@Component({
  selector: 'lib-zoa',
  templateUrl: './ZOA.component.html',
  styleUrls: ['./ZOA.component.scss'],
})
export class ZOAComponent implements OnInit, OnDestroy {
  title = "Thuê bao";
  subtitle = "Danh sách ZOA ID";
  listZOA: ZOA[];
  listDvi: DviItem[];
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  searchFilter = new SearchFilter();

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: false,
    selectOne: false,
    add: true,
    download: true,
    deleteAll: false,
    search: true,
    action: [
      {
        icon: 'delete',
        color: 'warn',
        onClick: (row: ZOA) => this.openConfirmDelete(row.maZoa),
      },
    ],
  };

  columns: Columns[] = [
    { name: 'maDvi', label: 'Mã đơn vị' },
    { name: 'maZoa', label: 'ZOA ID' },
    { name: 'tenZoa', label: 'Tên ZOA' },
    { name: 'tenDvi', label: 'Tên đơn vị' },
    { name: 'tenVtat', label: 'Tên viết tắt' },
  ];

  constructor(
    private dialog: MatDialog,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private ZOAService: ZOAService,
    private route: ActivatedRoute,
    private router: Router,
  ) { }

  statisticsList: { label: string; value: number }[] = [];

  ngOnInit() {
    this.onSearch();
    this.initResult();
    this.loadDvi();
  }

  initResult() {
    this.route.queryParams.pipe(takeUntil(this.destroyed$)).subscribe((params) => {
      const result = params['result'];
      const tenZOA = params['tenZOA'];
      if (result === 'success') {
        this.openModelReturn('Liên kết OA thành công!', `Tên ZOA: ${tenZOA}`);
      } else if (result === 'failed') {
        this.openModelReturn('Liên kết OA thất bại!', 'Vui lòng thử lại sau.');
      }
    });
  }

  openModelReturn(title: string, subTitle: string): void {
    const sizeModal = MODAL_SIZE.SMALL;
    const dialogRef = this.dialog.open(ZOAReturnComponent, {
      data: { title, subTitle },
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.router.navigate([], {
            relativeTo: this.route,
            queryParams: null,
          }).then(() => {
            this.onSearch();
          });
        },
      });
  }

  onSearch() {
    this.isLoading = true;

    this.ZOAService.findAll(this.searchFilter).pipe(takeUntil(this.destroyed$)).subscribe({
      next: (response: any) => {
        this.listZOA = response.data?.content || [];
        this.totalItems = response.data?.totalElements || 0;
        this.statisticsList = [{ label: 'Tổng số OA ID', value: this.totalItems }]
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
      },
    });
  }

  onSearchAll(filter: string) {
    this.searchFilter.filter = filter;
    this.searchFilter.pageable = {
      page: this.currentPage,
      size: this.pageSize
    };
    this.onSearch();
  }

  onPageChange(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.onSearch();
  }

  loadDvi() {
    this.ZOAService.getAllDvi().pipe(takeUntil(this.destroyed$)).subscribe({
      next: (res: any) => {
        if (res.data && typeof res.data === 'object') {
          this.listDvi = Object.entries(res.data).map(([key, value]) => ({
            maDvi: key,
            tenDvi: value as string,
          }));
        } else {
          this.listDvi = [];
        }
      },
      error: (err) => {
        console.log("Lỗi lấy danh sách tên đơn vị", err);
      }
    });
  }


  onAddClick() {
    this.openModal();
  }

  openModal() {
    const sizeModal = MODAL_SIZE.MEDIUM;
    const dialogRef = this.dialog.open(ZOADetailComponent, {
      data: {
        data: {
          listDvi: this.listDvi,
        },
      },
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.onSearch();
        }
      }
    });
  }

  openConfirmDelete(maZOA: string) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.onDelete(maZOA)
        }
      }
    });
  }

  onDelete(maZOA: string) {
    this.isLoading = true;
    this.ZOAService.delete(maZOA).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.toastService.showSuccess('Xóa thành công!', 'Success');
        this.isLoading = false;
        this.onSearch();
      },
      error: () => {
        this.toastService.showError('Xóa thất bại!', 'Errors');
        this.isLoading = false;
      }
    });
  }

  private filter(): ZOASearch {
    return {
      label: this.columns.map((col => col.label)),
      pageable: {
        page: this.currentPage,
        size: this.pageSize
      }
    };
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'Danh sách ZOA ID';
      const data = this.filter();
      this.ZOAService.downloadExcel(data, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (e: any) => {
          console.error(e);
          this.toastService.showError('Lỗi tải file', 'Errors');
        }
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
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
