import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import {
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
import { InterestHistoryDTO, InterestHistoryDraft, INTEREST_FILE_TEMPLATES, InterestProfileDTO, InterestInfoDto } from '@/interfaces/interest-process.interface';
import { InterestProcessService } from '@/services/interest-process.service';
import { GeneralInfoComponent } from '../../shared/general-info/general-info.component';
import { InterestHistoryStateService } from '@/services/interest-history-storage.service';
import { Observable, timer, map } from 'rxjs';
import { InterestBaseService } from '@/services/interest-base.service';

@Component({
  selector: 'app-detail-interest-process',
  imports: [
    CommonModule,
    GeneralInfoComponent,
    BpmTabsComponent

  ],
  providers: [InterestBaseService, BpmFormActionsService],
  templateUrl: './detail-interest-process-register.component.html',
})
export class DetailInterestProcessRegisterComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  formBasicInfo!: FormGroup;
  selectedTab = 0;
  historyGroups!: InterestHistoryDTO[];
  historySaveDraft!: InterestHistoryDraft;
  isAdd: boolean = false;
  isApproval: boolean = false;
  isEdit: boolean = false;
  isView: boolean = false;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  listCode: string[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  documentTemplates = INTEREST_FILE_TEMPLATES;
  title: string = 'Đăng ký lãi suất';
  redirectPath?: string;
  @ViewChild("generalInfo")
  generalInfoComponent !: GeneralInfoComponent;

  public interestProcessService = inject(InterestProcessService);
  private readonly interestRateService = inject(InterestProcessService);
  private readonly historyState = inject(InterestHistoryStateService);
  private readonly ts = inject(ToastService);
  readonly interestRegisterService = inject(InterestBaseService);

  initForm() {
    const loginInfoStr = localStorage.getItem('login_info');
    const resourceCode =
      loginInfoStr ? JSON.parse(loginInfoStr)?.resource?.resourceCode : '';

    this.formBasicInfo = this.fb.group({
      interestRateCode: ['', Validators.required],
      interestRateName: ['', Validators.required],
      currencyCode: ['VND', Validators.required],
      isActive: [1],
      orgCode: [resourceCode, Validators.required],
      applyType: ['', Validators.required],
      interestRateType: ['', Validators.required]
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
      service: this.interestRegisterService,
      getBusinessData: () => {
        const { profile } = this.mapFormToDTOData();
        return profile;
      },
      getProcessFiles: () => this.taskProcessFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      formGroup: this.formBasicInfo,
      processDefinitionKey: 'LNM.100.01',
    };
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
    };
  }

  get visibleBusinessTabs(): BpmTabConfig[] {
    return [{ id: 0, label: 'Thông tin chung' }];
  }


  ngOnInit(): void {
    this.loadProcessFilesTemplate();
    this.loadListCode();
    this.initForm();
  }


  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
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

  loadListCode() {
    this.interestRateService.listCode().subscribe({
      next: (res) => {
        this.listCode = res.data;
      }, error: (err) => {
        this.ts.showError(err.error.message, "ERROR");
      }
    })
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

  private mapFormToDTOData(): Pick<InterestInfoDto, 'profile'> {
    const raw = this.formBasicInfo.getRawValue();
    if (this.generalInfoComponent) {
      this.generalInfoComponent.interestRateHistoryComponent.persistState();
    }
    const state = this.historyState.snapshot;
    const profile: InterestProfileDTO = {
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

}
