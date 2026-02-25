import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BpmTabsComponent, BtnComponent, BpmFormActionsService, ProcessFileDto, BpmData, BpmTabConfig } from '@epas/core';
import { GeneralDataComponent } from '../../shared/ui/general-data/general-data.component';

@Component({
  selector: 'app-init',
  imports: [
    BpmTabsComponent,
    GeneralDataComponent,
    BtnComponent
  ],
  providers: [BpmFormActionsService],
  templateUrl: './init.component.html',
  styleUrl: './init.component.scss',
})
export class InitComponent implements OnInit {
  readonly fb = inject(FormBuilder);
  private readonly bpmActions = inject(BpmFormActionsService);

  title: string = 'Giao dịch cho vay';
  subtitle: string = 'Khởi tạo gia hạn nợ';
  selectedTab = 0;
  formBasicInfo!: FormGroup;
  formContract!: FormGroup;
  taskProcessFiles: ProcessFileDto[] = [];

  initFrom() {
    const loginInfoStr = localStorage.getItem('login_info');
    const loginInfo = loginInfoStr ? JSON.parse(loginInfoStr) : null;
    const username = loginInfo?.username || '';
    const resourceCode = loginInfo?.resource?.resourceName || '';
    const today = new Date().toISOString().split('T')[0];

    this.formBasicInfo = this.fb.group({
      constractNumber: [{ value: '', disabled: true }, Validators.required],
      transactionDate: [today, Validators.required],
      customerInfo: [{ value: '', disabled: true }, Validators.required],
      transactionUser: [{ value: '', disabled: true }, Validators.required],
      orgCode: [{ value: resourceCode, disabled: true }, Validators.required],
      status: [{ value: 'Nhập chờ duyệt', disabled: true }, Validators.required],
      applyUser: [{ value: username, disabled: true }, Validators.required],
      applyDate: [{ value: this.formatDate(today), disabled: true }, Validators.required],
    });

    this.formContract = this.fb.group({
      numberOfDaysOverdue: [''],
      reason: [''],
      extendedToDate: ['']
    })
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
