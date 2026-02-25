import { NumberFormatDirective } from '@/components/interest-process/shared/directive/number-format-directive.directive';
import { Common } from '@/interfaces/common.interface';
import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ColumnsTbfeConfig, FormFieldComponent, TbFeComponent, TbfeConfig } from '@epas/core';

@Component({
  selector: 'app-credit-contract',
  imports: [
    TbFeComponent,
    FormFieldComponent,
    ReactiveFormsModule,
    NumberFormatDirective
  ],
  templateUrl: './credit-contract.component.html',
  styleUrl: './credit-contract.component.scss',
})
export class CreditContractComponent implements OnInit {
  @Input() formContract!: FormGroup;

  tbConfig: TbfeConfig = {
    sort: false,
    paginator: false,
    selectedOne: false,
    add: false,
    downloadExcel: false,
    search: false,
    viewColumn: false,
    showHeader: false,
    stt: true
  };

  isLoading: boolean = false;
  dataTable: any[] = [];

  listReason: Common[] = [
    { commonCode: '01', commonName: 'Điều chỉnh thông tin hợp đồng' },
    { commonCode: '02', commonName: 'Điều chỉnh số tiền giải ngân' },
    { commonCode: '03', commonName: 'Điều chỉnh thời hạn vay' },
    { commonCode: '04', commonName: 'Điều chỉnh tài khoản thanh toán' },
    { commonCode: '05', commonName: 'Khách hàng yêu cầu hủy giao dịch' },
    { commonCode: '99', commonName: 'Khác' },
  ];


  columns: ColumnsTbfeConfig[] = [
    { key: 'contractNo', label: 'Số hợp đồng' },
    { key: 'loanDate', label: 'Ngày vay', type: 'date' },
    { key: 'maturityDate', label: 'Ngày đáo hạn', type: 'date' },
    { key: 'debtGroup', label: 'Nhóm nợ hiện tại', width: '150px' },
    { key: 'outstandingBalance', label: 'Dư nợ' },
    { key: 'provisionAmount', label: 'Số tiền trích lập' },
  ];

  getControl(controlName: string): FormControl {
    return this.formContract.get(controlName) as FormControl;
  }

  get isFormDisabled(): boolean {
    return this.formContract.disabled;
  }

  ngOnInit(): void {
    this.dataTable = [
      {
        contractNo: 'HDTD-001/2024',
        loanDate: '2024-01-15',
        maturityDate: '2026-01-15',
        debtGroup: 'Nhóm 1',
        outstandingBalance: '45.000.000',
        provisionAmount: '5.000.000',
      },
      {
        contractNo: 'HDTD-002/2023',
        loanDate: '2023-06-10',
        maturityDate: '2025-06-10',
        debtGroup: 'Nhóm 2',
        outstandingBalance: '98.000.000',
        provisionAmount: '12.000.000',
      },
      {
        contractNo: 'HDTD-003/2022',
        loanDate: '2022-09-05',
        maturityDate: '2025-09-05',
        debtGroup: 'Nhóm 3',
        outstandingBalance: '150.000.000',
        provisionAmount: '30.000.000',
      },
      {
        contractNo: 'HDTD-004/2024',
        loanDate: '2024-03-20',
        maturityDate: '2027-03-20',
        debtGroup: 'Nhóm 1',
        outstandingBalance: '72.000.000',
        provisionAmount: '8.000.000',
      },
      {
        contractNo: 'HDTD-005/2021',
        loanDate: '2021-12-01',
        maturityDate: '2024-12-01',
        debtGroup: 'Nhóm 4',
        outstandingBalance: '200.000.000',
        provisionAmount: '50.000.000',
      },
    ];


  }
}
