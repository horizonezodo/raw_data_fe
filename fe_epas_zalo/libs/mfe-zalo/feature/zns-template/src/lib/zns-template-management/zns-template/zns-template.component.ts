import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormGroup } from '@angular/forms';

import {
  Action,
  Columns,
  OptionTable,
  SearchFilter,
  ToastService,
} from '@mfe/service-common';
import {
  ZnsTemplate,
  ZnsTemplateDetail,
  ZnsTemplateSearch,
  ZnsTemplateService,
} from 'mfe-zalo/data-access';

import { MODAL_SIZE } from 'regex';
import { ReplaySubject, takeUntil } from 'rxjs';
import { ConfirmDialogComponent } from 'confirm-dialog';
import { ZnsTemplateDetailComponent } from './zns-template-detail/zns-template-detail.component';
import { SyncDataModalComponent } from './sync-data-modal/sync-data-modal.component';
import { ParameterConfigurationComponent } from './parameter-configuration/parameter-configuration.component';

@Component({
  selector: 'lib-zns-template',
  templateUrl: './zns-template.component.html',
  styleUrls: ['./zns-template.component.scss'],
})
export class ZnsTemplateComponent implements OnInit, OnDestroy {
  @ViewChild('myInput') myInputElementRef: ElementRef;
  title = 'Mẫu ZNS';
  subtitle = 'Danh sách mẫu ZNS';
  isLoading = true;
  data: ZnsTemplate[] = [];
  formSearch: FormGroup;
  pageSize: number = 10;
  totalItems: number = 0;
  currentPage: number = 0;
  searchFilter = new SearchFilter();
  listNoiDungMau: { name: string; value: string }[] = [
    { name: 'Tất cả', value: '' },
  ];
  listTrangThaiMau: { name: string; value: string }[] = [
    { name: 'Tất cả', value: '' },
  ];
  listTrangThaiNVu: { name: string; value: string }[] = [
    { name: 'Tất cả', value: '' },
  ];
  listTenDonVi: { name: string; value: string }[] = [
    { name: 'Tất cả', value: '' },
  ];
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: false,
    selectOne: false,
    add: false,
    download: true,
    deleteAll: false,
    search: true,
    syncData: true,
    actionDropdown: [
      {
        label: 'Gửi duyệt',
        icon: 'send',
        color: 'primary',
        onClick: (row: ZnsTemplate) => this.onSend(row),
      },
      {
        label: 'Cấu hình tham số',
        icon: 'edit',
        color: 'accent',
        onClick: (row: ZnsTemplate) => this.openCauHinhTso(row),
      },
      // {
      //   label: 'Sửa',
      //   icon: 'edit',
      //   color: 'accent',
      //   onClick: (row: ZnsTemplate) => this.openModal(row, Action.EDIT),
      // },
      {
        label: 'Xóa',
        icon: 'delete',
        color: 'warn',
        onClick: (row: ZnsTemplate) => this.openConfirmDelete(row),
      },
    ],
  };
  columns: Columns[] = [
    { name: 'maDvi', label: 'Mã đơn vị' },
    { name: 'tenDvi', label: 'Tên đơn vị' },
    { name: 'zoaId', label: 'ZOA ID' },
    { name: 'maMau', label: 'Mã mẫu ZNS' },
    { name: 'maMauDtac', label: 'Mã mẫu đối tác' },
    { name: 'tenMau', label: 'Tên mẫu ZNS' },
    { name: 'loaiZns', label: 'Loại nội dung mẫu ZNS' },
    { name: 'maCluongMau', label: 'Chất lượng gửi tin' },
    { name: 'donGia', label: 'Đơn giá' },
    { name: 'tthaiZns', label: 'Trạng thái Zalo' },
    { name: 'lyDo', label: 'Lý do' },
  ];
  constructor(
    private fb: FormBuilder,
    private md: MatDialog,
    private znsTemplateService: ZnsTemplateService,
    private cdr: ChangeDetectorRef,
    private ts: ToastService
  ) {}

  ngOnInit() {
    this.initForm();
    this.onSearch();
    this.getTenNoiDungMau();
    this.getTenTrangThaiMau();
    this.getTenTrangThaiNvu();
    this.getTenDonVi();
  }
  initForm() {
    this.formSearch = this.fb.group({
      maLoaiMau: [this.listNoiDungMau[0]?.value ?? null],
      tthaiZns: [this.listTrangThaiMau[0]?.value ?? null],
      tthaiNvu: [this.listTrangThaiNVu[0]?.value ?? null],
      maDvi: [this.listTenDonVi[0]?.value ?? null],
    });
  }

  getTenNoiDungMau() {
    this.znsTemplateService.listLoaiNoiDungMau().subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          const data = Object.entries(res.data).map(([key, value]) => ({
            name: value as string,
            value: key,
          }));
          this.listNoiDungMau = [{ name: 'Tất cả', value: '' }, ...data];
        }
      },
      error: (err: any) => {
        this.ts.showError('Lỗi lấy tên nội dung mẫu', err);
      },
    });
  }
  getTenTrangThaiNvu() {
    this.znsTemplateService.listTrangThaiNvu().subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          const data = Object.entries(res.data).map(([key, value]) => ({
            name: value as string,
            value: key,
          }));
          this.listTrangThaiNVu = [{ name: 'Tất cả', value: '' }, ...data];
        }
      },
      error: (err: any) => {
        this.ts.showError('Lỗi lấy tên trạng thái nghiệp vụ', err);
      },
    });
  }
  getTenTrangThaiMau() {
    this.znsTemplateService.listTrangThaiMau().subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          const data = Object.entries(res.data).map(([key, value]) => ({
            name: value as string,
            value: key,
          }));
          this.listTrangThaiMau = [{ name: 'Tất cả', value: '' }, ...data];
        }
      },
      error: (err: any) => {
        this.ts.showError('Lỗi lấy tên trạng thái mẫu', err);
      },
    });
  }
  private filter(page: number = this.currentPage): ZnsTemplateSearch {
    const searchValue = this.formSearch?.value;
    return {
      maLoaiMau: searchValue.maLoaiMau,
      tthaiZns: searchValue.tthaiZns,
      tthaiNvu: searchValue.tthaiNvu,
      maDvi: searchValue.maDvi,
      label: this.columns.map((col) => col.label),
      pageable: {
        page: page,
        size: this.pageSize,
      },
    };
  }

  onSearch() {
    const search = this.filter(0);
    this.znsTemplateService.findAll(search).subscribe({
      next: (res: any) => {
        this.data = res.data.content;
        this.totalItems = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.ts.showError('Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchAll(filter: string) {
    this.searchFilter.filter = filter;
    this.searchFilter.pageable = {
      page: (this.currentPage = 0),
      size: this.pageSize,
    };

    this.znsTemplateService
      .searchAll(this.searchFilter)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.data = res.data.content;
          this.totalItems = res.data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }
  onRefresh() {
    this.formSearch.reset();
    this.onSearch();
  }
  downloadExcel(event: boolean) {
    if (event) {
      const searchValue = this.filter();
      searchValue.label = this.columns.map((col) => col.label);
      const fileName = 'Danh sách mẫu ZNS';
      this.znsTemplateService.downloadExcel(searchValue, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (err: any) => {
          this.ts.showError('Lỗi tải file', err);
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

  openCauHinhTso(data?: any) {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.md.open(ParameterConfigurationComponent, {
      data: { data },
      panelClass: 'custom-modal',
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        this.onSearch();
      },
    });
  }

  openModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.FULL_SCREEN;
    const dialogRef = this.md.open(ZnsTemplateDetailComponent, {
      data: { data, action: action },
      panelClass: 'custom-modal',
      width: sizeModal.width,
      height: sizeModal.height,
      maxWidth: sizeModal.maxWidth,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        this.onSearch();
      },
    });
  }
  openSyncDataModal(data?: any, action?: string) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.md.open(SyncDataModalComponent, {
      data: { data, action: action },
      panelClass: 'custom-modal',
      width: '45vw',
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.onSearch();
        }
      },
    });
  }
  openConfirmDelete(row: ZnsTemplate) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.md.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          if (row.tthaiNv == 'DSD') {
            this.ts.showWarning(
              'Không thể xóa mẫu ZNS đang sử dụng',
              'Warring'
            );
            return;
          }
          this.deleteItem(row.maMau);
        }
      },
    });
  }
  deleteItem(maMauZns: string): void {
    this.znsTemplateService.delete(maMauZns).subscribe({
      next: () => {
        this.onSearch();
        this.ts.showSuccess('Xóa thành công', 'Success');
      },
      error: () => {
        this.ts.showError('Xóa thất bại', 'Errors');
      },
    });
  }
  onSend(row: ZnsTemplate) {
    if (row) {
      this.znsTemplateService.findOne(row.maMau).subscribe({
        next: (res) => {
          this.znsTemplateService.sendApproval(res.data).subscribe({
            next: () => {
              this.ts.showSuccess('Gửi duyệt thành công', 'Success');
            },
            error: () => {
              this.ts.showError('Gửi duyệt thất bại', 'Errors');
            },
          });
        },
      });
    }
  }
  onPageChange(event: any) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    const search = this.filter(this.currentPage);
    this.znsTemplateService.findAll(search).subscribe({
      next: (res: any) => {
        this.data = res.data.content;
        this.totalItems = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.ts.showError('Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  noiDungMauSearch(loaiNoiDungMau: any): any {
    if (loaiNoiDungMau?.value == '' || loaiNoiDungMau == '') {
      return '';
    } else {
      return loaiNoiDungMau;
    }
  }
  trangThaiMauSearch(trangThaiMau: any): any {
    if (trangThaiMau?.value == '' || trangThaiMau == '') {
      return '';
    } else {
      return trangThaiMau;
    }
  }
  trangThaiNVuSearch(trangThaiNVu: any): any {
    if (trangThaiNVu?.value == '' || trangThaiNVu == '') {
      return '';
    } else {
      return trangThaiNVu;
    }
  }
  getTenDonVi() {
    this.znsTemplateService.listTenDonVi().subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          const data = Object.entries(res.data).map(([key, value]) => ({
            name: value as string,
            value: key,
          }));
          this.listTenDonVi = [{ name: 'Tất cả', value: '' }, ...data];
        }
      },
      error: (err: any) => {
        this.ts.showError('Lỗi lấy tên đơn vị', err);
      },
    });
  }
  onMaDviChange(event: any) {
    if (event.value) {
      this.getTenDonVi();
    }
  }
  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
