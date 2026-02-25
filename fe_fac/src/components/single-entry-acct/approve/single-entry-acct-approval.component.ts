import { AfterViewInit, Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import {
  BpmActionConfig,
  BpmFormActionsService, BpmTabConfig, BpmTabsComponent,
  BtnComponent, ComCfgProcessFileDto, ProcessFileDto,
} from '@epas/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SingleEntryAcctService } from '@/services/single-entry-acct.service';
import { ActivatedRoute } from '@angular/router';
import {
  TransactionInfoComponent
} from '@/components/single-entry-acct/shared/ui/transaction-info/transaction-info.component';
import {
  SingleEntryAcctManagerService
} from '@/components/single-entry-acct/shared/services/single-entry-acct-manager.service';
import { AccountingInfoDTO } from '@/interfaces/account-entry-process.interface';
import { DatePipe } from '@angular/common';
import { BpmClientService } from '@/services/bpm-client.service';

@Component({
  selector: 'single-entry-acct',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    BtnComponent,
    BpmTabsComponent,
    TransactionInfoComponent,
  ],
  templateUrl: './single-entry-acct-approval.component.html',
  styleUrls: [],
  standalone: true,
  providers: [SingleEntryAcctManagerService, BpmFormActionsService, DatePipe]
})
export class SingleEntryAcctApprovalComponent implements OnInit, AfterViewInit {
  readonly singleEntryAcctService = inject(SingleEntryAcctService);
  private readonly route = inject(ActivatedRoute);
  private readonly managerService = inject(SingleEntryAcctManagerService);
  title = 'Giao dịch kế toán';
  subtitle = 'Bút toán lẻ';
  businessTabs: BpmTabConfig[] = [{ id: 0, label: 'Thông tin chung' }];
  selectedTab = 0;
  formGroup!: FormGroup;
  taskId = '';
  processInstanceCode?: string;
  isLoading = false;
  singleEntryAcctResponse: any = null;
  accountingInfoData: AccountingInfoDTO[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  redirectPath?: string;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  @Output() actionTriggered = new EventEmitter<string>();
  private readonly bpmClientService = inject(BpmClientService);

  constructor() {}

  ngOnInit(): void {
    this.initForm();
    this.loadDataFromQueryParams();
    this.loadProcessFilesTemplate()
  }

  private loadProcessFilesTemplate(): void {
    this.bpmClientService.getProcessFiles('FAC.200.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      if (this.formGroup) {
        this.formGroup.disable();
      }
    });
  }

  private initForm() {
    this.formGroup = this.managerService.createMainForm();
  }

  private loadDataFromQueryParams(): void {
    this.route.queryParams.subscribe((params: any) => {
      this.taskId = params['taskId'];
      this.processInstanceCode = params['processInstanceCode'];

      if (this.taskId) {
        this.loadData();
      }
    });
  }

  loadData() {
    if (this.taskId) {
      this.isLoading = true;
      this.singleEntryAcctService.getApprovalDetail(this.taskId).subscribe({
        next: (res) => {
          if (res?.status === 200 && res.data) {
            this.singleEntryAcctResponse = res.data;
            const singleEntryAcctRes = this.singleEntryAcctResponse?.businessData;
            this.processInstanceCode = this.singleEntryAcctResponse?.bpmData?.processInstanceCode || '';
            this.accountingInfoData = singleEntryAcctRes.accountingInfo;
            this.managerService.populateForm(this.formGroup, singleEntryAcctRes);
            this.taskProcessFiles = this.singleEntryAcctResponse?.bpmData?.taskProcessFiles;
            setTimeout(() => {
              if (this.formGroup) {
                this.formGroup.disable();
              }
            }, 50);
          }
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
    }
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.singleEntryAcctService,
      getBusinessData: () => this.singleEntryAcctResponse?.businessData,
      getExistingProcessFiles: () => this.taskProcessFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
    };
  }
}
