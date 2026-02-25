import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ReplaySubject, takeUntil, forkJoin } from 'rxjs';
import { Action, Columns, OptionTable, SearchFilter, ToastService } from '@mfe/service-common';
import { CommonData, CommonItem, Service, ServiceSearch, ServiceService } from 'mfe-zalo/data-access';
import { MODAL_SIZE } from "regex";
import { ServiceDetailComponent } from './service-detail/service-detail.component';
import { ConfirmDialogComponent } from 'confirm-dialog';

@Component({
  selector: 'lib-services',
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.scss'],
})
export class ServicesComponent implements OnInit, OnDestroy {
  title = "Dịch vụ";
  subtitle = "Danh sách dịch vụ";
  subPaginatorTexts = ['']

  formSearch: FormGroup;
  data: Service[] = [];
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;
  searchFilter = new SearchFilter();
  commonData: CommonData = {};
  listTThai: CommonItem[] = [];
  listLoaiDvu: CommonItem[] = [];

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
        label: 'Xem',
        icon: 'visibility',
        color: 'primary',
        onClick: (row: Service) => this.openModal(row.maDvu, Action.VIEW),
      },
      {
        label: 'Sửa',
        icon: 'edit',
        color: 'primary',
        onClick: (row: Service) => this.openModal(row.maDvu, Action.EDIT),
      },
      {
        label: 'Xóa',
        icon: 'delete',
        color: 'warn',
        onClick: (row: Service) => this.openConfirmDelete([row.maDvu]),
      },
    ],
  };

  columns: Columns[] = [
    { name: 'maDvu', label: 'Mã dịch vụ' },
    { name: 'tenDvu', label: 'Tên dịch vụ' },
    { name: 'maLoaiDvu', label: 'Mã loại dịch vụ' },
    { name: 'tenLoaiDvu', label: 'Tên loại dịch vụ' },
    { name: 'trangThai', label: 'Trạng thái hoạt động' },
    { name: 'ngayNhap', label: 'Ngày tạo' },
  ];

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private serviceService: ServiceService,
  ) { }

  ngOnInit() {
    this.initFormSearch();
    this.loadCommonData();
    this.onSearch();

  }

  initFormSearch() {
    this.formSearch = this.fb.group({
      loaiDvu: [''],
      trangThaiDvu: [''],
    });
  }

  loadCommonData() {
    const listMdm = ['TTHAI_DVU', 'LOAI_DVU', 'TGIAN_GUI', 'HINH_THUC_GUI'];
    const requests = listMdm.map(mdm => this.serviceService.getCommonData(mdm, ''));

    forkJoin(requests).subscribe({
      next: (responses: any[]) => {
        responses.forEach((res, index) => {
          if (res?.status === 200 && res.data) {
            const data = res.data.map((item: any) => ({
              name: item.tenDmucCtiet,
              value: item.maDmucCtiet,
            }));
            const key = listMdm[index];
            this.commonData[key] = data;
            if (key === 'TTHAI_DVU') {
              this.listTThai = [{ name: 'Tất cả', value: '' }, ...data];
            } else if (key === 'LOAI_DVU') {
              this.listLoaiDvu = [{ name: 'Tất cả', value: '' }, ...data];
            }
          }
        });

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Lỗi khi tải dữ liệu chung:', err);
      }
    });
  }


  onSearch() {
    this.isLoading = true;
    const filter: ServiceSearch = this.createSearchFilter();

    this.serviceService.findAll(filter).pipe(takeUntil(this.destroyed$)).subscribe({
      next: (response: any) => {
        this.data = response.data?.content || [];
        this.totalItems = response.data?.totalElements || 0;
        this.isLoading = false;
        this.subPaginatorTexts = [`Tổng số dịch vụ: ${this.totalItems}`];
        this.cdr.detectChanges();
      },
      error: () => {
        this.isLoading = false;
        this.toastService.showError('Lỗi tải dữ liệu', 'Error');
        this.cdr.detectChanges();
      },
    });
  }

  createSearchFilter(): ServiceSearch {
    const searchValue = this.formSearch.getRawValue();
    return {
      loaiDvu: searchValue.loaiDvu,
      trangThaiDvu: searchValue.trangThaiDvu,
      // pageable: {
      //   pageNumber: this.currentPage,
      //   pageSize: this.pageSize,
      // },
    };
  }

  onPageChange(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.onSearch();
  }

  onAddClick() {
    this.openModal(undefined, Action.ADD);
  }

  openModal(maDvu?: string, action?: string) {
    const data = {
      maDvu,
      commonData: this.commonData,
    }
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(ServiceDetailComponent, {
      data: { data, action: action },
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
  };

  onDeleteAll(event: any) {
    const ids = event.rows.map((row: Service) => row.maDvu);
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
    this.serviceService.delete(ids).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        this.toastService.showSuccess('Xóa thành công', 'Success');
        this.onSearch();
      },
      error: (err) => {
        console.log(err.error);
        this.toastService.showError('Xóa thất bại', err.error.Error);
      }
    });
  }

  onRefresh() {
    this.formSearch.patchValue({
      loaiDvu: '',
      trangThaiDvu: '',
    });
    this.onSearch();
  }


  downloadExcel(event: any) {
    if (event) {
      const searchValue = this.createSearchFilter();

      this.serviceService.downloadExcel(searchValue).subscribe({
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
