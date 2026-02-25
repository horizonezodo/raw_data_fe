import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  TemplateRef,
  AfterViewInit,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';

import {
  FormFieldComponent,
  LayoutSidebarDynamicComponent,
  TitleFlexComponent,
  MenuTreeSelectComponent,
  TxnTableComponent,
  TxnTableHeaderButton,
  TxnTableColumn,
  TxnTableConfig,
  autoMapCellTemplates,
  ResponseData,
  PageResponse,
} from '@epas/core';

import { MatTooltipModule } from '@angular/material/tooltip';
import { TransactionDto } from '@/interfaces/transaction.interface';
import { TransactionBaseComponent } from '@/components/transaction/transaction-base.component';

@Component({
  selector: 'app-transaction-outbox',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TitleFlexComponent,
    LayoutSidebarDynamicComponent,
    FormFieldComponent,
    MenuTreeSelectComponent,
    TxnTableComponent,
    MatIconModule,
    MatTooltipModule,
  ],
  styleUrls: ['./transaction-outbox.component.scss'],
  templateUrl: './transaction-outbox.component.html',
})
export class TransactionOutboxComponent
  extends TransactionBaseComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  @ViewChild('info') infoTemplate?: TemplateRef<any>;
  @ViewChild('operationalStatus') operationalStatusTemplate?: TemplateRef<any>;
  @ViewChild('taskUpdateTime') taskUpdateTimeTemplate?: TemplateRef<any>;
  @ViewChild('slaTaskDeadline') slaTaskDeadlineTemplate?: TemplateRef<any>;
  @ViewChild('slaResult') slaResultTemplate?: TemplateRef<any>;
  @ViewChild('prevActionBy') prevActionByTemplate?: TemplateRef<any>;

  private readonly router = inject(Router);

  cellTemplates: Record<string, TemplateRef<any>> = {};
  title = 'Giao dịch đi';
  subtitle = 'Thông tin giao dịch đi';
  length = 0;

  tasks: TransactionDto[] = [];

  txnTableConfig: TxnTableConfig = {
    showHeader: true,
    showSearch: true,
    showDownloadExcel: true,
    showViewColumn: true,
    showPagination: true,
    showSelection: false,
    showRowNumber: true,
    pageSizeOptions: [10, 20, 50, 100],
    defaultPageSize: 10,
    rowIdentifierKey: 'taskId',
    height: 'calc(100vh - 356px)',
  };

  txnTableColumns: TxnTableColumn[] = [
    {
      key: 'info',
      label: 'Thông tin giao dịch / Tác vụ',
      visible: true,
    },
    {
      key: 'taskUpdateTime',
      label: 'Thời gian hoàn thành',
      visible: true,
      align: 'center',
    },
    {
      key: 'slaTaskDeadline',
      label: 'Thời hạn',
      visible: true,
      align: 'center',
    },
    {
      key: 'slaResult',
      label: 'Trạng thái SLA',
      visible: true,
      align: 'center',
      width: '150px',
    },
    {
      key: 'prevActionBy',
      label: 'Nhân sự bước trước',
      visible: true,
      align: 'center',
    },
  ];

  headerButtons: TxnTableHeaderButton[] = [];

  slaResultMap: Record<string, { label: string; className: string }> = {
    ACHIEVED: { label: 'Đạt SLA', className: 'sla-ok' },
    BREACHED: { label: 'Không đạt SLA', className: 'sla-over' },
  };

  operationalStatusMap: Record<string, { label: string; className: string }> = {
    completed: { label: 'Hoàn thành', className: 'status-completed' },
    'in-progress': { label: 'Đang thực hiện', className: 'status-in-progress' },
    cancelled: { label: 'Hủy', className: 'status-cancelled' },
  };

  ngOnInit() {
    const defaultDates = this.getDefaultDateRange();

    this.filterForm = this.fb.group({
      fromDate: [defaultDates.fromDate],
      toDate: [defaultDates.toDate],
      orgCode: [''],
      slaResult: ['ALL'],
    });
    this.initialize();
  }

  ngAfterViewInit() {
    this.cellTemplates = autoMapCellTemplates(this, this.txnTableColumns);
  }

  ngOnDestroy() {
    this.cleanup();
  }

  onExportExcel() {
    const filter = this.buildFilter();
    const fileName = 'transaction_outbox';
    this.handleExportExcel(this.transactionService.downloadExcelOutbox(filter, fileName), fileName);
  }

  slaResultClass(slaResult: string): string {
    return this.slaResultMap[slaResult]?.className || '';
  }

  slaResultLabel(slaResult: string): string {
    return this.slaResultMap[slaResult]?.label || '';
  }

  slaResultTextClass(slaResult: string): string {
    if (slaResult === 'ACHIEVED') {
      return 'text-success';
    } else if (slaResult === 'BREACHED') {
      return 'text-danger';
    }
    return '';
  }

  operationalStatusLabel(status: string): string {
    return this.operationalStatusMap[status]?.label || status || '';
  }

  operationalStatusClass(status: string): string {
    return this.operationalStatusMap[status]?.className || '';
  }

  protected loadTasks(
    params?: Partial<TransactionDto> & {
      keyword?: string;
      pageIndex?: number;
      pageSize?: number;
    },
  ) {
    const {
      keyword = this.keyword,
      pageIndex = this.pageIndex,
      pageSize = this.pageSize,
    } = params ?? {};

    this.pageIndex = pageIndex;
    this.pageSize = pageSize;

    const filter = this.buildFilter();

    this.transactionService.searchOutbox(keyword, filter, this.pageIndex, this.pageSize).subscribe({
      next: (response: ResponseData<PageResponse<TransactionDto[]>>) => {
        if (response?.status === 200 && response.data?.content) {
          this.tasks = response.data.content ?? [];
          this.length = response.data.totalElements ?? 0;
        }
      },
    });
  }

  onRowClick(row: any) {
    const formKey: string = row.formKey;

    const queryParams: any = {
      taskId: row.taskId,
      layout: false,
      redirect: 'bpm/transaction-outbox',
    };

    if (row?.isFullscreen === 0) {
      delete queryParams.layout;
    }

    this.router.navigate([formKey], { queryParams });
  }
}
