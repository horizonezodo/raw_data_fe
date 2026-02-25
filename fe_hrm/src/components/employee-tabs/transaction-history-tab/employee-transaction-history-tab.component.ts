import { CommonModule } from '@angular/common';
import { Component, inject, ChangeDetectorRef } from '@angular/core';

import { TbfeConfig, TbFeComponent, ColumnsTbfeConfig } from '@epas/core';

import { TransactionHistory } from '@/interfaces/employee-tabs.interface';

@Component({
  selector: 'app-employee-transaction-history-tab',
  imports: [CommonModule, TbFeComponent],
  templateUrl: './employee-transaction-history-tab.component.html',
  styleUrl: './employee-transaction-history-tab.component.scss',
  standalone: true,
})
export class EmployeeTransactionHistoryTabComponent {
  transactionHistory: TransactionHistory[] = [];
  keywordSearch = '';
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = false;
  pageSizes = [5, 10, 25, 100];
  tbConfig: TbfeConfig = {
    sort: false,
    paginator: true,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: false,
    viewColumn: false,
    showHeader: false,
  };

  columnsTransactionHistory: ColumnsTbfeConfig[] = [
    {
      key: 'txnDate',
      label: 'Ngày giao dịch',
      type: 'text',
    },
    {
      key: 'createdBy',
      label: 'Người giao dịch',
      type: 'text',
    },
    {
      key: 'processTYpeName',
      label: 'Mã loại giao dịch',
      type: 'text',
      width: '200px',
    },
    {
      key: 'txnContent',
      label: 'Diễn giải',
      type: 'text',
      width: '300px',
    },
  ];
}

