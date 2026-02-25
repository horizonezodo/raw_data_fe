import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { CtgCfgScoringIndcService } from '@/services/ctg-cfg-scoring-indc.service';
import { ToastService, ColumnsTbbeConfig, TbbeConfig, ActionTbbeConfig, SearchChangedEvent, TitleFlexComponent, TbBeComponent } from '@epas/core';
import { ReplaySubject, Subject } from 'rxjs';
import { CtgCfgScoringIndcGroupDTO, CtgCfgScoringIndc } from '@/interfaces/ctg-cfg-scoring-indc.interface';

@Component({
  selector: 'lib-scoring-indc',
  standalone: true,
  imports: [CommonModule, TitleFlexComponent, TbBeComponent],
  templateUrl: './scoring-indc.component.html',
})
export class ScoringIndcComponent implements OnChanges {

  // ============ inject services ============
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly ctgCfgScoringIndcService = inject(CtgCfgScoringIndcService);

  @Input() selectedGroupRow!: CtgCfgScoringIndcGroupDTO;
  @Output() listChanged = new EventEmitter<CtgCfgScoringIndc[]>();

  title = 'Danh sách chỉ tiêu';
  pageSize = 999;
  currentPage = 0;
  totalItems = 0;
  pageSizes = [5, 10, 25, 100];
  keyword = '';
  isLoading = false;

  dataTable: CtgCfgScoringIndc[] = [];
  selectedData: CtgCfgScoringIndc[] = [];

  preselectedField = 'select';
  private readonly destroyed$ = new ReplaySubject<boolean>(1);
  searchSubject = new Subject<string>();

  columns: ColumnsTbbeConfig[] = [
    { key: 'indicatorCode', label: 'Mã chỉ tiêu', width: '150px', editable: false },
    { key: 'indicatorName', label: 'Tên chỉ tiêu', width: '300px', editable: false },
    { key: 'sortNumber', label: 'Thứ tự', width: '100px', editable: true },
  ];

  tbConfig: TbbeConfig = {
    select: true,
    sort: true,
    paginator: false,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
    rowEdit: true,
  };

  actions: ActionTbbeConfig[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedGroupRow']) {

      if (!this.selectedGroupRow) {
        this.dataTable = [];
        this.currentPage = 0;
        return;
      }

      if (this.selectedGroupRow.scoringIndcGroupCode) {
        this.currentPage = 0;
        this.getAllData();
      }
    }
  }


  getAllData(): void {
    if (!this.selectedGroupRow?.scoringIndcGroupCode) return;

    this.isLoading = true;
    const pageable = { page: this.currentPage, size: this.pageSize };

    this.ctgCfgScoringIndcService
      .page(this.selectedGroupRow.scoringIndcGroupCode, this.keyword, pageable)
      .subscribe({
        next: (res: any) => {
          let data: CtgCfgScoringIndc[] = res.data?.content || [];
          const groupCode = this.selectedGroupRow?.scoringIndcGroupCode;

          // Lấy dữ liệu đã lưu từ localStorage
          const savedStr = localStorage.getItem('scoring-indc');
          if (savedStr && groupCode) {
            const saved: Record<string, CtgCfgScoringIndc[]> = JSON.parse(savedStr);
            const savedForGroup = saved[groupCode];

            if (savedForGroup && Array.isArray(savedForGroup)) {
              data = data.map(item => {
                const match = savedForGroup.find(
                  savedItem => savedItem.indicatorCode === item.indicatorCode
                );
                return { ...item, isSelect: match ? match.isSelect : false };
              });
            }
          }

          this.dataTable = data;
          this.totalItems = res.data?.totalElements || 0;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          this.ts.showError(err?.error?.message || 'Có lỗi xảy ra', 'ERROR');
          this.isLoading = false;
        }
      });
  }

  onChangeData(data: any) {
    const groupCode = this.selectedGroupRow?.scoringIndcGroupCode;
    if (!groupCode) return;

    this.dataTable = this.dataTable.map(item =>
      item.indicatorCode === data.indicatorCode
        ? {
          ...item,
          sortNumber: data.sortNumber,
          isSelect: true
        }
        : item
    );

    const key = 'scoring-indc';

    const existingStr = localStorage.getItem(key);
    const existing: Record<string, CtgCfgScoringIndc[]> =
      existingStr ? JSON.parse(existingStr) : {};

    const updatedRows = existing[groupCode] ?? [];

    const index = updatedRows.findIndex(
      r => r.indicatorCode === data.indicatorCode
    );

    if (index >= 0) {
      updatedRows[index] = {
        ...updatedRows[index],
        sortNumber: data.sortNumber,
        isSelect: true
      };
    } else {
      updatedRows.push({
        ...data,
        isSelect: true
      });
    }

    existing[groupCode] = updatedRows;
    localStorage.setItem(key, JSON.stringify(existing));

    this.listChanged.emit(updatedRows);
  }


  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keyword = dataSearch.searchTerm ?? "";
    this.getAllData();
  }

  clickSelect(rows: CtgCfgScoringIndc[]): void {
    const updatedRows = rows.map(row => ({ ...row, isSelect: true }));
    const groupCode = this.selectedGroupRow?.scoringIndcGroupCode;
    if (!groupCode) return;

    const key = 'scoring-indc';

    // Lấy dữ liệu cũ từ localStorage
    const existingStr = localStorage.getItem(key);
    const existing: Record<string, CtgCfgScoringIndc[]> = existingStr ? JSON.parse(existingStr) : {};

    // Cập nhật hoặc thêm mới
    existing[groupCode] = updatedRows;

    // Ghi lại vào localStorage
    localStorage.setItem(key, JSON.stringify(existing));

    // Emit sự kiện
    this.listChanged.emit(updatedRows);
  }
}
