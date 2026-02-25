import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BpmTabsComponent, BpmFormActionsService, BpmData, BpmTabConfig, ProcessFileDto, BtnComponent } from '@epas/core';
import { DISBURSEMENT_FILE_TEMPLATES } from '../../share/constants/disbursement-file-template';
import { GeneralInfoComponent } from '../../share/ui/general-info/general-info.component';

@Component({
  selector: 'app-complete-disbursement',
  imports: [
    BpmTabsComponent,
    GeneralInfoComponent,
    BtnComponent
  ],
  providers: [BpmFormActionsService],
  templateUrl: './complete-disbursement.component.html',
  styleUrl: './complete-disbursement.component.scss',
})
export class CompleteDisbursementComponent implements OnInit {
  // ========================= Injections =========================
  readonly fb = inject(FormBuilder);
  private readonly bpmActions = inject(BpmFormActionsService);


  title: string = 'Giao dịch cho vay';
  subtitle: string = 'Hoàn tất giải ngân';
  selectedTab = 0;
  formBasicInfo!: FormGroup;
  taskProcessFiles: ProcessFileDto[] = [];
  documentTemplates = DISBURSEMENT_FILE_TEMPLATES;


  initFrom() {
    const loginInfoStr = localStorage.getItem('login_info');
    const loginInfo = loginInfoStr ? JSON.parse(loginInfoStr) : null;
    const username = loginInfo?.username || '';
    const resourceCode = loginInfo?.resource?.resourceName || '';
    const today = new Date().toISOString().split('T')[0];

    this.formBasicInfo = this.fb.group({
      accountingForm: ['CK', Validators.required],
      transactionAmount: ['', Validators.required],
      debitAccount: ['', Validators.required],
      creditAccount: ['', Validators.required],
      interpretation: ['', Validators.required],
      transactionUser: ['', Validators.required],
      transactionDate: [today, Validators.required],
      orgCode: [{ value: resourceCode, disabled: true }, Validators.required],
      status: [{ value: 'Nhập chờ duyệt', disabled: true }, Validators.required],
      applyUser: [{ value: username, disabled: true }, Validators.required],
      applyDate: [{ value: this.formatDate(today), disabled: true }, Validators.required],
      transactionDisbursement: [''],
      initialAmount: [''],
      disbursementAmount: [''],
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
    this.initFrom();
    this.formBasicInfo?.get('initialAmount')?.disable();
    this.formBasicInfo?.get('disbursementAmount')?.disable();
  }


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
  onPrint() {
    console.log('print data');

  }

}
