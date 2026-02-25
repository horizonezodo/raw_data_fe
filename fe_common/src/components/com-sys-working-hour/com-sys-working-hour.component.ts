import { ComSysWorkingHourDetailComponent } from '@/components/com-sys-working-hour/com-sys-working-hour-detail/com-sys-working-hour-detail.component';
import {
  ComSysWorkingHourModel,
  WorkingHourSearch,
} from '@/interfaces/com-sys-working-hour.interface';
import { SysWorkingHourService } from '@/services/com-sys-working-hour.service';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, effect, inject, signal, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { debounceTime, distinctUntilChanged, finalize, Subject } from 'rxjs';
import { OrganizationService } from '@/services/organization.service';
import {
  SysWorkingHourAddComponent
} from '@/components/com-sys-working-hour/com-sys-working-hour-add/com-sys-working-hour-add.component';

@Component({
  standalone: true,
  selector: 'sys-working-hour',
  imports: [
    CommonModule,
    BtnComponent,
    TitleFlexComponent,
    ReactiveFormsModule,
    FormsModule,
    TbBeComponent,
  ],
  templateUrl: './com-sys-working-hour.component.html',
  styleUrl: './com-sys-working-hour.component.scss',
})
export class SysWorkingHourComponent {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  private readonly dialog = inject(MatDialog);
  private readonly toast = inject(ToastService);
  private readonly service = inject(SysWorkingHourService);
  private readonly orgService = inject(OrganizationService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly searchSubject = new Subject<string>();

  title = 'Giờ làm việc';
  subtitle = 'Danh sách giờ làm việc';
  pageSizes = [5, 10, 25, 100];
  pageSize = signal(10);
  pageNumber = signal(0);
  keywordSearch = '';

  searchReq = signal<WorkingHourSearch>({
    keyword: '',
    page: this.pageNumber(),
    size: this.pageSize(),
    sortBy: 'modifiedDate',
    sortDirection: 'desc',
  });

  dataTable = signal<ComSysWorkingHourModel[]>([]);
  totalItems = signal<number>(0);
  isLoading = signal(false);
  organizations: { orgCode: string; orgName: string }[] = [];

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
    { key: 'orgCode', label: 'Chi nhánh'},
    { key: 'dayOfWeek', label: 'Thứ trong tuần', width: '100px' },
    { key: 'shiftCode', label: 'Mã ca' },
    { key: 'isWorkingDay', label: 'Có làm việc' },
    { key: 'workingType', label: 'Khung giờ làm việc',width: '140px'},
    { key: 'workingTime', label: 'Giờ làm việc' },
    { key: 'effectiveDate', label: 'Ngày hiệu lực' },
  ];

  dayOfWeeks: any[] = [
    { value: '2', label: 'Thứ 2' },
    { value: '3', label: 'Thứ 3' },
    { value: '4', label: 'Thứ 4' },
    { value: '5', label: 'Thứ 5' },
    { value: '6', label: 'Thứ 6' },
    { value: '7', label: 'Thứ 7' },
    { value: '8', label: 'Chủ nhật' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: ComSysWorkingHourModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: ComSysWorkingHourModel) => this.openConfirmDelete(row),
    },
  ];

  constructor() {
    effect(() => {
      this.loadData();
      this.getAllOrganization();
    });

    this.searchSubject
      .pipe(debounceTime(400), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.searchReq.update((req) => ({
          ...req,
          keyword: value.trim(),
          page: 0,
          size: this.pageSize(),
        }));
      });
  }

  loadData() {
    this.isLoading.set(true);
    this.service
      .getAll(this.searchReq())
      .pipe(
        finalize(() => this.isLoading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          const data = (res.data?.content ?? []).map((item: any) => {
            const day = this.dayOfWeeks.find((d) => d.value === String(item.dayOfWeek));
            const org = this.organizations.find((d) => d.orgCode == item.orgCode);
            return {
              ...item,
              orgCode: org?.orgName,
              dayOfWeek: day ? day.label : item.dayOfWeek,
              workingTime:item.startTime && item.endTime ? `${item.startTime} - ${item.endTime}` : "",
              isWorkingDay: item.isWorkingDay === 1 ? 'Có' : 'Không',
            };
          });
          this.dataTable.set(data);
          this.totalItems.set(res.data?.totalElements ?? 0);
        },
        error: (err) => {
          this.toast.showError(err.message || 'Lỗi tải dữ liệu', 'Errors');
        },
      });
  }

  onSearchChanged(event: SearchChangedEvent) {
    const { searchTerm, paginator, sort } = event;

    this.searchReq.update((req) => ({
      ...req,
      keyword: searchTerm?.trim() || '',
      page: paginator?.pageIndex ?? 0,
      size: paginator?.pageSize ?? 10,
      sortBy: sort?.active || 'modifiedDate',
      sortDirection:
        sort?.direction === 'asc' || sort?.direction === 'desc' ? sort.direction : 'desc',
    }));
  }

  getAllOrganization() {
    this.orgService.getAllOrganization().subscribe({
      next: (res: any) => {
        this.organizations = [{ orgCode: '%', orgName: 'Tất cả' }, ...res];
      },
    });
  }

  onAdd(action?: string) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(SysWorkingHourAddComponent, {
      data: { action },
      ...sizeModal,
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.minWidth,
    });

    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) this.searchReq.update((req) => ({ ...req }));
      },
    });
  }

  openModal(data?: ComSysWorkingHourModel, action?: string) {
    const sizeModal = MODAL_SIZE.LARGE;

    const dialogRef = this.dialog.open(ComSysWorkingHourDetailComponent, {
      data: { data, action },
      ...sizeModal,
      width: sizeModal.width,
      height: sizeModal.height,
    });

    dialogRef.afterClosed().subscribe({
      next: (result) => {
        if (result) this.searchReq.update((req) => ({ ...req }));
      },
    });
  }

  onView(row: ComSysWorkingHourModel) {
    this.openModal(row, Action.VIEW);
  }

  onDelete(id: number) {
    this.service.delete(id).subscribe({
      next: () => {
        this.toast.showSuccess('Xóa thành công', 'Success');
        this.loadData();
      },
      error: () => {
        this.toast.showError('Xóa thất bại', 'Errors');
      },
    });
  }

  openConfirmDelete(row: ComSysWorkingHourModel) {
    const modal = MODAL_SIZE.XS;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...modal,
      width: modal.width,
      height: modal.height,
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) this.onDelete(row.id);
    });
  }

  downloadExcel(event: boolean) {
    let params: any = {
      keyword: this.keywordSearch,
      page: this.pageNumber,
      size: this.pageSize,
    };
    if (event) {
      const fileName = 'Danh sach gio lam viec';
      params = {
        ...params,
        fileName: fileName,
      };
      this.service.exportExcel(params).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: (err: any) => {
          this.toast.showError('Lỗi tải file', err);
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
}
