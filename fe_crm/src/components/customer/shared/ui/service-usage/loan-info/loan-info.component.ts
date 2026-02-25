import { Component, Input } from '@angular/core';
import { ColumnsTbfeConfig, TbFeComponent, TbfeConfig } from '@epas/core';

@Component({
  selector: 'app-loan-info',
  imports: [TbFeComponent],
  templateUrl: './loan-info.component.html',
})
export class LoanInfoComponent {
  @Input() loanInfo?: any[];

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
    { key: 'taskName', label: 'Số HDTD', type: 'text', width: '150px' },
    { key: 'status', label: 'Mã khế ước', type: 'text', width: '120px' },
    {
      key: 'content',
      label: 'Số dư',
      type: 'text',
      width: '200px',
      tooltip: true,
    },
    {
      key: 'createdByCode',
      label: 'Thời hạn (Tháng)',
      type: 'text',
      width: '150px',
    },
    {
      key: 'createdByName',
      label: 'Lãi suất',
      type: 'text',
      width: '150px',
    },
    {
      key: 'createdByPosition',
      label: 'Ngày vay',
      type: 'date-time-iso',
      width: '150px',
      isFormatDateTime: true,
    },
    {
      key: 'createdTime',
      label: 'Ngày đáo hạn',
      type: 'date-time-iso',
      width: '150px',
      isFormatDateTime: true,
    },
    {
      key: 'a',
      label: 'Trạng thái',
      type: 'text',
      width: '150px',
    },
  ];

  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 100];
}
