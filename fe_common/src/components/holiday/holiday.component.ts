import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

import { HolidayDetailComponent } from '@/components/holiday/holiday-detail/holiday-detail.component';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  FormFieldComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { Holiday, HolidaySearch } from '@/interfaces/holiday.interface';
import { HolidayService } from '@/services/holiday.service';
import { AddHolidayComponent } from '@/components/holiday/add-holiday/add-holiday.component';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Organization } from '@/interfaces/organization.interface';
import { OrganizationService } from '@/services/organization.service';
import { Common } from '@/interfaces/common.interface';
import { CommonService } from '@/services/common.service';

@Component({
  selector: 'app-holiday',
  imports: [
    TitleFlexComponent,
    TbBeComponent,
    BtnComponent,
    FormFieldComponent,
    FormsModule,
    ReactiveFormsModule,
  ],
  templateUrl: './holiday.component.html',
  standalone: true,
})
export class HolidayComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly holidayService = inject(HolidayService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private readonly toastService = inject(ToastService);
  private readonly organizationService = inject(OrganizationService);
  private readonly commonService = inject(CommonService);

  title = 'Danh sách ngày nghỉ';
  subtitle = 'Danh sách ngày nghỉ';
  formGroup!: FormGroup;
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  searchFilter: HolidaySearch = {
    keyword: '',
    orgCode: '',
    year: '',
    holidayType: '',
  };
  orgCodeSelect = '';
  holidayTypeSelect = '';
  yearSelect = '';
  totalElements = 0;
  lstOrganization: Organization[] = [];
  isLoading = true;
  tableData: Holiday[] = [];
  lstCommon: Common[] = [];

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'orgName', label: 'Chi nhánh', width: '70px' },
    { key: 'holidayDate', label: 'Ngày nghỉ lễ' },
    { key: 'holidayType', label: 'Loại nghỉ lễ' },
    { key: 'holidayName', label: 'Tên loại nghỉ lễ', width: '150px' },
    { key: 'isRepeatAnnual', label: 'Lặp lại hàng năm', width: '115px' },
    { key: 'description', label: 'Mô tả' },
    { key: 'recordStatus', label: 'Trạng thái' },
  ];

  recordStatusText: Record<string, string> = {
    wait: 'Nhập chờ duyệt',
    submit: 'Trình duyệt',
    reject: 'Từ chối duyệt',
    cancel: 'Hủy',
    approval: 'Đã duyệt',
  };

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: Holiday) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: Holiday) => this.openConfirmDelete(row),
    },
  ];

  currentYear = new Date().getFullYear();
  years = Array.from({ length: 11 }, (_, i) => this.currentYear - i);

  ngOnInit(): void {
    this.getAllOrganization();
    this.getAllHolidayType('CM086');
    this.initForm();
    this.getData();
  }

  initForm() {
    this.formGroup = this.fb.group({
      orgCode: [''],
      year: [this.currentYear],
      holidayType: [''],
    });
  }

  getData() {
    this.isLoading = true;

    const pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };
    const dataSearch: HolidaySearch = this.formGroup.value;
    dataSearch.keyword = this.searchTerm;

    this.holidayService.search(dataSearch, pageable).subscribe({
      next: (res: any) => {
        this.tableData = res.data.content.map((item: any) => ({
          ...item,
          orgName: item.orgCode === '%' ? 'Tất cả' : item.orgName,
          isRepeatAnnual: item.isRepeatAnnual === 1 ? 'Có lặp' : 'Không lặp',
          recordStatus: this.recordStatusText[item.recordStatus.toLowerCase()] || 'Không xác định',
        }));
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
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
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }

  onView(row: Holiday) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    if (action === 'add') {
      const dialogRef = this.dialog.open(AddHolidayComponent, {
        data: { data, action: action },
        ...MODAL_SIZE.LARGE,
        autoFocus: false,
      });
      dialogRef.afterClosed().subscribe({
        next: (res) => {
          if (res) {
            this.pageIndex = 0;
            this.getData();
          }
        },
      });
    } else {
      const dialogRef = this.dialog.open(HolidayDetailComponent, {
        data: { data, action: action },
        ...MODAL_SIZE.LARGE,
        autoFocus: false,
      });
      dialogRef.afterClosed().subscribe({
        next: (res) => {
          if (res) {
            this.pageIndex = 0;
            this.getData();
          }
        },
      });
    }
  }

  openConfirmDelete(row: Holiday) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.id);
        }
      },
    });
  }

  getAllOrganization() {
    this.organizationService.getAllOrganization().subscribe({
      next: (res: any) => {
        this.lstOrganization = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách tổ chức thất bại!');
      },
    });
  }

  deleteItem(templateCode: string): void {
    this.holidayService.delete(templateCode).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
        this.getData();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại!');
      },
    });
  }

  getControl(controlName: string) {
    return this.formGroup.get(controlName);
  }

  getAllHolidayType(commonCode: string) {
    this.commonService.getAllByTypeCode(commonCode).subscribe({
      next: (res: any) => {
        this.lstCommon = res;
      },
      error: () => {
        this.toastService.showError('Thất bại');
      },
    });
  }

  downloadExcel(event: boolean) {
    let params: any = {
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
    };
    if (event) {
      const fileName = 'Danh sach ngay nghi';
      params = {
        ...params,
        fileName: fileName,
      };
      this.holidayService.export(params).subscribe({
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

  onSearchOrgCode($event: Event) {
    const select = $event.target as HTMLSelectElement;
    this.orgCodeSelect = select.value;
    this.getData();
  }

  onSearchYear($event: Event) {
    const select = $event.target as HTMLSelectElement;
    this.yearSelect = select.value;
    this.getData();
  }

  onSearchHolidayType($event: Event) {
    const select = $event.target as HTMLSelectElement;
    this.holidayTypeSelect = select.value;
    this.getData();
  }
}
