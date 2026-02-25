import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ReplaySubject, takeUntil } from 'rxjs';

import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatExpansionModule } from '@angular/material/expansion';
import {
  BtnComponent,
  ColumnsTbbeConfig,
  FormFieldComponent,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { HistoricProcessInstanceModel } from '@/interfaces/historic-process-instance.interface';
import { ProcessMonitorService } from '@/services/process-monitor.service';

import { StateModel } from '@/interfaces/state.interface';
import { SearchHistoricProcessModel } from '@/interfaces/process-monitor.interface';

@Component({
  selector: 'app-process-monitor',
  templateUrl: './process-monitor.component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatIconModule,
    FormsModule,
    MatButtonModule,
    TitleFlexComponent,
    BtnComponent,
    MatExpansionModule,
    TbBeComponent,
    RouterModule,
    FormFieldComponent,
  ],
})
export class ProcessMonitorComponent implements OnInit, OnDestroy {
  form!: FormGroup;
  title = 'Giám sát quy trình';
  subTitle = 'Danh sách quy trình';
  selectedValue!: string;

  currentPage = 0;
  totalItems = 0;
  isLoading = true;

  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  pageChange!: string;

  historicProcessIns!: HistoricProcessInstanceModel[];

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

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly fb = inject(FormBuilder);
  private readonly processMonitorService = inject(ProcessMonitorService);
  private readonly toastService = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  initForm() {
    this.form = this.fb.group({
      id: [''],
      businessKey: [''],
      state: [''],
      startTimeFrom: [''],
      startTimeTo: [''],
      endTimeFrom: [''],
      endTimeTo: [''],
      serviceName: [''],
    });
  }

  searchHistoricProcess: SearchHistoricProcessModel = new SearchHistoricProcessModel();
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
      next: (res: any) => {
        this.historicProcessIns = res.data.content;
        this.totalElements = res.data.totalElements;

        for (const item of this.historicProcessIns) {
          item.startTimeFormat = this.formatDateTime(item.startTime);
          item.endTimeFormat = this.formatDateTime(item.endTime);
        }

        this.pageChange = 'get';
        this.mapStatus();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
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
      next: (res: any) => {
        this.historicProcessIns = res.data.content;
        this.totalElements = res.data.totalElements;
        this.pageChange = 'search';

        for (const item of this.historicProcessIns) {
          item.startTimeFormat = this.formatDateTime(item.startTime);
          item.endTimeFormat = this.formatDateTime(item.endTime);
        }
        this.mapStatus();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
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
  getStates(data: string) {
    this.processMonitorService
      .getStates()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          for (const item of res.data) {
            if (item == 'ACTIVE') {
              this.states.push(new StateModel(item, 'Đang hoạt động'));
            } else if (item == 'COMPLETED') {
              this.states.push(new StateModel(item, 'Hoàn thành'));
            } else {
              this.states.push(new StateModel(item, 'Hủy luồng'));
            }
          }

          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tải dữ liệu', 'Lỗi');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  mapBusinessStatus = new Map<string, string>();

  mapStatus() {
    this.mapBusinessStatus.set('ACTIVE', 'Đang thực hiện');
    this.mapBusinessStatus.set('SUSPENDED', 'Hủy luồng');
    this.mapBusinessStatus.set('COMPLETED', 'Hoàn thành');
    for(const item of this.historicProcessIns) {
      item.state = this.mapBusinessStatus.get(item.state) as string;
    }
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;

    if (this.searchTerm != dataSearch.searchTerm || this.pageChange === 'search') {
      this.searchTerm = dataSearch.searchTerm;
      this.searchData();
    } else {
      this.getData();
    }
  }

  resetPage() {
    this.currentPage = 0;
    this.pageSize = 5;
  }

  filter!: string;

  openModal(row: HistoricProcessInstanceModel) {
    this.router.navigate(['detail'], {
      relativeTo: this.route,
      queryParams: { row: JSON.stringify(row), typeService: this.selectedValue },
    });
  }

  formatDateTime(date: Date | string | null | undefined): string {
    if (!(date instanceof Date) && typeof date !== 'string') {
      return '';
    }
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) {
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
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
