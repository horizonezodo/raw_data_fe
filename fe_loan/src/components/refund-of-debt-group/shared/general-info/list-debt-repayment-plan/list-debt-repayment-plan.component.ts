import { Component, OnInit } from '@angular/core';
import { TbbeConfig, ColumnsTbbeConfig, TbBeComponent, TitleFlexComponent } from '@epas/core';

@Component({
  selector: 'app-list-debt-repayment-plan',
  imports: [
    TbBeComponent,
    TitleFlexComponent
  ],
  templateUrl: './list-debt-repayment-plan.component.html',
  styleUrl: './list-debt-repayment-plan.component.scss',
})
export class ListDebtRepaymentPlanComponent implements OnInit {
  isLoading: boolean = false;
  title: string = 'Thông tin kế hoạch trả nợ';
  subtitle: string = '';

  dataTable: any[] = [
    {
      repaymentPeriod: 'Kỳ 1',
      planDate: '2026-01-05',
      daysCount: 30,
      balanceAmount: 100000000,
      principalPlan: 10000000,
      interestPlan: 1500000,
      principalPaid: 10000000,
      interestPaid: 1500000,
      overdueDays: 0,
      planStatus: 'Đã thanh toán',
    },
    {
      repaymentPeriod: 'Kỳ 2',
      planDate: '2026-02-05',
      daysCount: 30,
      balanceAmount: 90000000,
      principalPlan: 10000000,
      interestPlan: 1400000,
      principalPaid: 5000000,
      interestPaid: 700000,
      overdueDays: 5,
      planStatus: 'Quá hạn',
    },
    {
      repaymentPeriod: 'Kỳ 3',
      planDate: '2026-03-05',
      daysCount: 30,
      balanceAmount: 80000000,
      principalPlan: 10000000,
      interestPlan: 1300000,
      principalPaid: 0,
      interestPaid: 0,
      overdueDays: 0,
      planStatus: 'Chưa đến hạn',
    },
    {
      repaymentPeriod: 'Kỳ 4',
      planDate: '2026-04-05',
      daysCount: 30,
      balanceAmount: 70000000,
      principalPlan: 10000000,
      interestPlan: 1200000,
      principalPaid: 0,
      interestPaid: 0,
      overdueDays: 0,
      planStatus: 'Chưa đến hạn',
    },
    {
      repaymentPeriod: 'Kỳ 5',
      planDate: '2026-05-05',
      daysCount: 30,
      balanceAmount: 60000000,
      principalPlan: 10000000,
      interestPlan: 1100000,
      principalPaid: 0,
      interestPaid: 0,
      overdueDays: 0,
      planStatus: 'Chưa đến hạn',
    },
    {
      repaymentPeriod: 'Kỳ 6',
      planDate: '2026-06-05',
      daysCount: 30,
      balanceAmount: 50000000,
      principalPlan: 10000000,
      interestPlan: 1000000,
      principalPaid: 0,
      interestPaid: 0,
      overdueDays: 0,
      planStatus: 'Chưa đến hạn',
    },
    {
      repaymentPeriod: 'Kỳ 7',
      planDate: '2026-07-05',
      daysCount: 30,
      balanceAmount: 40000000,
      principalPlan: 10000000,
      interestPlan: 900000,
      principalPaid: 0,
      interestPaid: 0,
      overdueDays: 0,
      planStatus: 'Chưa đến hạn',
    },
    {
      repaymentPeriod: 'Kỳ 8',
      planDate: '2026-08-05',
      daysCount: 30,
      balanceAmount: 30000000,
      principalPlan: 10000000,
      interestPlan: 800000,
      principalPaid: 0,
      interestPaid: 0,
      overdueDays: 0,
      planStatus: 'Chưa đến hạn',
    },
    {
      repaymentPeriod: 'Kỳ 9',
      planDate: '2026-09-05',
      daysCount: 30,
      balanceAmount: 20000000,
      principalPlan: 10000000,
      interestPlan: 700000,
      principalPaid: 0,
      interestPaid: 0,
      overdueDays: 0,
      planStatus: 'Chưa đến hạn',
    },
    {
      repaymentPeriod: 'Kỳ 10',
      planDate: '2026-10-05',
      daysCount: 30,
      balanceAmount: 10000000,
      principalPlan: 10000000,
      interestPlan: 600000,
      principalPaid: 0,
      interestPaid: 0,
      overdueDays: 0,
      planStatus: 'Chưa đến hạn',
    },
  ];

  tbConfig: TbbeConfig = {
    sort: true,
    paginator: false,
    downloadExcel: false,
    viewColumn: false,
    search: false,
    stt: false,
    emitOnSortChange: false,
    selectedOne: false,
  };
  columns: ColumnsTbbeConfig[] = [
    { key: 'repaymentPeriod', label: 'Kỳ trả nợ' },
    { key: 'planDate', label: 'Ngày kế hoạch', type: 'date' },
    { key: 'daysCount', label: 'Số ngày' },
    { key: 'balanceAmount', label: 'Số dư', type: 'number' },
    { key: 'principalPlan', label: 'Gốc KH', type: 'number' },
    { key: 'interestPlan', label: 'Lãi KH', type: 'number' },
    { key: 'principalPaid', label: 'Gốc đã trả', type: 'number' },
    { key: 'interestPaid', label: 'Lãi đã trả', type: 'number' },
    { key: 'overdueDays', label: 'Số ngày quá hạn', type: 'number' },
    { key: 'planStatus', label: 'Trạng thái KH' },
  ];
  totalItems: number = 0;
  currentPage: number = 0;
  pageSizes = [5, 10, 25, 100];
  pageSize: number = 10;

  ngOnInit() {
    this.totalItems = this.dataTable.length;
  }
}
