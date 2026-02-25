import { NumberFormatDirective } from '@/components/interest-process/shared/directive/number-format-directive.directive';
import { Common } from '@/interfaces/common.interface';
import { Component, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { FormFieldComponent } from '@epas/core';

@Component({
  selector: 'app-plan-info',
  imports: [
    ReactiveFormsModule,
    FormFieldComponent,
    NumberFormatDirective
  ],
  templateUrl: './plan-info.component.html',
  styleUrl: './plan-info.component.scss',
})
export class PlanInfoComponent implements OnInit {


  readonly fb = inject(FormBuilder);

  formBasicInfo!: FormGroup;
  listManagerOfficer: Common[] = [
    { commonCode: 'CB01', commonName: 'Nguyễn Văn An' },
    { commonCode: 'CB02', commonName: 'Trần Thị Bình' },
    { commonCode: 'CB03', commonName: 'Lê Hoàng Long' }
  ];

  listProjectDuration: Common[] = [
    { commonCode: '6', commonName: '6 tháng' },
    { commonCode: '12', commonName: '12 tháng' },
    { commonCode: '24', commonName: '24 tháng' },
    { commonCode: '36', commonName: '36 tháng' }
  ];

  listProjectAddress: Common[] = [
    { commonCode: 'ADDR01', commonName: 'Thôn An Phú' },
    { commonCode: 'ADDR02', commonName: 'Khu phố Bình An' },
    { commonCode: 'ADDR03', commonName: 'Ấp Tân Lợi' }
  ];

  listWard: Common[] = [
    { commonCode: 'WARD01', commonName: 'Phường 1' },
    { commonCode: 'WARD02', commonName: 'Phường 2' },
    { commonCode: 'WARD03', commonName: 'Xã Tân Phú' }
  ];

  listAreaDetail: Common[] = [
    { commonCode: 'AREA01', commonName: 'Khu trung tâm' },
    { commonCode: 'AREA02', commonName: 'Vùng ven' },
    { commonCode: 'AREA03', commonName: 'Vùng sản xuất' }
  ];

  listManagingUnit: Common[] = [
    { commonCode: 'DV01', commonName: 'Phòng Tín dụng' },
    { commonCode: 'DV02', commonName: 'Phòng Kế hoạch' },
    { commonCode: 'DV03', commonName: 'Phòng Quản lý rủi ro' }
  ];

  listPlanType: Common[] = [
    { commonCode: 'PA01', commonName: 'Phương án trồng trọt' },
    { commonCode: 'PA02', commonName: 'Phương án chăn nuôi' },
    { commonCode: 'PA03', commonName: 'Phương án kinh doanh dịch vụ' }
  ];


  getControl(controlName: string): FormControl {
    return this.formBasicInfo.get(controlName) as FormControl;
  }

  initForm() {
    this.formBasicInfo = this.fb.group({
      // Thông tin chung
      planType: [''],
      managingUnit: [''],
      requestDate: [null],

      planName: ['', Validators.required],
      planCode: [''],

      projectOwner: [''],
      ownerPosition: [''],

      idNumber: [''],
      idIssueDate: [null],
      idIssuePlace: [''],

      permanentAddress: [''],
      phoneNumber: [''],

      projectAddress: [''],
      ward: [''],
      areaDetail: [''],
      detailAddress: [''],

      memberCount: [0],
      projectDuration: [0],
      projectStartDate: [null],
      projectEndDate: [null],

      totalCapital: [0],
      ownCapital: [0],
      requestedLoan: [0],

      bankLoanHouseholds: [0],
      bankOutstandingDebt: [0],

      managerOfficer: [''],

      // Thông tin dự toán
      estimatedCost: [0],
      estimatedRevenue: [0],
      estimatedProfit: [0],
      annualHouseholdProfit: [0],
    });
  }

  ngOnInit(): void {
    this.initForm();
  }
}
