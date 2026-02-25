import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { catchError, Observable, of, ReplaySubject, switchMap, takeUntil, tap } from 'rxjs';
import { Action, Columns, OptionTable, SearchFilterK, ToastService } from '@mfe/service-common';
import { ServicePackage, ServicePackageSearch, ServicePackageService, StatusServicePackageDetail } from 'mfe-zalo/data-access';
import { MODAL_SIZE } from "regex";
import { ServicePackageDetailComponent } from './service-package-detail/service-package-detail.component';
import { ConfirmDialogComponent } from 'confirm-dialog';

@Component({
  selector: 'lib-service-packages',
  templateUrl: './service-packages.component.html',
  styleUrls: ['./service-packages.component.scss'],
})
export class ServicePackagesComponent implements OnInit, OnDestroy {
  title = "Gói dịch vụ";
  subtitle = "Danh sách gói dịch vụ";
  subPaginatorTexts = [''];

  formSearch: FormGroup;
  data: ServicePackage[] = [];

  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  searchFilter = new SearchFilterK();
  listTThai: { name: string, value: string }[] = [];

  private destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: true,
    selectOne: false,
    add: true,
    download: true,
    deleteAll: true,
    search: true,
    actionDropdown: [
      {
        label: 'Sửa',
        icon: 'edit',
        color: 'primary',
        onClick: (row: ServicePackage) => this.openModal(row.maGoiDvu, Action.EDIT),
      },
      {
        label: 'Xóa',
        icon: 'delete',
        color: 'warn',
        onClick: (row: ServicePackage) => this.openConfirmDelete([row.maGoiDvu]),
      },
    ]
  };

  columns: Columns[] = [
    { name: 'maGoiDvu', label: 'Mã gói dịch vụ' },
    { name: 'tenGoiDvu', label: 'Tên gói dịch vụ' },
    { name: 'mota', label: 'Mô tả', weight: 200 },
    { name: 'tthaiNvu', label: 'Trạng thái hoạt động' },
    { name: 'ngayNhap', label: 'Ngày tạo' },
  ];

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private servicePackageService: ServicePackageService,
  ) { }

  ngOnInit() {
    this.initFormSearch();
    this.loadListTThai();
    this.onSearch();
  }

  initFormSearch() {
    this.formSearch = this.fb.group({
      status: [''],
    });
  }

  ensureListTThaiLoaded(): Observable<any> {
    if (this.listTThai.length) {
      return of(true);
    }
    return this.loadListTThai();
  }

  onSearch() {
    this.isLoading = true;
    const filter: ServicePackageSearch = this.createSearchFilter();

    this.ensureListTThaiLoaded().pipe(
      switchMap(() => this.servicePackageService.findAll(filter)),
      takeUntil(this.destroyed$)
    ).subscribe({
      next: (response: any) => {
        this.data = response.data?.content.map((item: ServicePackage) => ({
          ...item,
          tthaiNvu: this.getNameListTThai(item.tthaiNvu),
        })) || [];
        this.totalItems = response.data?.totalElements || 0;
        this.isLoading = false;
        this.subPaginatorTexts = [`Tổng số gói dịch vụ: ${this.totalItems}`];
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.toastService.showError('Lỗi tải dữ liệu', 'Error');
      },
    });
  }

  loadListTThai(): Observable<any> {
    return this.servicePackageService.getListTThai().pipe(
      takeUntil(this.destroyed$),
      tap((res: any) => {
        const data = res.map((item: StatusServicePackageDetail) => ({
          value: item.maDmucCtiet,
          name: item.tenDmucCtiet
        }));
        this.listTThai = [...data];
      }),
      catchError((err: any) => {
        console.error("Không lấy được danh sách trạng thái: ", err);
        return of([]);
      })
    );
  }

  createSearchFilter(): ServicePackageSearch {
    const searchValue = this.formSearch?.value;
    return {
      tthaiNvu: searchValue?.status || '',
      pageable: {
        pageNumber: this.currentPage,
        // pageSize: this.pageSize,
        pageSize: 999999,
      },
    };
  }

  onSearchAll(filter: string) {
    this.searchFilter.filter = filter;
    this.searchFilter.pageable = {
      pageNumber: this.currentPage,
      pageSize: this.pageSize
    };
    this.onSearch();
  }

  getNameListTThai(value: string): string {
    const item = this.listTThai.find(item => item.value === value);
    return item ? item.name : '';
  }

  onPageChange(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.onSearch();
  }

  onAddClick() {
    this.openModal(null, Action.ADD);
  }

  openModal(maGoiDvu?: any, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ServicePackageDetailComponent, {
      data: {
        data: {
          maGoiDvu: maGoiDvu,
          listTThai: this.listTThai
        },
        action: action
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

  onDeleteAll(event: any) {
    console.log(event);
    const ids = event.rows.map((row: ServicePackage) => row.maGoiDvu);
    this.openConfirmDelete(ids);
  }

  openConfirmDelete(ids: string[]) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
      data: ids.length
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItems(ids)
        }
      }
    });
  };

  deleteItems(ids: string[]) {
    this.servicePackageService.delete(ids).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.toastService.showSuccess('Xóa thành công', 'Success');
        this.onSearch();
      },
      error: (err) => {
        console.error("Xóa thất bại: ", err.error);
        this.toastService.showError('Xóa thất bại');
      }
    });
  }

  downloadExcel(event: any) {
    if (event) {
      this.servicePackageService.downloadExcel().subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, this.subtitle.concat('.xlsx'));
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
