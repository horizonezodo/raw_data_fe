import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';

import { SearchFilter, ToastService } from '@mfe/service-common';
import {
  HistoricProcessInstanceModel,
  ProcessMonitorService,
  SearchHistoricProcessModel,
  StateModel,
} from 'data-access';

import { ReplaySubject, takeUntil } from 'rxjs';

import {
  ColumnsTbbeConfig,
  SearchChangedEvent,
  TbbeConfig,
} from 'custom-paginator';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'lib-process-monitor',
  templateUrl: './process-monitor.component.html',
  styleUrls: ['./process-monitor.component.scss'],
})
export class ProcessMonitorComponent implements OnInit, OnDestroy {
  form: FormGroup;
  title: string = 'Giám sát quy trình';
  subTitle: string = 'Danh sách quy trình';

  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = true;

  pageSizes = [5, 10, 25, 100];
  searchFilter = new SearchFilter();

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 0;
  pageChange: string;

  historicProcessIns: HistoricProcessInstanceModel[];

  tbConfig: TbbeConfig = {
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'processDefinitionName', label: 'Tên quy trình' },
    { key: 'id', label: 'ID quy trình' },
    { key: 'businessKey', label: 'Mã phương án' },
    { key: 'startTimeFormat', label: 'Thời gian tạo' },
    { key: 'endTimeFormat', label: 'Thời gian hoàn thành' },
    { key: 'state', label: 'Trạng thái', type: 'text' },
  ];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,

    private processMonitorService: ProcessMonitorService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  initForm() {
    this.form = this.fb.group({
      id: [''],
      businessKey: [''],
      state: [''],
      startTimeFrom: [''],
      startTimeTo: [''],
      endTimeFrom: [''],
      endTimeTo: [''],
    });
  }

  searchHistoricProcess: SearchHistoricProcessModel =
    new SearchHistoricProcessModel();
  getData() {
    this.isLoading = true;

    this.searchHistoricProcess = this.form.getRawValue();

    const params: any = {
      id: this.searchHistoricProcess.id,
      businessKey: this.searchHistoricProcess.businessKey,
      startTimeFrom: this.searchHistoricProcess.startTimeFrom,
      startTimeTo: this.searchHistoricProcess.startTimeTo,
      endTimeFrom: this.searchHistoricProcess.endTimeFrom,
      endTimeTo: this.searchHistoricProcess.endTimeTo,
      state: this.searchHistoricProcess.state,
      searchText: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.filter = this.searchTerm;

    this.processMonitorService.getHistoricProcess(params).subscribe({
      next: (res) => {
        this.historicProcessIns = res.data.content;
        this.totalElements = res.data.totalElements;

        this.historicProcessIns.forEach((item) => {
          item.startTimeFormat = this.formatDateTime(item.startTime);
          item.endTimeFormat = this.formatDateTime(item.endTime);
        });
        this.pageChange = 'get';
        this.mapStatus();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        console.log(err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  searchData() {
    this.isLoading = true;
    this.searchHistoricProcess = this.form.getRawValue();
    const params: any = {
      searchText: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.filter = this.searchTerm;

    this.processMonitorService.getHistoricProcess(params).subscribe({
      next: (res) => {
        this.historicProcessIns = res.data.content;
        this.totalElements = res.data.totalElements;
        this.pageChange = 'search';

        this.historicProcessIns.forEach((item) => {
          item.startTimeFormat = this.formatDateTime(item.startTime);
          item.endTimeFormat = this.formatDateTime(item.endTime);
        });
        this.mapStatus();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        console.log(err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onSearchAdvance() {
    this.resetPage();
    this.getData();
    this.pageChange = 'searchAdvance';
  }

  states: StateModel[] = [];
  getStates() {
    this.processMonitorService
      .getStates()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          res.data.forEach((item: string) => {
            if (item == 'ACTIVE') {
              this.states.push(new StateModel(item, 'Đang hoạt động'));
            } else if (item == 'COMPLETED') {
              this.states.push(new StateModel(item, 'Hoàn thành'));
            } else {
              this.states.push(new StateModel(item, 'Hủy luồng'));
            }
          });

          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (e) => {
          this.toastService.showError(e.error.message, 'Failure');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  mapBusinessStatus = new Map<String, String>();
  mapStatus() {
    this.mapBusinessStatus.set('ACTIVE', 'Đang thực hiện');
    this.mapBusinessStatus.set('SUSPENDED', 'Hủy luồng');
    this.mapBusinessStatus.set('COMPLETED', 'Hoàn thành');
    this.historicProcessIns.forEach((item) => {
      item.state = this.mapBusinessStatus.get(item.state) as string;
    });
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;

    if (
      this.searchTerm != dataSearch.searchTerm ||
      this.pageChange === 'search'
    ) {
      this.searchTerm = dataSearch.searchTerm;
      this.searchData();
    } else {
      this.getData();
    }
  }

  resetPage() {
    (this.currentPage = 0), (this.pageSize = 5);

    this.pageIndex = 0;
    this.pageSize = 5;
  }

  filter: string;

  openModal(row: HistoricProcessInstanceModel) {
    this.router.navigate(['detail'], {
      relativeTo: this.route,
      queryParams: { row: JSON.stringify(row) },
    });
  }

  formatDateTime(date: Date | string | null | undefined): string {
    if (!(date instanceof Date) && typeof date !== 'string') {
      return '';
    }
    const d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) {
      return '';
    }
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = String(d.getFullYear());
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
  }

  onRefresh() {
    this.form.reset();
  }
  ngOnInit(): void {
    this.initForm();
    this.getData();
    this.getStates();
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
