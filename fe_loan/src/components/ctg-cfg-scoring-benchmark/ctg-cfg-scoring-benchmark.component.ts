import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged, ReplaySubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AddCtgCfgScoringBenchmarkComponent } from './add-ctg-cfg-scoring-benchmark/add-ctg-cfg-scoring-benchmark.component';
import { ListCtgCfgScoringBenchmark, CtgCfgScoringBenchmarkDTO } from '@/interfaces/ctg-cfg-scoring-benchmark.interface';
import { CtgCfgScoringBenchmarkService } from '@/services/ctg-cfg-scoring-benchmark.service';
import { ToastService, ColumnsTbbeConfig, TbbeConfig, ActionTbbeConfig, Action, SearchChangedEvent, MODAL_SIZE, ConfirmDialogComponent, BtnComponent, TbBeComponent, TitleFlexComponent } from '@epas/core';

@Component({
  selector: 'lib-ctg-cfg-scoring-benchmark',
  standalone: true,
  imports: [CommonModule, MatDialogModule, BtnComponent, TbBeComponent, TitleFlexComponent],
  templateUrl: './ctg-cfg-scoring-benchmark.component.html',
})
export class CtgCfgScoringBenchmarkComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly dialog = inject(MatDialog);
  private readonly ctgCfgScoringBenchmarkService = inject(CtgCfgScoringBenchmarkService);

  destroyed$ = new ReplaySubject<boolean>(1);

  title = 'Điểm chuẩn xếp hạng';
  subtitle = 'Danh sách điểm chuẩn xếp hạng';
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  pageSizes = [5, 10, 25, 100];
  keyword = '';
  isLoading = false;

  data: ListCtgCfgScoringBenchmark[] = [];
  transferData!: CtgCfgScoringBenchmarkDTO;
  searchSubject = new Subject<string>();

  columns: ColumnsTbbeConfig[] = [
    { key: 'benchMarkCode', label: 'Mã xếp loại', width: '100px' },
    { key: 'benchMarkName', label: 'Tên xếp loại', width: '100px' },
    { key: 'scoringIndcGroupType', label: 'Loại nhóm chỉ tiêu', width: '400px' },
    { key: 'benchMarkValue', label: 'Giá trị', width: '100px' },
    { key: 'scoreValueMinValue', label: 'Điểm cận dưới', width: '150px', type: 'currency' },
    { key: 'scoreValueMaxValue', label: 'Điểm cận trên', width: '150px', type: 'currency' },
    { key: 'desc', label: 'Mô tả', width: '200px' },
  ];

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

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: ListCtgCfgScoringBenchmark) => this.openEditModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: ListCtgCfgScoringBenchmark) => this.openConfirmDelete(row),
    },
  ];

  ngOnInit(): void {
    this.getAllData();

    this.searchSubject
      .pipe(debounceTime(100), distinctUntilChanged(), takeUntil(this.destroyed$))
      .subscribe(keyword => {
        this.keyword = keyword;
        this.getAllData();
      });
  }

  getAllData(): void {
    this.isLoading = true;
    const pageable = { page: this.currentPage, size: this.pageSize };
    this.ctgCfgScoringBenchmarkService.getAll(this.keyword, pageable)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.data = res.data.content.map((item: any) => ({
            ...item,
            scoreValueMinValue: this.formatNumberVi(item.scoreValueMin),
            scoreValueMaxValue: this.formatNumberVi(item.scoreValueMax)
          }));
          this.totalItems = res.data.totalElements;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.ts.showError(err.error?.message || 'Lỗi tải dữ liệu', 'ERROR');
          this.isLoading = false;
        }
      });
  }

  formatNumberVi(value: number | string | null | undefined): string {
    if (value == null || value === '') return '';

    const numericValue =
      typeof value === 'string'
        ? Number.parseFloat(value.replace(',', '.'))
        : value;

    if (Number.isNaN(numericValue)) return '';

    return numericValue.toLocaleString('vi-VN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 20
    });
  }


  exportExcel($event: boolean): void {
    const fileName = 'danh_sach_chi_tieu_xep_hang';
    const labels = this.columns.map(col => col.label);
    const emptyCtgCfgScoringIndc: CtgCfgScoringBenchmarkDTO = {
      sortNumber: 0,
      benchmarkCode: '',
      benchmarkName: '',
      scoringIndcGroupType: '',
      scoringTypeCode: '',
      benchmarkValue: '',
      benchmarkDesc: '',
      scoreValueMin: 0,
      scoreValueMax: 0,
      conditionExpression: '',
      desc: '',
      labels: labels,
    };

    this.ctgCfgScoringBenchmarkService
      .download(fileName, emptyCtgCfgScoringIndc)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: res => {
          const link = document.createElement('a');
          link.href = globalThis.URL.createObjectURL(res);
          link.download = 'danh_sach_diem_chuan_xep_hang.xlsx';
          link.click();
          globalThis.URL.revokeObjectURL(link.href);

          this.ts.showSuccess('Download thành công', 'INFO');
        },
        error: err => {
          this.ts.showError(err.error?.message || 'Lỗi xuất file', 'ERROR');
        }
      });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keyword = dataSearch.searchTerm ?? "";
    this.getAllData();
  }

  onAdd(): void {
    this.openModal(undefined, Action.ADD);
  }

  openEditModal(data: ListCtgCfgScoringBenchmark, action?: string): void {
    this.ctgCfgScoringBenchmarkService.getOneScoring(data.benchMarkCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: res => { this.transferData = res.data; this.openModal(this.transferData, action); },
        error: err => this.ts.showError(err.error?.message || 'ERROR', 'ERROR')
      });
  }

  openView(data: ListCtgCfgScoringBenchmark): void {
    this.ctgCfgScoringBenchmarkService.getOneScoring(data.benchMarkCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: res => { this.transferData = res.data; this.openModal(this.transferData, Action.VIEW); },
        error: err => this.ts.showError(err.error?.message || 'ERROR', 'ERROR')
      });
  }

  openModal(data?: CtgCfgScoringBenchmarkDTO, action?: string): void {
    const sizeModal = MODAL_SIZE.LARGE;
    const dialogRef = this.dialog.open(AddCtgCfgScoringBenchmarkComponent, {
      data: { data, action },
      width: sizeModal.width,
      height: sizeModal.height,
      autoFocus: false,
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe(res => {
        if (res) { this.currentPage = 0; this.pageSize = 10; this.getAllData(); }
      });
  }

  openConfirmDelete(row: ListCtgCfgScoringBenchmark): void {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe(res => { if (res) this.deleteScoring(row); });
  }

  deleteScoring(row: ListCtgCfgScoringBenchmark): void {
    this.ctgCfgScoringBenchmarkService.deleteScoring(row.benchMarkCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => { this.ts.showSuccess('Xóa thành công', 'Success'); this.getAllData(); },
        error: err => this.ts.showError(err.error?.message || 'ERROR', 'ERROR')
      });
  }
}
