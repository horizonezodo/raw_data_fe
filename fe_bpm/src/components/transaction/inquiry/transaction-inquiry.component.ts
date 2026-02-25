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
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';

import {
  FormFieldComponent,
  LayoutSidebarDynamicComponent,
  TitleFlexComponent,
  MenuTreeSelectComponent,
  ResponseData,
  TxnTableComponent,
  TxnTableHeaderButton,
  TxnTableColumn,
  TxnTableConfig,
  autoMapCellTemplates,
} from '@epas/core';
import {
  TransactionDto,
  TransactionInquiryOperationalStatus,
} from '@/interfaces/transaction.interface';
import { TransactionBaseComponent } from '@/components/transaction/transaction-base.component';

type TransactionInquiryTask = TransactionDto & {
  operationalStatus?: TransactionInquiryOperationalStatus;
  businessStatus?: TransactionInquiryOperationalStatus;
  modifiedDate?: string | Date;
  createdBy?: string;
  processTypeName?: string;
  slaProcessDeadline?: string | Date;
};

@Component({
  selector: 'app-transaction-inquiry',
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
  styleUrls: ['./transaction-inquiry.component.scss'],
  templateUrl: './transaction-inquiry.component.html',
})
export class TransactionInquiryComponent
  extends TransactionBaseComponent
  implements OnInit, AfterViewInit, OnDestroy
{
  // ViewChild templates - names match column keys
  @ViewChild('info') infoTemplate?: TemplateRef<any>;
  @ViewChild('businessStatus') businessStatusTemplate?: TemplateRef<any>;
  @ViewChild('slaProcessDeadline') slaProcessDeadlineTemplate?: TemplateRef<any>;
  @ViewChild('modifiedDate') modifiedDateTemplate?: TemplateRef<any>;
  @ViewChild('slaStatusLabel') slaStatusLabelTemplate?: TemplateRef<any>;
  @ViewChild('creator') creatorTemplate?: TemplateRef<any>;

  private readonly router = inject(Router);

  cellTemplates: Record<string, TemplateRef<any>> = {};
  title = 'Tìm kiếm giao dịch';
  subtitle = 'Thông tin giao dịch';
  length = 0;

  tasks: TransactionInquiryTask[] = [];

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
      key: 'businessStatus',
      label: 'Trạng thái',
      visible: true,
      align: 'center',
    },
    {
      key: 'slaProcessDeadline',
      label: 'Thời hạn',
      visible: true,
      align: 'center',
    },
    {
      key: 'modifiedDate',
      label: 'Thời gian hoàn thành',
      visible: true,
      align: 'center',
    },
    {
      key: 'slaStatusLabel',
      label: 'Trạng thái SLA',
      visible: true,
      align: 'center',
      width: '150px',
    },
    {
      key: 'creator',
      label: 'Người lập',
      visible: true,
      align: 'center',
    },
  ];

  headerButtons: TxnTableHeaderButton[] = [];

  // Map trạng thái SLA từ backend -> label + class
  // Backend trả về: WITHIN_DEADLINE, APPROACH, OVER
  slaStatusMap: Record<string, { label: string; className: string; classText: string }> = {
    WITHIN_DEADLINE: { label: 'Trong hạn', className: 'sla-ok', classText: 'text-success' },
    APPROACH: { label: 'Gần đến hạn', className: 'sla-near', classText: 'text-warning' },
    OVER: { label: 'Quá hạn', className: 'sla-over', classText: 'text-danger' },
  };

  operationalStatusMap: Record<TransactionInquiryOperationalStatus, { label: string }> = {
    COMPLETE: { label: 'Hoàn thành' },
    ACTIVE: { label: 'Đang thực hiện' },
    CANCEL: { label: 'Hủy' },
  };

  ngOnInit() {
    const defaultDates = this.getDefaultDateRange();

    this.filterForm = this.fb.group({
      fromDate: [defaultDates.fromDate],
      toDate: [defaultDates.toDate],
      orgCode: [''],
      businessStatus: ['ALL'],
      slaStatus: ['ALL'],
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
    const fileName = 'transaction_inquiry';
    this.handleExportExcel(
      this.transactionService.downloadExcelInquiry(filter, fileName),
      fileName,
    );
  }

  statusClass(slaStatus?: string): string {
    return this.getSlaStatusClass(slaStatus);
  }

  statusLabel(slaStatus?: string): string {
    return this.getSlaStatusLabel(slaStatus);
  }

  statusClassText(slaStatus?: string): string {
    return this.slaStatusMap[slaStatus || '']?.classText || '';
  }

  businessStatusLabel(status: TransactionInquiryOperationalStatus): string {
    return this.operationalStatusMap[status]?.label || '';
  }

  protected loadTasks(
    params?: Partial<TransactionInquiryTask> & {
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

    this.transactionService
      .searchInquiry(keyword, filter as any, this.pageIndex, this.pageSize)
      .subscribe((res: ResponseData<any>) => {
        if (res?.status === 200 && res.data) {
          this.tasks = res.data.content ?? [];
          this.length = res.data.totalElements ?? 0;
        }
      });
  }

  onRowClick(row: any) {
    const formKey: string = row.formKey;

    const queryParams: any = {
      taskId: row.taskId,
      layout: false,
      redirect: 'bpm/transaction-inquiry',
    };

    if (row?.isFullscreen === 0) {
      delete queryParams.layout;
    }

    this.router.navigate([formKey], { queryParams });
  }
}
