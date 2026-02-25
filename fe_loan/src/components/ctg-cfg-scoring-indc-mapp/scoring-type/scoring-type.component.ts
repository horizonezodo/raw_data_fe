import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { debounceTime, distinctUntilChanged, ReplaySubject, Subject } from 'rxjs';

import { CtgCfgScoringTypeService } from '@/services/ctg-cfg-scoring-type.service';
import { ToastService, ColumnsTbbeConfig, TbbeConfig, ActionTbbeConfig, SearchChangedEvent, TbBeComponent, TitleFlexComponent } from '@epas/core';
import { CtgCfgScoringTypeDTO } from '@/interfaces/ctg-cfg-scoring-indc.interface';


@Component({
  selector: 'lib-scoring-type',
  standalone: true,
  imports: [CommonModule, TbBeComponent, TitleFlexComponent],
  templateUrl: './scoring-type.component.html',
})
export class ScoringTypeComponent implements OnInit, OnChanges {
  @Input() reloadKey!: number;

  // ===================== INJECT =====================
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly ctgCfgScoringTypeService = inject(CtgCfgScoringTypeService);

  title = 'Danh sách xếp hạng loại tín dụng';
  pageSize = 999;
  currentPage = 0;
  totalItems = 0;
  pageSizes = [5, 10, 25, 100];
  keyword = '';
  isLoading = false;
  data: CtgCfgScoringTypeDTO[] = [];

  @Output() rowSelected = new EventEmitter<CtgCfgScoringTypeDTO>();

  private readonly destroyed$ = new ReplaySubject<boolean>(1);
  searchSubject = new Subject<string>();

  columns: ColumnsTbbeConfig[] = [
    { key: 'scoringTypeCode', label: 'Mã loại xếp hạng', width: '150px' },
    { key: 'scoringTypeName', label: 'Tên loại xếp hạng', width: '300px' },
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
    if (changes['reloadKey']) {
      this.getAllData();
    }
  }

  ngOnInit(): void {
    this.getAllData();

    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(keyword => {
        this.keyword = keyword;
        this.currentPage = 0;
        this.getAllData();
      });
  }

  getAllData(): void {
    this.isLoading = true;

    const pageable = {
      page: this.currentPage,
      size: this.pageSize,
    };

    this.ctgCfgScoringTypeService.page(this.keyword, pageable).subscribe({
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
    this.getAllData();
  }

  clickRow(row: CtgCfgScoringTypeDTO): void {
    this.rowSelected.emit(row);
  }
}
