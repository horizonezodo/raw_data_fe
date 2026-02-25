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
  DataMining,
  CheckboxNode,
  DataMiningSearch,
  DataMiningService,
} from 'mfe-zalo/data-access';

import { ReplaySubject, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-data-mining',
  templateUrl: './data-mining.component.html',
  styleUrls: ['./data-mining.component.scss'],
})
export class DataMiningComponent implements OnInit, OnDestroy {
  @ViewChild('myInput') myInputElementRef: ElementRef;
  title = 'Theo dõi tin ';
  subtitle = 'Khai thác dữ liệu';
  isLoading = true;
  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;

  formSearch: FormGroup;
  searchFilter = new SearchFilter();
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);
  private autoRefreshInterval: any;

  listTenDonVi: { name: string; value: string }[] = [
    { name: 'Tất cả', value: '' },
  ];
  listTrangThai: { name: string; value: string }[] = [
    { name: 'Tất cả', value: '' },
  ];
  listNhomDichVu: { name: string; value: string[] }[] = [];

  data: DataMining[] = [];
  columns: Columns[] = [
    { name: 'maZns', label: 'Mã ZNS' },
    { name: 'maDvi', label: 'Mã đơn vị' },
    { name: 'tenDvi', label: 'Tên đơn vị' },
    { name: 'maDvu', label: 'Mã dịch vụ' },
    { name: 'tenDvu', label: 'Tên dịch vụ' },
    { name: 'ndung', label: 'Nội dung' },
    { name: 'tkhoanNhan', label: 'Tài khoản nhận' },
    { name: 'maKhachHangNhan', label: 'Mã khách hàng nhận' },
    { name: 'tenKhachHangNhan', label: 'Tên khách hàng nhận' },
    {
      name: 'tgianTao',
      label: 'Thời gian tạo',
      type: 'text-date',
      format: 'dd/MM/yyyy',
    },
    {
      name: 'tgianGuiTcong',
      label: 'Thời gian gửi',
      type: 'text-date',
      format: 'dd/MM/yyyy',
    },
    { name: 'tthaiGuizns', label: 'Trạng thái tin nhắn' },
    { name: 'donGia', label: 'Đơn giá' },
  ];

  allServices: CheckboxNode = {
    id: 'all',
    name: 'Tất cả',
    completed: false,
    children: [],
  };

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
    private sb: DataMiningService,
    private cdr: ChangeDetectorRef,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.initForm();
    this.onSearch();
    this.getTenDonVi();
    this.getNhomDichVu();
    this.getTrangThaiGuiTin('TTHAI_GUIZNS');
    this.autoRefreshInterval = setInterval(() => {
      this.onSearch();
    }, 30000); // 30 giây
  }

  isAllChildrenSelected(node: CheckboxNode): boolean {
    if (!node.children || node.children.length === 0) {
      return node.completed;
    }
    return node.children.every((child) => child.completed);
  }

  isSomeChildrenSelected(node: CheckboxNode): boolean {
    if (!node.children || node.children.length === 0) {
      return false;
    }
    const hasSelected = node.children.some((child) => child.completed);
    const hasUnselected = node.children.some((child) => !child.completed);
    return hasSelected && hasUnselected;
  }

  setNodeState(node: CheckboxNode, completed: boolean) {
    node.completed = completed;
    if (node.children) {
      node.children.forEach((child) => this.setNodeState(child, completed));
    }
  }

  updateParentState(node: CheckboxNode) {
    if (!node.children || node.children.length === 0) {
      return;
    }

    node.children.forEach((child) => {
      if (child.children && child.children.length > 0) {
        this.updateParentState(child);
      }
    });

    if (node.children.every((child) => child.completed)) {
      node.completed = true;
    } else if (node.children.some((child) => child.completed)) {
      node.completed = false;
    } else {
      node.completed = false;
    }
  }

  onNodeChange(node: CheckboxNode, completed: boolean) {
    this.setNodeState(node, completed);
    this.updateParentState(this.allServices);
  }

  selectAllCheckboxes(completed: boolean) {
    if (this.allServices) {
      this.setNodeState(this.allServices, completed);
      this.onSearch();
    }
  }

  onRefresh() {
    this.selectAllCheckboxes(false);
    this.formSearch.reset();
    this.onSearch();
  }

  private filter(page: number = this.currentPage): DataMiningSearch {
    const searchValue = this.formSearch?.value;
    const selectedMaDvu = this.getSelectedMaDvu();

    return {
      maDvi: this.tenDonViSearch(searchValue.maDvi),
      tthaiGuizns: this.trangThaiTinSearch(searchValue.tthaiGuizns),
      tuNgay: searchValue.tuNgay?.replace(/-/g, '') || '',
      denNgay: searchValue.denNgay?.replace(/-/g, '') || '',
      maDvuList: selectedMaDvu,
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
      maDvi: [''],
      tthaiGuizns: [''],
      tuNgay: [todayStr],
      denNgay: [todayStr],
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

  getTrangThaiGuiTin(maDmuc: string) {
    this.sb.listTrangThaiTin(maDmuc).subscribe({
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
        this.toastService.showError('Lỗi lấy trạng thái gửi tin nhắn', err);
      },
    });
  }

  getNhomDichVu() {
    this.sb.listNhomDichVu().subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data) {
          const data: CheckboxNode[] = Object.entries(res.data).map(
            ([group, services]: [string, any]) => ({
              id: group,
              name: group,
              completed: true,
              children:
                services?.map((service: any) => ({
                  id: service.maDvu,
                  name: service.tenDvu,
                  completed: true,
                })) || [],
            })
          );

          this.allServices.children = data;

          this.listNhomDichVu = data.map((group) => ({
            name: group.name,
            value: (group.children ?? []).map((service) => service.id),
          }));

          this.setNodeState(this.allServices, true);

          this.updateParentState(this.allServices);
        }
      },
      error: (err: any) => {
        this.toastService.showError('Lỗi lấy nhóm dịch vụ', err);
      },
    });
  }

  tenDonViSearch(tenDonVi: any): any {
    if (tenDonVi?.value == '' || tenDonVi == '') {
      return '';
    } else {
      return tenDonVi;
    }
  }

  trangThaiTinSearch(trangThaiGui: any): any {
    if (trangThaiGui?.value == '' || trangThaiGui == '') {
      return '';
    } else {
      return trangThaiGui;
    }
  }

  getSelectedMaDvu(): string[] {
    let selectedMaDvu: string[] = [];

    if (this.allServices?.children?.length) {
      this.allServices.children.forEach((group) => {
        if (group.children?.length) {
          group.children.forEach((service) => {
            if (service.completed) {
              selectedMaDvu.push(service.id);
            }
          });
        }
      });
    }

    return selectedMaDvu;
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
      const fileName = 'Khai thác dữ liệu';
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

  onMaDviChange(event: any) {
    if (event.value) {
      this.getTenDonVi();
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
