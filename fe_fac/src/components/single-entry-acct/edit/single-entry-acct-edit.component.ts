import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import {
  BpmActionConfig,
  BpmFormActionsService,
  BpmTabConfig,
  BpmTabsComponent,
  BtnComponent, ComCfgProcessFileDto, ProcessFileDto,
} from '@epas/core';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SingleEntryAcctService } from '@/services/single-entry-acct.service';
import { ActivatedRoute } from '@angular/router';
import { AccountingInfoDTO } from '@/interfaces/account-entry-process.interface';
import {
  SingleEntryAcctManagerService
} from '@/components/single-entry-acct/shared/services/single-entry-acct-manager.service';
import {
  TransactionInfoComponent
} from '@/components/single-entry-acct/shared/ui/transaction-info/transaction-info.component';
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
  templateUrl: './single-entry-acct-edit.component.html',
  styleUrls: [],
  standalone: true,
  providers: [SingleEntryAcctManagerService, BpmFormActionsService, DatePipe],
})
export class SingleEntryAcctEditComponent implements OnInit {
  title = 'Giao dịch kế toán';
  subtitle = 'Bút toán lẻ';
  selectedTab = 0;
  formGroup!: FormGroup;
  readonly singleEntryAcctService = inject(SingleEntryAcctService);
  private readonly managerService = inject(SingleEntryAcctManagerService);
  private readonly route = inject(ActivatedRoute);
  taskId?: string;
  isLoading = false;
  accountingInfoData: AccountingInfoDTO[] = [];
  processInstanceCode?: string;
  singleEntryAcctResponse: any = null;
  businessTabs: BpmTabConfig[] = [{ id: 0, label: 'Thông tin chung' }];
  taskProcessFiles: ProcessFileDto[] = [];
  deletedFileIds: string[] = [];
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  redirectPath?: string;
  @Output() actionTriggered = new EventEmitter<string>();
  private readonly bpmClientService = inject(BpmClientService);

  constructor() {}

  ngOnInit(): void {
    this.initForm();
    this.loadDataFromQueryParams();
    this.loadProcessFilesTemplate();
  }

  private initForm() {
    this.formGroup = this.managerService.createMainForm();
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

  private loadDataFromQueryParams(): void {
    this.route.queryParams.subscribe((params: any) => {
      this.taskId = params['taskId'];
      this.processInstanceCode = params['processInstanceCode'];

      if (this.taskId) {
        this.loadData();
      }
    });
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  loadData() {
    if (this.taskId) {
      this.isLoading = true;
      this.singleEntryAcctService.getEditDetail(this.taskId).subscribe({
        next: (res) => {
          if (res?.status === 200 && res.data) {
            this.singleEntryAcctResponse = res.data;
            const response = this.singleEntryAcctResponse?.businessData;
            this.accountingInfoData = response.accountingInfo ?? [];
            this.processInstanceCode =
              this.singleEntryAcctResponse?.bpmData?.processInstanceCode || '';

            this.managerService.populateForm(this.formGroup, response);
            this.taskProcessFiles = this.singleEntryAcctResponse?.bpmData?.taskProcessFiles;
          }
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
    }
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.singleEntryAcctService,
      getBusinessData: () => {
        const { profile } = this.managerService.mapFormToDto(
          this.formGroup,
        );
        return profile;
      },
      getProcessFiles: () => this.taskProcessFiles,
      getExistingProcessFiles: () => this.singleEntryAcctResponse?.bpmData?.taskProcessFiles || [],
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      audits: this.managerService.generateTaskAudits(),
      originalBusinessData: this.singleEntryAcctResponse?.businessData,
      formGroup: this.formGroup,
    };
  }
}
