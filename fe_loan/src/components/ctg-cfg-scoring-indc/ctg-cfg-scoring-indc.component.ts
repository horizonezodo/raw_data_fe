import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged, ReplaySubject, Subject } from 'rxjs';
import { AddCtgCfgScoringIndcComponent } from './add-ctg-cfg-scoring-indc/add-ctg-cfg-scoring-indc.component';
import { CtgCfgScoringIndc, CtgCfgScoringIndcAdd } from '@/interfaces/ctg-cfg-scoring-indc.interface';
import { ColumnsTbbeConfig, TbbeConfig, ActionTbbeConfig, Action, ToastService, SearchChangedEvent, MODAL_SIZE, ConfirmDialogComponent, BtnComponent, TbBeComponent, TitleFlexComponent } from '@epas/core';
import { CtgCfgScoringIndcService } from '@/services/ctg-cfg-scoring-indc.service';

@Component({
  selector: 'lib-ctg-cfg-scoring-indc',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    BtnComponent,
    TbBeComponent,
    TitleFlexComponent
  ],
  templateUrl: './ctg-cfg-scoring-indc.component.html',
})
export class CtgCfgScoringIndcComponent implements OnInit {

  title: string = 'Chỉ tiêu xếp hạng';
  subtitle: string = 'Danh sách chỉ tiêu xếp hạng';

  pageSize: number = 10;
  currentPage: number = 0;
  totalItems: number = 0;

  pageSizes = [5, 10, 25, 100];
  keyword: string = '';
  isLoading = false;

  data: CtgCfgScoringIndc[] = [];
  transferData!: CtgCfgScoringIndcAdd;

  formData: any;
  private readonly destroyed$ = new ReplaySubject(1);
  searchSubject = new Subject<string>();

  columns: ColumnsTbbeConfig[] = [
    { key: 'indicatorCode', label: 'Mã chỉ tiêu', width: '150px' },
    { key: 'indicatorName', label: 'Tên chỉ tiêu', width: '300px' },
    { key: 'formatNumber', label: 'Trọng số (%)', width: '100px', type: 'text' },
    { key: 'controlType', label: 'Kiểu điều khiển', width: '150px' },
    { key: 'dataType', label: 'Kiểu dữ liệu', width: '150px' },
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
      onClick: (row: CtgCfgScoringIndc) => this.openEditModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgScoringIndc) => this.openConfirmDelete(row),
    },
  ];
  private readonly ts = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog)
  private readonly ctgCfgScoringIndcService = inject(CtgCfgScoringIndcService);


  ngOnInit(): void {
    this.getAllData();

    this.searchSubject
      .pipe(debounceTime(100), distinctUntilChanged())
      .subscribe((kw) => {
        this.keyword = kw;
        this.getAllData();
      });
  }

  getAllData(): void {
    const pageable = {
      page: this.currentPage,
      size: this.pageSize,
    };

    this.ctgCfgScoringIndcService.getAllScoring(this.keyword, pageable).subscribe({
      next: (res: any) => {
        this.data = res.data.content.map((item: any) => ({
          ...item,
          formatNumber: this.formatNumberVi(item.weightScore),
        }));

        this.totalItems = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: (err: any) => {
        this.ts.showError(err.error.message, 'ERROR');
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


  exportExcel(e: any) {
    const fileName = 'danh sach chi tieu xep hang';
    const labels = this.columns.map(c => c.label);

    const emptyObj: CtgCfgScoringIndc = {
      indicatorCode: '',
      indicatorName: '',
      weightScore: 0,
      controlType: '',
      dataType: '',
      labels: labels,
      isSelect: false
    };

    this.ctgCfgScoringIndcService.download(fileName, emptyObj).subscribe({
      next: (res: any) => {
        const downloadFileName = 'danh_sach_chi_tieu_xep_hang.xlsx';
        const link = document.createElement('a');
        const url = globalThis.URL.createObjectURL(res);

        link.href = url;
        link.download = downloadFileName;
        link.click();

        globalThis.URL.revokeObjectURL(url);
        this.ts.showSuccess('Download thành công', 'INFO');
      },

      error: (err: any) => {
        this.ts.showError(err.error?.message, 'ERROR');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  onSearchChanged(e: SearchChangedEvent): void {
    this.currentPage = e.paginator.pageIndex;
    this.pageSize = e.paginator.pageSize;
    this.keyword = e.searchTerm ?? "";
    this.getAllData();
  }

  onAdd() {
    this.openModal(undefined, Action.ADD);
  }

  openEditModal(data: CtgCfgScoringIndc, action?: string) {
    this.ctgCfgScoringIndcService.getOneScoring(data.indicatorCode).subscribe({
      next: (res: any) => {
        this.transferData = res.data;
        this.openModal(this.transferData, action);
      },
      error: (err: any) => this.ts.showError(err.error.message, 'ERROR')
    });
  }

  openView(data: CtgCfgScoringIndc) {
    this.ctgCfgScoringIndcService.getOneScoring(data.indicatorCode).subscribe({
      next: (res: any) => {
        this.transferData = res.data;
        this.openModal(this.transferData, Action.VIEW);
      },
      error: (err: any) => this.ts.showError(err.error.message, 'ERROR')
    });
  }

  openModal(data?: CtgCfgScoringIndcAdd, action?: string) {
    const size = MODAL_SIZE.LARGE;

    const dialogRef = this.dialog.open(AddCtgCfgScoringIndcComponent, {
      data: { data, action },
      width: size.width,
      height: size.height,
    });

    dialogRef.afterClosed().subscribe(() => {
      this.pageSize = 10;
      this.currentPage = 0;
      this.getAllData();
    });
  }

  openConfirmDelete(row: CtgCfgScoringIndc) {
    const size = MODAL_SIZE.XS;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: size.width,
      height: size.height,
    });

    dialogRef.afterClosed().subscribe((res) => {
      if (res) this.deleteScoring(row);
    });
  }

  deleteScoring(row: CtgCfgScoringIndc) {
    this.ctgCfgScoringIndcService.deleteScoring(row.indicatorCode).subscribe({
      next: () => {
        this.ts.showSuccess('Xóa thành công', 'Success');
        this.getAllData();
      },
      error: (err: any) => this.ts.showError(err.error.message, 'ERROR')
    });
  }
}
