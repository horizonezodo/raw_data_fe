import { InterestProcessService } from '@/services/interest-process.service';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BpmTabsComponent, BpmData, ProcessFileDto, BpmTabConfig, BpmFormActionsService, AuditDto, ComCfgProcessFileDto, BpmActionConfig } from '@epas/core';
import { InterestHistoryDTO, InterestHistoryDraft, INTEREST_FILE_TEMPLATES, InterestProfileDTO, InterestInfoDto } from '@/interfaces/interest-process.interface';
import { GeneralInfoComponent } from '@/components/interest-process/shared/general-info/general-info.component';
import { InterestHistoryStateService } from '@/services/interest-history-storage.service';
import { ActivatedRoute } from '@angular/router';
import { InterestManagerService } from '@/components/interest-process/shared/services/interest-manager.service';
import { combineLatest, startWith, Subject, takeUntil } from 'rxjs';
import { InterestBaseService } from '@/services/interest-base.service';

@Component({
  selector: 'app-interest-process-edit',
  imports: [
    CommonModule,
    GeneralInfoComponent,
    BpmTabsComponent
  ],
  templateUrl: './interest-process-edit.component.html',
  providers: [BpmFormActionsService, InterestManagerService, InterestBaseService],
})
export class InterestUpdateEditComponent implements OnInit {
  readonly interestProcessService = inject(InterestProcessService);
  private readonly fb = inject(FormBuilder);
  private readonly historyState = inject(InterestHistoryStateService);
  readonly interestAdjustService = inject(InterestBaseService);
  private readonly route = inject(ActivatedRoute);
  private readonly interestManagerService = inject(InterestManagerService);
  private readonly destroy$ = new Subject<void>();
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
  @ViewChild("generalInfo")
  generalInfoComponent!: GeneralInfoComponent;

  taskProcessFiles: ProcessFileDto[] = [];
  deletedFileIds: string[] = [];
  redirectPath?: string;

  get isViewOnly(): boolean {
    return (
      !!this.interestDetail?.bpmData?.businessStatus &&
      this.interestDetail.bpmData.businessStatus !== 'ACTIVE'
    );
  }

  get pageTitle(): string {
    return this.isViewOnly
      ? 'Xem thông tin Điều chỉnh lãi suất'
      : 'Chỉnh sửa Điều chỉnh lãi suất';
  }

  get bpmData(): BpmData {
    return {
      ...this.interestDetail?.bpmData,
      taskAudits: this.taskAudits, // Override với taskAudits mới real-time
      taskProcessFiles: this.taskProcessFiles,
    };
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.interestAdjustService,
      getBusinessData: () => {
        const { profile } = this.mapFormToDTOData();
        return profile;
      },
      getProcessFiles: () => this.taskProcessFiles,
      getExistingProcessFiles: () => this.interestDetail?.bpmData?.taskProcessFiles || [],
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      audits: this.interestManagerService.generateTaskAudits(),
      originalBusinessData: this.interestDetail?.originalBusinessData,
      formGroup: this.formBasicInfo,
      processDefinitionKey: 'LNM.101.01',
    };
  }

  get taskAudits(): AuditDto[] {
    return this.interestManagerService.generateTaskAudits();
  }

  get fieldNameMap() {
    return this.interestManagerService.fieldNameMap;
  }
  get oldInterestDto() {
    return this.interestManagerService.oldInterestDto;
  }
  set oldInterestDto(value) {
    this.interestManagerService.oldInterestDto = value;
  }

  get newInterestDto() {
    return this.interestManagerService.newInterestDto;
  }
  set newInterestDto(value) {
    this.interestManagerService.newInterestDto = value;
  }

  get oldInterestRateHistory() {
    return this.interestManagerService.oldInterestRateHistory;
  }
  set oldInterestRateHistory(value) {
    this.interestManagerService.oldInterestRateHistory = value;
  }


  businessTabs: BpmTabConfig[] = [
    { id: 0, label: 'Thông tin lãi suất' },
  ];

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
    this.interestAdjustService.getProcessFiles('LNM.101.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }

  loadData() {
    if (!this.taskId) return;

    this.isLoading = true;

    this.interestAdjustService.getApprovalDetail(this.taskId).subscribe({
      next: (response) => {
        if (response?.status === 200 && response?.data) {
          const data = response.data;

          // Gán dữ liệu chính
          this.interestDetail = data;
          this.taskProcessFiles = data?.bpmData?.taskProcessFiles ?? [];
          this.processInstanceCode = data?.bpmData?.processInstanceCode ?? '';

          // Lấy profile
          const profile = data?.businessData ?? {};

          const historyDetails = profile.history || [];

          const formattedHistory = historyDetails.map((h: any) => ({
            ...h,
            effectiveDate: h.effectiveDate ? this.formatDate(h.effectiveDate) : null,
            decisionDate: h.decisionDate ? this.formatDate(h.decisionDate) : null,
          }));

          profile.history = formattedHistory;

          // Map DTO cũ
          this.oldInterestDto = this.interestManagerService.createDTOFromProfile(profile);

          // History
          this.oldInterestRateHistory = [...historyDetails];
          this.historyGroups = historyDetails;

          // Patch form
          this.formBasicInfo.patchValue(profile);
          this.formBasicInfo.get('interestRateCode')?.disable();

          // Set history state
          this.historyState.setData(
            profile?.interestRateType ?? '',
            profile?.applyType ?? '',
            historyDetails
          );
        }

        this.formBasicInfo.updateValueAndValidity();
        this.initDtoListener();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading customer detail:', error);
        this.isLoading = false;
      },
    });
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  }


  private initDtoListener() {
    combineLatest([
      this.formBasicInfo.valueChanges.pipe(
        startWith(this.formBasicInfo.getRawValue())
      ),
      this.historyState.data$
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([formValue, historyState]) => {

        if (!historyState.rateName || !historyState.applyName) {
          return;
        }

        const dto: InterestProfileDTO = this.mapFormToDTO();

        dto.history = this.cleanHistory(historyState.groups);

        this.newInterestDto = this.interestManagerService.createDTOFromProfile(dto);

      });
  }
  private cleanHistory(groups: any[]) {
    return groups.map(item => {
      const { expanded, ...rest } = item;

      if (rest.children) {
        rest.children = this.cleanHistory(rest.children);
      }

      return rest;
    });
  }

  private mapFormToDTO(): InterestProfileDTO {
    const raw = this.formBasicInfo.getRawValue();

    return {
      orgCode: raw.orgCode,
      currencyCode: raw.currencyCode,
      processInstanceCode: this.processInstanceCode,
      interestRateCode: raw.interestRateCode,
      interestRateName: raw.interestRateName,
      interestRateType: raw.interestRateType,
      applyType: raw.applyType,
    };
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

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

}
