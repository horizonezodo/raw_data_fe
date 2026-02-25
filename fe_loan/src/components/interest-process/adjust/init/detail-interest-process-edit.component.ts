import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import {
  AuditDto,
  BpmActionConfig,
  BpmData,
  BpmFormActionsService,
  BpmTabConfig,
  BpmTabsComponent,
  ComCfgProcessFileDto,
  ProcessFileDto,
  ToastService
} from '@epas/core';
import { CommonModule } from '@angular/common';
import { InterestHistoryDTO, InterestHistoryDraft, INTEREST_FILE_TEMPLATES, InterestProfileDTO, TaskAuditDto, InterestInfoDto } from '@/interfaces/interest-process.interface';
import { InterestProcessService } from '@/services/interest-process.service';
import { GeneralInfoComponent } from '../../shared/general-info/general-info.component';
import { InterestHistoryStateService } from '@/services/interest-history-storage.service';
import { Observable, timer, map, combineLatest, startWith, takeUntil, Subject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { InterestManagerService } from '../../shared/services/interest-manager.service';
import { InterestBaseService } from '@/services/interest-base.service';

@Component({
  selector: 'app-detail-interest-process',
  imports: [
    CommonModule,
    GeneralInfoComponent,
    BpmTabsComponent,
  ],
  providers: [BpmFormActionsService, InterestManagerService, InterestBaseService],
  templateUrl: './detail-interest-process-edit.component.html',
})
export class DetailInterestProcessEditComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  formBasicInfo!: FormGroup;
  selectedTab = 0;
  historyGroups!: InterestHistoryDTO[];
  historySaveDraft!: InterestHistoryDraft;
  isAdd: boolean = false;
  isApproval: boolean = false;
  isEdit: boolean = false;
  isView: boolean = false;
  listCode: string[] = [];
  deletedFileIds: string[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  taskExistingProcessFiles: ProcessFileDto[] = [];
  documentTemplates = INTEREST_FILE_TEMPLATES;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  redirectPath?: string;
  id!: number;
  dataAuditBe: TaskAuditDto[] = [];
  private readonly destroy$ = new Subject<void>();

  public interestProcessService = inject(InterestProcessService);
  private readonly interestRateService = inject(InterestProcessService);
  private readonly historyState = inject(InterestHistoryStateService);
  private readonly ts = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  readonly interestAdjustService = inject(InterestBaseService);
  private readonly interestManagerService = inject(InterestManagerService);
  @ViewChild("generalInfo")
  generalInfoComponent !: GeneralInfoComponent;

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

    if (this.isAdd) {
      this.formBasicInfo
        .get('interestRateCode')
        ?.setAsyncValidators(this.validateCodeExist.bind(this));
    }

    this.formBasicInfo
      .get('interestRateCode')
      ?.updateValueAndValidity();
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      service: this.interestAdjustService,
      getBusinessData: () => {
        const { profile } = this.mapFormToDTOData();
        return profile;
      },
      getProcessFiles: () => this.taskProcessFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      audits: this.taskAudits,
      formGroup: this.formBasicInfo,
      processDefinitionKey: 'LNM.101.01',
    };
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
      taskAudits: this.taskAudits,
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

  get visibleBusinessTabs(): BpmTabConfig[] {
    return [{ id: 0, label: 'Thông tin chung' }];
  }
  private loadCustomerFromQueryParams(): void {
    this.route.queryParams.subscribe((params => {
      this.id = params['id'];
      this.loadData();
    }));
  }

  ngOnInit(): void {
    this.loadListCode();
    this.initForm();
    this.loadProcessFilesTemplate();
    this.loadCustomerFromQueryParams();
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
    this.interestProcessService.GetOne(this.id).subscribe({
      next: (response) => {
        if (response?.status === 200 && response.data) {
          if (response.data.profile) {
            const profile = response.data.profile;
            const historyDetails = profile.history || [];

            const formattedHistory = historyDetails.map((h: any) => ({
              ...h,
              effectiveDate: h.effectiveDate ? this.formatDate(h.effectiveDate) : null,
              decisionDate: h.decisionDate ? this.formatDate(h.decisionDate) : null,
            }));

            profile.history = formattedHistory;
            this.taskProcessFiles = response.data?.files || [];
            this.taskExistingProcessFiles = [...this.taskProcessFiles];
            this.oldInterestDto = this.interestManagerService.createDTOFromProfile(profile);
            this.oldInterestRateHistory = [...historyDetails];
            this.formBasicInfo.patchValue(profile);
            this.formBasicInfo.get('interestRateCode')?.disable();
            this.historyGroups = historyDetails;
            this.historyState.setData(
              profile.interestRateType || '',
              profile.applyType || '',
              profile.history || []
            );
          }

          this.formBasicInfo.updateValueAndValidity();

          this.initDtoListener();

        }
      },
      error: (err) => {
        this.ts.showError(err.error.message);
      }
    })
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

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }


  loadListCode() {
    this.interestRateService.listCode().subscribe({
      next: (res) => {
        this.listCode = res.data;
      }, error: (err) => {
        this.ts.showError(err.error.message, "ERROR");
      }
    })
  }

  private mapFormToDTOData(): Pick<InterestInfoDto, 'profile'> {
    const raw = this.formBasicInfo.getRawValue();
    if (this.generalInfoComponent) {
      this.generalInfoComponent.interestRateHistoryComponent.persistState();
    }
    const state = this.historyState.snapshot;
    const profile: InterestProfileDTO = {
      id: this.id,
      orgCode: raw.orgCode,
      currencyCode: raw.currencyCode,
      processInstanceCode: '',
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

  private mapFormToDTO(): InterestProfileDTO {
    const raw = this.formBasicInfo.getRawValue();

    return {
      id: this.id,
      orgCode: raw.orgCode,
      currencyCode: raw.currencyCode,
      processInstanceCode: '',
      interestRateCode: raw.interestRateCode,
      interestRateName: raw.interestRateName,
      interestRateType: raw.interestRateType,
      applyType: raw.applyType,
    };
  }

  validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      map(() => {
        const value = (control.value || '').trim();

        if (!value) return null;

        if (this.listCode?.includes(value)) {
          this.ts.showError(
            'Mã loại tài sản đã tồn tại trong danh sách hiện tại!'
          );
          return { isExist: true };
        }

        return null;
      })
    );
  }


}
