import { Component, Input } from '@angular/core';
import { ColumnsTbfeConfig, TbFeComponent, TbfeConfig } from '@epas/core';

@Component({
  selector: 'app-deposit-info',
  imports: [TbFeComponent],
  templateUrl: './deposit-info.component.html',
})
export class DepositInfoComponent {
  @Input() despositInfo?: any[];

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
    { key: 'taskName', label: 'Số sổ tiền gửi', type: 'text', width: '150px' },
    { key: 'status', label: 'Số dư', type: 'text', width: '120px' },
    {
      key: 'content',
      label: 'Kỳ hạn',
      type: 'text',
      width: '200px',
      tooltip: true,
    },
    {
      key: 'createdByCode',
      label: 'Lãi suất',
      type: 'text',
      width: '150px',
    },
    {
      key: 'createdByName',
      label: 'Ngày mở sổ',
      type: 'date-time-iso',
      width: '150px',
      isFormatDateTime: true,
    },
    {
      key: 'createdByPosition',
      label: 'Ngày đến hạn',
      type: 'date-time-iso',
      width: '150px',
      isFormatDateTime: true,
    },
    {
      key: 'createdTime',
      label: 'Trạng thái',
      type: 'text',
      width: '150px',
    },
  ];

  pageIndex = 0;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 100];
}
