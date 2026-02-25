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

import { CtgCfgScoringIndcGroupService } from '@/services/ctg-cfg-scoring-indc-group.service';
import { ToastService, ColumnsTbbeConfig, TbbeConfig, ActionTbbeConfig, SearchChangedEvent, TbBeComponent, TitleFlexComponent } from '@epas/core';
import { ReplaySubject, Subject } from 'rxjs';
import { CtgCfgScoringTypeDTO, CtgCfgScoringIndcGroupDTO } from '@/interfaces/ctg-cfg-scoring-indc.interface';


@Component({
  selector: 'lib-scoring-indc-group',
  standalone: true,
  imports: [CommonModule, TbBeComponent, TitleFlexComponent],
  templateUrl: './scoring-indc-group.component.html',
})
export class ScoringIndcGroupComponent implements OnChanges {

  // ========= INJECT =========
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly ctgCfgScoringIndcGroupService = inject(CtgCfgScoringIndcGroupService);

  @Input() selectedRow!: CtgCfgScoringTypeDTO;
  @Output() rowGroupSelected = new EventEmitter<CtgCfgScoringIndcGroupDTO>();

  title = 'Danh sách nhóm chỉ tiêu';
  pageSize = 999;
  currentPage = 0;
  totalItems = 0;
  pageSizes = [5, 10, 25, 100];
  keyword = '';
  isLoading = false;
  data: CtgCfgScoringIndcGroupDTO[] = [];

  private readonly destroyed$ = new ReplaySubject<boolean>(1);
  searchSubject = new Subject<string>();

  columns: ColumnsTbbeConfig[] = [
    { key: 'scoringIndcGroupCode', label: 'Mã nhóm chỉ tiêu', width: '150px' },
    { key: 'scoringIndcGroupName', label: 'Tên nhóm chỉ tiêu', width: '300px' },
  ];

  tbConfig: TbbeConfig = {
    select: false,
    sort: true,
    paginator: false,
    downloadExcel: false,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
  };

  actions: ActionTbbeConfig[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['selectedRow']) {

      if (!this.selectedRow) {
        this.data = [];
        this.currentPage = 0;
        return;
      }

      if (this.selectedRow.scoringTypeCode) {
        this.currentPage = 0;
        this.getAllData(this.selectedRow.scoringTypeCode);
      }
    }
  }


  getAllData(scoringTypeCode: string): void {
    this.isLoading = true;

    const pageable = {
      page: this.currentPage,
      size: this.pageSize,
    };

    this.ctgCfgScoringIndcGroupService
      .getAllScoring(scoringTypeCode, this.keyword, pageable)
      .subscribe({
        next: (res: any) => {
          this.data = res.data?.content || [];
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

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.keyword = dataSearch.searchTerm ?? "";

    if (this.selectedRow?.scoringTypeCode) {
      this.getAllData(this.selectedRow.scoringTypeCode);
    }
  }

  clickRow(row: CtgCfgScoringIndcGroupDTO): void {
    this.rowGroupSelected.emit(row);
  }
}
