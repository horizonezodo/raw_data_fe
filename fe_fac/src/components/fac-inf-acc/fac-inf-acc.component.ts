import { FacInfAccDetailComponent } from '@/components/fac-inf-acc/fac-inf-acc-detail/fac-inf-acc-detail.component';
import {
  FacInfAccCommon,
  FacInfAccDto,
  FacInfAccSearchDto,
} from '@/interfaces/fac-inf-acc.interface';
import { CommonService } from '@/services/common.service';
import { FacInfAccService } from '@/services/fac-inf-acc.service';
import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckbox, MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import {
  Action,
  ActionTbfeConfig,
  BtnComponent,
  ColumnsTbfeConfig,
  LayoutSidebarDynamicComponent,
  MODAL_SIZE,
  TbbeConfig,
  TbFeComponent,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { finalize } from 'rxjs';

@Component({
  standalone: true,
  selector: 'app-fac-inf-acc',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    BtnComponent,
    TitleFlexComponent,
    TbFeComponent,
    LayoutSidebarDynamicComponent,
    MatCheckbox,
    MatCheckboxModule,
  ],
  templateUrl: './fac-inf-acc.component.html',
  styleUrl: './fac-inf-acc.component.scss',
})
export class FacInfAccComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly facInfAccService = inject(FacInfAccService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly commonService = inject(CommonService);
  private readonly toastService = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  data = signal<FacInfAccDto[]>([]);
  commonCodes = signal<FacInfAccCommon[]>([]);
  title = 'Tài khoản nội bộ';
  titleTree = 'Phân loại tài khoản';
  subtitle = 'Danh sách tài khoản nội bộ';
  isLoading = signal(false);
  page = 0;
  size = 10;
  totalItems = signal(0);
  searchTerm = signal<FacInfAccSearchDto>({
    page: this.page,
    size: this.size,
    sortBy: 'modifiedDate',
    sortDirection: 'desc',
  });
  accScope = signal<Set<string>>(new Set());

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
  columns: ColumnsTbfeConfig[] = [
    { key: 'accNo', label: 'Số hiệu tài khoản', width: '150px' },
    { key: 'accName', label: 'Tên tài khoản' },
    { key: 'bal', label: 'Số dư', type: 'number' },
    { key: 'accNature', label: 'Tính chất' },
    { key: 'accClassCode', label: 'Mã phân loại tài khoản', width: '150px' },
    { key: 'accStatus', label: 'Trạng thái' },
  ];

  actions: ActionTbfeConfig[] = [
    {
      type: 'edit',
      onClick: (row: FacInfAccDto) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: FacInfAccDto) => this.delete(row.accNo),
    },
  ];

  ngOnInit(): void {
    this.getCommonCode();
  }

  loadData(): void {
    const prams = Array.from(this.accScope());
    this.facInfAccService
      .search(prams, this.searchTerm())
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
          this.cdr.detectChanges();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res) => {
          const response = res.data ?? [];
          this.data.set(response.content);
          this.totalItems.set(response.totalElements);
        },
      });
  }

  getCommonCode(): void {
    this.commonService
      .getAll('CM141')
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
          this.cdr.detectChanges();
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (res: any) => {
          this.commonCodes.set(res.data);
          const modules = this.commonCodes();
          this.accScope.set(new Set(modules.map((m) => m.commonValue)));
          this.loadData();
        },
        error: () => {
          this.commonCodes.set([]);
          this.accScope.set(new Set());
        },
      });
  }

  toggleGroup(group: FacInfAccCommon, checked: boolean): void {
    this.accScope.update((prev) => {
      const set = new Set(prev);
      if (checked) set.add(group.commonValue);
      else set.delete(group.commonValue);
      return set;
    });
    if (this.accScope().size === 0) {
      this.data.set([]);
      this.totalItems.set(0);
      return;
    }
    this.loadData();
  }

  isGroupChecked(group: FacInfAccCommon): boolean {
    return this.accScope().has(group.commonValue);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(FacInfAccDetailComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.EXTRA_LARGE,
      autoFocus: false,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.page = 0;
          this.loadData();
        }
      },
    });
  }

  onRowDoubleClick(row: any): void {
    this.openModal(row, Action.VIEW);
  }

  onAdd(): void {
    this.openModal(undefined, Action.ADD);
  }

  delete(accNo: string): void {
    this.facInfAccService.delete(accNo).subscribe({
      next: () => {
        this.toastService.showSuccess('Xóa thành công!');
        this.loadData();
      },
      error: () => {
        this.toastService.showError('Xóa thất bại!');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      this.facInfAccService.exportExcel().subscribe({
        next: (res: any) => {
          const fileName = 'Danh_sach_tai_khoan_noi_bo.xlsx';
          const blob = res.body as Blob;
          this.saveFile(blob, fileName);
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
}
