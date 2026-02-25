import { INTEREST_FILE_TEMPLATES, InterestHistoryDTO, InterestHistoryDraft } from '@/interfaces/interest-process.interface';
import { InterestProcessService } from '@/services/interest-process.service';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BpmActionConfig, BpmFormActionsService, BpmTabConfig, BpmTabsComponent, ComCfgProcessFileDto, ProcessFileDto } from '@epas/core';
import { CommonModule } from '@angular/common';
import { GeneralInfoComponent } from '@/components/interest-process/shared/general-info/general-info.component';
import { InterestHistoryStateService } from '@/services/interest-history-storage.service';
import { ActivatedRoute, Params } from '@angular/router';
import { InterestManagerService } from '@/components/interest-process/shared/services/interest-manager.service';
import { InterestBaseService } from '@/services/interest-base.service';

@Component({
  selector: 'app-interest-process-approval',
  imports: [
    CommonModule,
    GeneralInfoComponent,
    BpmTabsComponent,
  ],
  providers: [InterestManagerService, BpmFormActionsService, InterestBaseService],
  templateUrl: './interest-process-approval.component.html',
})
export class InterestEditApprovalComponent implements OnInit {
  readonly interestProcessService = inject(InterestProcessService);
  private readonly fb = inject(FormBuilder);
  private readonly historyState = inject(InterestHistoryStateService);
  readonly interestAdjustService = inject(InterestBaseService);
  private readonly route = inject(ActivatedRoute);
  readonly interestManagerService = inject(InterestManagerService);

  formBasicInfo!: FormGroup;
  interestDetail: any = null;
  selectedTab = 0;
  isLoading: boolean = false;
  taskId?: string;
  processInstanceCode?: string;
  historyGroups!: InterestHistoryDTO[];
  taskProcessFiles: ProcessFileDto[] = [];
  historySaveDraft!: InterestHistoryDraft;
  documentTemplates = INTEREST_FILE_TEMPLATES;
  redirectPath?: string;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  businessTabs: BpmTabConfig[] = [
    { id: 0, label: 'Thông tin lãi suất' },
  ];

  get isViewOnly(): boolean {
    return (
      !!this.interestDetail?.bpmData?.businessStatus &&
      this.interestDetail.bpmData.businessStatus !== 'ACTIVE'
    );
  }

  get pageTitle(): string {
    return this.isViewOnly
      ? 'Xem thông tin Điều chỉnh lãi suất'
      : 'Phê duyệt Điều chỉnh lãi suất';
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.interestAdjustService,
      getBusinessData: () => this.interestDetail?.businessData,
      getExistingProcessFiles: () => this.taskProcessFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      processDefinitionKey: 'LNM.101.01',
    };
  }

  initForm() {
    this.formBasicInfo = this.fb.group({
      interestRateCode: ['', Validators.required],
      interestRateName: ['', Validators.required],
      currencyCode: ['VND', Validators.required],
      isActive: [1],
      orgCode: ['%', Validators.required],
      applyType: [''],
      interestRateType: ['']
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.loadProcessFilesTemplate();
    this.loadDataFromQueryParams();
  }

  private loadProcessFilesTemplate(): void {
    this.interestAdjustService.getProcessFiles('LNM.101.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }

  private loadDataFromQueryParams(): void {
    this.route.queryParams.subscribe((params: Params) => {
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
      this.interestAdjustService.getApprovalDetail(this.taskId).subscribe({
        next: (response) => {
          if (response?.status === 200 && response.data) {
            this.interestDetail = response.data;
            this.processInstanceCode = this.interestDetail?.taskInfo?.processInstanceCode || '';
            if (this.interestDetail?.businessData) {
              this.formBasicInfo.patchValue(this.interestDetail.businessData);
              this.formBasicInfo.disable();
              this.historyGroups = this.interestDetail.businessData.history || [];
              this.historyState.setData(
                this.interestDetail.businessData.interestRateType || '',
                this.interestDetail.businessData.applyType || '',
                this.interestDetail.businessData.history || []
              );
            }
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading customer detail:', error);
          this.isLoading = false;
        },
      });
    }
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

}
