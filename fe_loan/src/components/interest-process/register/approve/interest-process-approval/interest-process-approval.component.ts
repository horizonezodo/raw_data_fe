import { INTEREST_FILE_TEMPLATES, InterestHistoryDTO, InterestHistoryDraft } from '@/interfaces/interest-process.interface';
import { InterestProcessService } from '@/services/interest-process.service';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BpmActionConfig, BpmFormActionsService, BpmTabConfig, BpmTabsComponent, ComCfgProcessFileDto, ProcessFileDto } from '@epas/core';
import { CommonModule } from '@angular/common';
import { GeneralInfoComponent } from '@/components/interest-process/shared/general-info/general-info.component';
import { InterestHistoryStateService } from '@/services/interest-history-storage.service';
import { ActivatedRoute } from '@angular/router';
import { InterestBaseService } from '@/services/interest-base.service';

@Component({
  selector: 'app-interest-process-approval',
  imports: [
    CommonModule,
    GeneralInfoComponent,
    BpmTabsComponent
  ],
  providers: [BpmFormActionsService, InterestBaseService],
  templateUrl: './interest-process-approval.component.html',
})
export class InterestProcessApprovalComponent implements OnInit {
  readonly interestProcessService = inject(InterestProcessService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly historyState = inject(InterestHistoryStateService);
  readonly interestRegisterService = inject(InterestBaseService);

  formBasicInfo!: FormGroup;
  selectedTab = 0;
  isLoading: boolean = false;
  taskId?: string;
  processInstanceCode?: string;
  historyGroups!: InterestHistoryDTO[];
  historySaveDraft!: InterestHistoryDraft;
  interestDetail: any = null;
  documentTemplates = INTEREST_FILE_TEMPLATES;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  redirectPath?: string;
  taskProcessFiles: ProcessFileDto[] = [];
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
      ? 'Xem thông tin Đăng ký lãi suất'
      : 'Phê duyệt khởi tạo lãi suất';
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.interestRegisterService,
      getBusinessData: () => this.interestDetail?.businessData,
      getExistingProcessFiles: () => this.taskProcessFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      processDefinitionKey: 'LNM.100.01',
    };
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
    this.interestRegisterService.getProcessFiles('LNM.100.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }

  loadData() {
    if (this.taskId) {
      this.isLoading = true;
      this.interestRegisterService.getApprovalDetail(this.taskId).subscribe({
        next: (response) => {
          if (response?.status === 200 && response.data) {
            this.interestDetail = response.data;
            this.processInstanceCode = this.interestDetail?.bpmData?.processInstanceCode || '';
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
