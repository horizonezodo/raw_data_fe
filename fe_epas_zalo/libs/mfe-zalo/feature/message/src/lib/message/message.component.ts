import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

import {
  Columns,
  OptionTable,
  SearchFilter,
  ToastService,
} from '@mfe/service-common';
import {
  Message,
  MessageStatistics,
  MessageSearch,
  MessageService,
} from 'mfe-zalo/data-access';

import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-message',
  templateUrl: './message.component.html',
  styleUrls: ['./message.component.scss'],
})
export class MessageComponent implements OnInit, OnDestroy {
  @ViewChild('myInput') myInputElementRef: ElementRef;
  title = 'Theo dõi tin ';
  subtitle = 'Danh sách gửi - nhận tin';
  isLoading = true;
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;

  formSearch: FormGroup;
  searchFilter = new SearchFilter();
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  private autoRefreshInterval: any;

  listTenDichVu: { name: string; value: string }[] = [
    { name: 'Tất cả', value: '' },
  ];
  listTenDonVi: { name: string; value: string }[] = [
    { name: 'Tất cả', value: '' },
  ];
  listTrangThai: { name: string; value: string }[] = [
    { name: 'Tất cả', value: '' },
  ];

  statisticsData: MessageStatistics = {
    total: 0,
    // success: 0,
    // failed: 0,
  };

  statisticsList: { label: string; value: number }[] = [
    { label: 'Tổng số tin', value: this.statisticsData.total },
    // { label: 'Tổng số tin gửi thành công', value: this.statisticsData.success },
    // { label: 'Tổng số tin gửi thất bại', value: this.statisticsData.failed },
  ];

  data: Message[] = [];
  columns: Columns[] = [
    { name: 'maMau', label: 'Mã ZNS' },
    { name: 'maDvi', label: 'Mã đơn vị' },
    { name: 'tenDvi', label: 'Tên đơn vị' },
    { name: 'maDvu', label: 'Mã dịch vụ' },
    { name: 'tenDvu', label: 'Tên dịch vụ' },
    { name: 'ndung', label: 'Nội dung' },
    { name: 'taiKhoanZalo', label: 'Tài khoản' },
    {
      name: 'tgianTao',
      label: 'Thời gian tạo',
      type: 'text-date',
      format: 'dd/MM/yyyy',
    },
    { name: 'tthaiGuizns', label: 'Trạng thái' },
    {
      name: 'tgianGuiTcong',
      label: 'Thời gian gửi',
      type: 'text-date',
      format: 'dd/MM/yyyy',
    },
  ];
  options: OptionTable = {
    sort: true,
    paginator: true,
    selectAll: false,
    selectOne: false,
    add: false,
    download: true,
    deleteAll: false,
    search: true,
  };

  constructor(
    private fb: FormBuilder,
    private sb: MessageService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.initForm();
    this.onSearch();
    this.getTenDonVi();
    this.getTenDichVu();
    this.getTenTrangThai('TTHAI_GUIZNS');
    this.autoRefreshInterval = setInterval(() => {
      this.onSearch();
    }, 30000); // 30 giây
  }

  onRefresh() {
    this.formSearch.patchValue({
      maDvu: [''],
      maDvi: [''],
      tthaiGuizns: [''],
      tuNgay: [],
      denNgay: [],
    });
    this.onSearch();
  }

  private filter(page: number = this.currentPage): MessageSearch {
    const searchValue = this.formSearch?.value;
    return {
      maDvu: this.tenDichVuSearch(searchValue.maDvu),
      maDvi: this.tenDonViSearch(searchValue.maDvi),
      tthaiGuizns: this.trangThaiSearch(searchValue.tthaiGuizns),
      tuNgay: searchValue.tuNgay?.replace(/-/g, '') || '',
      denNgay: searchValue.denNgay?.replace(/-/g, '') || '',

      pageable: {
        page: page,
        size: this.pageSize,
      },
    };
  }

  onSearch() {
    this.isLoading = true;
    const search = this.filter(0);
    this.sb.findAll(search).subscribe({
      next: (res: any) => {
        this.data = res.data.content;
        this.totalItems = res.data.totalElements;

        this.statisticsList = [
          { label: 'Tổng số tin', value: this.totalItems },
        ];

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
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
    this.sb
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
          this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  initForm() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;
    this.formSearch = this.fb.group({
      maDvu: [''],
      maDvi: [''],
      tthaiGuizns: [''],
      tuNgay: [todayStr],
      denNgay: [todayStr],
    });
  }

  getTenDichVu() {
    this.sb.listTenDichVu().subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          const data = Object.entries(res.data).map(([key, value]) => ({
            name: value as string,
            value: key,
          }));
          this.listTenDichVu = [{ name: 'Tất cả', value: '' }, ...data];
        }
      },
      error: (err: any) => {
        this.toastService.showError('Lỗi lấy tên dịch vụ', err);
      },
    });
  }

  getTenDonVi() {
    this.sb.listTenDonVi().subscribe({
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
        this.toastService.showError('Lỗi lấy tên đơn vị', err);
      },
    });
  }

  getTenTrangThai(maDmuc: string) {
    this.sb.listTrangThaiTinNhan(maDmuc).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          const data = Object.entries(res.data).map(([key, value]) => ({
            name: value as string,
            value: key,
          }));
          this.listTrangThai = [{ name: 'Tất cả', value: '' }, ...data];
        }
      },
      error: (err: any) => {
        this.toastService.showError('Lỗi lấy trạng thái tin nhắn', err);
      },
    });
  }

  tenDichVuSearch(tenDichVu: any): any {
    if (tenDichVu?.value == '' || tenDichVu == '') {
      return '';
    } else {
      return tenDichVu;
    }
  }

  tenDonViSearch(tenDonVi: any): any {
    if (tenDonVi?.value == '' || tenDonVi == '') {
      return '';
    } else {
      return tenDonVi;
    }
  }

  trangThaiSearch(trangThai: any): any {
    if (trangThai?.value == '' || trangThai == '') {
      return '';
    } else {
      return trangThai;
    }
  }

  onMaDviChange(event: any) {
    if (event.value) {
      this.getTenDonVi();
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

  downloadExcel(event: boolean) {
    if (event) {
      const searchValue = this.filter();
      searchValue.label = this.columns.map((col) => col.label);
      const fileName = 'Danh sách gửi - nhận tin';
      this.sb.downloadExcel(searchValue, fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (err: any) => {
          this.toastService.showError('Lỗi tải file', err);
        },
      });
    }
  }

  onPageChange(event: any) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    const search = this.filter(this.currentPage);
    this.sb.findAll(search).subscribe({
      next: (res: any) => {
        this.data = res.data.content;
        this.totalItems = res.data.totalElements;

        this.statisticsList = [
          { label: 'Tổng số tin', value: this.totalItems },
        ];

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
    if (this.autoRefreshInterval) {
      clearInterval(this.autoRefreshInterval);
    }
  }
}
