import { Component, Input } from '@angular/core';
import { ColumnsTbfeConfig, TbFeComponent, TbfeConfig } from '@epas/core';
import { TransactionHistory } from '@/interfaces/customer-info.interface';

@Component({
  selector: 'app-transaction-history',
  imports: [TbFeComponent],
  templateUrl: './transaction-history.component.html',
})
export class TransactionHistoryComponent {
  @Input() histories?: TransactionHistory[];

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
    showTotalRecord: true,
    rowActive: false,
    actionDropdown: false,
  };

  columns: ColumnsTbfeConfig[] = [
    {
      key: 'txnDate',
      label: 'Ngày giao dịch',
      type: 'date',
      width: '180px',
      isFormatDateTime: true,
    },
    {
      key: 'createdBy',
      label: 'Người giao dịch',
      type: 'text',
      width: '150px'
    },
    {
      key: 'processTypeName',
      label: 'Mã loại giao dịch',
      type: 'text',
      width: '200px'
    },
    {
      key: 'txnContent',
      label: 'Diễn giải',
      type: 'text',
      tooltip: true,
    },
  ];

  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 100];
}
