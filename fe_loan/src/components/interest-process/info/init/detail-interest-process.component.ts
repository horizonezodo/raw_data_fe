import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import {
  BpmData,
  BpmFormActionsService,
  BpmTabConfig,
  BpmTabsComponent,
  ComCfgProcessFileDto,
  ProcessFileDto,
  ToastService
} from '@epas/core';
import { CommonModule } from '@angular/common';
import { InterestHistoryDTO, InterestHistoryDraft, INTEREST_FILE_TEMPLATES } from '@/interfaces/interest-process.interface';
import { InterestProcessService } from '@/services/interest-process.service';
import { GeneralInfoComponent } from '../../shared/general-info/general-info.component';
import { InterestHistoryStateService } from '@/services/interest-history-storage.service';
import { Observable, timer, map } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { InterestBaseService } from '@/services/interest-base.service';

@Component({
  selector: 'app-detail-interest-process',
  imports: [
    CommonModule,
    GeneralInfoComponent,
    BpmTabsComponent

  ],
  providers: [BpmFormActionsService, InterestBaseService],
  templateUrl: './detail-interest-process.component.html',
})
export class DetailInterestProcessComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  formBasicInfo!: FormGroup;
  selectedTab = 0;
  historyGroups!: InterestHistoryDTO[];
  historySaveDraft!: InterestHistoryDraft;
  isAdd: boolean = false;
  isApproval: boolean = false;
  isEdit: boolean = false;
  isView: boolean = true;
  listCode: string[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  documentTemplates = INTEREST_FILE_TEMPLATES;
  processFilesTemplate: ComCfgProcessFileDto[] = [];

  title: string = 'Xem thông tin lãi suất';
  id: number = 0;

  public interestProcessService = inject(InterestProcessService);
  private readonly interestRateService = inject(InterestProcessService);
  private readonly historyState = inject(InterestHistoryStateService);
  private readonly ts = inject(ToastService);
  readonly interestRegisterService = inject(InterestBaseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  @ViewChild("generalInfo")
  generalInfoComponent!: GeneralInfoComponent;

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


  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
    };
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

  loadData() {
    this.interestProcessService.GetOne(this.id).subscribe({
      next: (response) => {
        if (response?.status === 200 && response.data) {
          if (response.data.profile) {
            const profile = response.data.profile;
            this.taskProcessFiles = response.data?.files || [];
            const historyDetails = profile.history || [];
            this.formBasicInfo.patchValue(profile);
            this.formBasicInfo.disable();
            this.historyGroups = historyDetails;
            this.historyState.setData(
              profile.interestRateType || '',
              profile.applyType || '',
              profile.history || []
            );

          }
        }
      },
      error: (err) => {
        this.ts.showError(err.error.message);
      }
    })
  }


  ngOnInit(): void {

    this.loadListCode();
    this.initForm();
    this.loadProcessFilesTemplate();
    this.loadCustomerFromQueryParams();

  }

  private loadProcessFilesTemplate(): void {
    this.interestRegisterService.getProcessFiles('LNM.101.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }


  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  onBack(): void {
    this.onClose();
  }

  loadListCode() {
    this.interestRateService.listCode().subscribe({
      next: (res) => {
        this.listCode = res.data;
      }, error: (err) => {
        this.ts.showError(err.error.message);
      }
    })
  }


  onClose(ok: boolean = false): void {
    this.historyState.clear();
    this.router.navigate(['/loan/interest-process/info']);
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

