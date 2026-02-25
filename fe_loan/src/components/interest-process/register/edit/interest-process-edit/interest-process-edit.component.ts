import { InterestProcessService } from '@/services/interest-process.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BpmTabsComponent, BpmTabConfig, ProcessFileDto, BpmFormActionsService, BpmActionConfig, ComCfgProcessFileDto } from '@epas/core';
import { InterestHistoryDTO, InterestHistoryDraft, INTEREST_FILE_TEMPLATES, InterestProfileDTO, InterestInfoDto } from '@/interfaces/interest-process.interface';
import { GeneralInfoComponent } from '@/components/interest-process/shared/general-info/general-info.component';
import { InterestHistoryStateService } from '@/services/interest-history-storage.service';
import { ActivatedRoute } from '@angular/router';
import { InterestManagerService } from '@/components/interest-process/shared/services/interest-manager.service';
import { InterestBaseService } from '@/services/interest-base.service';

@Component({
  selector: 'app-interest-process-edit',
  imports: [
    CommonModule,
    GeneralInfoComponent,
    BpmTabsComponent
  ],
  providers: [InterestManagerService, BpmFormActionsService, InterestBaseService],
  templateUrl: './interest-process-edit.component.html',
})
export class InterestProcessEditComponent implements OnInit {
  readonly interestProcessService = inject(InterestProcessService);
  private readonly fb = inject(FormBuilder);
  private readonly historyState = inject(InterestHistoryStateService);
  readonly interestRegisterService = inject(InterestBaseService);
  private readonly route = inject(ActivatedRoute);
  private readonly interestManagerService = inject(InterestManagerService);

  formBasicInfo!: FormGroup;
  selectedTab = 0;
  isLoading: boolean = false;
  taskId?: string;
  processInstanceCode?: string;
  historyGroups!: InterestHistoryDTO[];
  taskProcessFiles: ProcessFileDto[] = [];
  historySaveDraft!: InterestHistoryDraft;
  interestDetail: any = null;
  documentTemplates = INTEREST_FILE_TEMPLATES;
  redirectPath?: string;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  @ViewChild("generalInfo")
  generalInfoComponent!: GeneralInfoComponent;

  businessTabs: BpmTabConfig[] = [
    { id: 0, label: 'Thông tin lãi suất' },
  ];
  deletedFileIds: string[] = [];

  get isViewOnly(): boolean {
    return (
      !!this.interestDetail?.bpmData?.businessStatus &&
      this.interestDetail.bpmData.businessStatus !== 'ACTIVE'
    );
  }

  get pageTitle(): string {
    return this.isViewOnly
      ? 'Xem thông tin đăng ký lãi suất'
      : 'Chỉnh sửa đăng ký lãi suất';
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.interestRegisterService,
      getBusinessData: () => {
        const { profile } = this.mapFormToDTOData();
        return profile;
      },
      getProcessFiles: () => this.taskProcessFiles,
      getExistingProcessFiles: () => this.interestDetail?.bpmData?.taskProcessFiles || [],
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      audits: this.interestManagerService.generateTaskAudits(),
      originalBusinessData: this.interestDetail?.businessData,
      formGroup: this.formBasicInfo,
      processDefinitionKey: 'LNM.100.01',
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

  private loadDataFromQueryParams(): void {
    this.route.queryParams.subscribe((params: any) => {
      this.taskId = params['taskId'];
      this.processInstanceCode = params['processInstanceCode'];

      if (this.taskId) {
        this.loadData();
      }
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
      this.interestProcessService.getApprovalDetail(this.taskId).subscribe({
        next: (response) => {
          if (response?.status === 200 && response.data) {
            this.interestDetail = response.data;
            this.processInstanceCode = this.interestDetail?.bpmData?.processInstanceCode || '';
            if (this.interestDetail?.businessData) {
              this.formBasicInfo.patchValue(this.interestDetail.businessData);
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

  private mapFormToDTOData(): Pick<InterestInfoDto, 'profile'> {
    const raw = this.formBasicInfo.getRawValue();
    if (this.generalInfoComponent) {
      this.generalInfoComponent.interestRateHistoryComponent.persistState();
    }
    const state = this.historyState.snapshot;
    const profile: InterestProfileDTO = {
      orgCode: raw.orgCode,
      currencyCode: raw.currencyCode,
      processInstanceCode: this.processInstanceCode,
      interestRateCode: raw.interestRateCode,
      interestRateName: raw.interestRateName,
      interestRateType: raw.interestRateType,
      applyType: raw.applyType,
    }
    profile.history = state.groups;
    return {
      profile: profile,
    };
  }


}
