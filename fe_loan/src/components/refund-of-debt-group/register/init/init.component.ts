import { Component, inject, OnInit } from '@angular/core';
import { BpmData, BpmFormActionsService, BpmTabConfig, BpmTabsComponent, ProcessFileDto } from '@epas/core';
import { GeneralInfoComponent } from '../../shared/general-info/general-info.component';
import { REFUND_OF_DEBT_GROUP_FILE_TEMPLATES } from '../../shared/constants/refund-of-deb-group-file.constant';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-init',
  imports: [
    BpmTabsComponent,
    GeneralInfoComponent,
  ],
  providers: [BpmFormActionsService],
  templateUrl: './init.component.html',
  styleUrl: './init.component.scss',
})
export class InitComponent implements OnInit {

  // ========================= Injections =========================
  readonly fb = inject(FormBuilder);
  private readonly bpmActions = inject(BpmFormActionsService);

  title: string = 'Giao dịch cho vay';
  subtitle: string = 'Khởi tạo chuyển hoàn nhóm nợ';
  selectedTab = 0;
  formBasicInfo!: FormGroup;
  formContractInfo!: FormGroup;
  taskProcessFiles: ProcessFileDto[] = [];
  documentTemplates = REFUND_OF_DEBT_GROUP_FILE_TEMPLATES;

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
    };
  }

  get visibleBusinessTabs(): BpmTabConfig[] {
    return [{ id: 0, label: 'Thông tin giao dịch' }];
  }


  initForm() {
    this.formContractInfo = this.fb.group({
      debtType: [null, Validators.required],
      reason: [null, Validators.required],
      currentBalance: [{ value: 0, disabled: true }],
      overduePrincipal: [{ value: 0, disabled: true }],
      normalPrincipal: [{ value: 0, disabled: true }],
      currentDebtGroup: [null],
      newDebtGroup: [null],
      interestInBalance: [0],
      interestOffBalance: [0],
      note: [''],
      provisionRequired: [0],
      provisionAllocated: [0],
      provisionReversed: [0],
      totalTransactionAmount: [0],
      description: [''],
      confirmAdjustment: [false, Validators.requiredTrue],
    });

    const loginInfoStr = localStorage.getItem('login_info');
    const loginInfo = loginInfoStr ? JSON.parse(loginInfoStr) : null;
    const username = loginInfo?.username || '';
    const resourceCode = loginInfo?.resource?.resourceName || '';
    const today = new Date().toISOString().split('T')[0];
    this.formBasicInfo = this.fb.group({
      creditConstractNumber: [null, Validators.required],
      contractInfo: [{ value: '', disabled: false }, Validators.required],
      transactionUser: ['', Validators.required],
      transactionDate: [today, Validators.required],
      orgCode: [{ value: resourceCode, disabled: true }, Validators.required],
      status: [{ value: 'Nhập chờ duyệt', disabled: true }, Validators.required],
      applyUser: [{ value: username, disabled: true }, Validators.required],
      applyDate: [{ value: this.formatDate(today), disabled: true }, Validators.required],
      typeArises: [''],
    });
  }

  formatDate(dateStr: string | Date): string {
    const date = new Date(dateStr);
    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  ngOnInit(): void {
    this.initForm();
  }
}
