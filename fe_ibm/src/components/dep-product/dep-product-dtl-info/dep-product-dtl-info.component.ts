import { DepProductDtlModel } from '@/interfaces/dep-product-dtl.interface';
import { DepProductDtlService } from '@/services/dep-product-dtl.service';
import { ChangeDetectorRef, Component, EventEmitter, inject, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';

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
import { DepProductDtlInfoDtlComponent } from './dep-product-dtl-info-dtl/dep-product-dtl-info-dtl.component';

@Component({
  selector: 'app-dep-product-dtl-info',
  imports: [TitleFlexComponent, TbBeComponent, BtnComponent],
  templateUrl: './dep-product-dtl-info.component.html',
  styleUrls: ['./dep-product-dtl-info.component.scss'],
  standalone: true,
})
export class DepProductDtlInfoComponent implements OnInit, OnChanges {
  private readonly dialog = inject(MatDialog);
  private readonly depProductDtlService = inject(DepProductDtlService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);

  title = 'Thông tin chi tiết';
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;

  isLoading = true;
  tableData: DepProductDtlModel[] = [];
  @Input() cfgDepProductDtls: DepProductDtlModel[] = [];
  @Input() isView = false;
  @Output() cfgDepProductDtlsChange = new EventEmitter<any[]>();

  private emitChange() {
    this.cfgDepProductDtlsChange.emit(this.cfgDepProductDtls);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['cfgDepProductDtls'] && !changes['cfgDepProductDtls'].firstChange) {
      this.getData();
    }
  }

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

  /** Cấu hình bảng khi chế độ xem: ẩn nút Excel */
  get tbConfigView(): TbbeConfig {
    return { ...this.tbConfig, downloadExcel: false };
  }

  columns: ColumnsTbbeConfig[] = [
    { key: 'effectiveDate', label: 'Từ ngày', type: 'date' },
    { key: 'interestCalcMethodName', label: 'PP tính lãi' },
    { key: 'interestDateMethodName', label: 'PP lấy ngày tính lãi' },
    { key: 'interestBaseCodeName', label: 'Cơ sở tính lãi' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: DepProductDtlModel) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: DepProductDtlModel) => this.openConfirmDelete(row),
    },
  ];

  //constructor() {}

  ngOnInit(): void {
    this.getData();
  }

  getData(): void {
    this.isLoading = false;

    // Lọc dữ liệu theo searchTerm nếu có
    let filteredData = this.cfgDepProductDtls;
    if (this.searchTerm) {
      const searchLower = this.searchTerm.toLowerCase();
      filteredData = this.cfgDepProductDtls.filter(item =>
        item.interestCalcMethodName?.toLowerCase().includes(searchLower) ||
        item.interestDateMethodName?.toLowerCase().includes(searchLower) ||
        item.interestBaseCodeName?.toLowerCase().includes(searchLower)
      );
    }

    // Phân trang
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.tableData = filteredData.slice(startIndex, endIndex);
    this.totalElements = filteredData.length;
  }

  onAdd() {
    // Truyền context từ item đầu tiên trong list (nếu có) để lấy orgCode và ibmDepProductCode
    const contextData = this.cfgDepProductDtls.length > 0 ? {
      orgCode: this.cfgDepProductDtls[0].orgCode,
      ibmDepProductCode: this.cfgDepProductDtls[0].ibmDepProductCode
    } : null;
    this.openModal(contextData, Action.ADD);
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm ?? '';
    this.getData();
  }

  onView(row: DepProductDtlModel) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(DepProductDtlInfoDtlComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.LARGE,
      autoFocus: false,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (!res?.success || !res.data) return;

        const item = res.data as DepProductDtlModel;

        if (action === Action.ADD) {
          // Thêm mới vào list
          this.cfgDepProductDtls.push(item);
          this.emitChange();
        }

        if (action === Action.EDIT) {
          // Cập nhật item trong list
          const index = this.cfgDepProductDtls.findIndex(
            x => x.id === data?.id
          );

          if (index !== -1) {
            this.cfgDepProductDtls[index] = {
              ...this.cfgDepProductDtls[index],
              ...item,
            };
            this.emitChange();
          }
        }

        this.pageIndex = 0;
        this.getData();
      },
    });

  }

  openConfirmDelete(row: DepProductDtlModel) {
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

  deleteItem(id: string): void {
    const index = this.cfgDepProductDtls.findIndex(item => item.id === id);

    if (index === -1) {
      this.toastService.showError('Không tìm thấy item để xóa!');
      return;
    }

    // Xóa từ list local
    this.cfgDepProductDtls.splice(index, 1);
    this.emitChange();
    this.pageIndex = 0;
    this.pageSize = 10;
    this.getData();
    this.toastService.showSuccess('Xóa thành công!', 'Thành công');
  }

  downloadExcel(event: boolean) {
    if (event) {
      const fileName = 'danh-sach-chuc-vu';

      this.depProductDtlService.export(fileName).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Lỗi tải file', 'Errors');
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
