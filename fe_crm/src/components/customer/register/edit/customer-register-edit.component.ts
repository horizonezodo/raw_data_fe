import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  BtnComponent,
  ProcessFileDto,
  BpmTabsComponent,
  BpmTabConfig,
  BpmFormActionsService,
  ComCfgProcessFileDto,
  ToastService,
  BpmActionConfig,
} from '@epas/core';

import { CustomerCommonDataService } from '@/services/customer-common-data.service';
import { CustomerRelationResponseDto } from '@/interfaces/customer-register.interface';
import { GeneralInfoComponent } from '../../shared/ui/general-info/general-info.component';
import { CustRelnComponent } from '../../shared/ui/cust-reln/cust-reln.component';
import { CustomerManagerService } from '../../shared/services/customer-manager.service';
import { BpmClientService } from '@/services/bpm-client.service';
import { CustomerInfoService } from '@/services/customer-info.service';

@Component({
  selector: 'app-customer-register-edit',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BpmTabsComponent,
    BtnComponent,
    GeneralInfoComponent,
    CustRelnComponent,
  ],
  providers: [CustomerManagerService, BpmFormActionsService],
  templateUrl: './customer-register-edit.component.html',
})
export class CustomerRegisterEditComponent implements OnInit {
  // Services
  readonly bpmClientService = inject(BpmClientService);
  private readonly custInfoService = inject(CustomerInfoService);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  private readonly commonDataService = inject(CustomerCommonDataService);
  private readonly customerManagerService = inject(CustomerManagerService);

  selectedTab = 0;
  customerType = 'CM007.001';
  mainFormGroup!: FormGroup;
  taskProcessFiles: ProcessFileDto[] = [];
  customerRelations: CustomerRelationResponseDto[] = [];
  deletedFileIds: string[] = [];
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  commonData: any = null;
  taskId?: string;
  processInstanceCode?: string;
  customerDetail: any = null;
  redirectPath?: string;

  businessTabs: BpmTabConfig[] = [
    { id: 0, label: 'Thông tin chung' },
    { id: 1, label: 'Người có liên quan' },
  ];

  get isViewOnly(): boolean {
    return (
      !!this.customerDetail?.bpmData?.businessStatus &&
      this.customerDetail.bpmData.businessStatus !== 'ACTIVE'
    );
  }

  get pageTitle(): string {
    return this.isViewOnly
      ? 'Xem thông tin Đăng ký hồ sơ khách hàng'
      : 'Chỉnh sửa khởi tạo Đăng ký hồ sơ khách hàng';
  }

  // BPM Action Config - lib will handle all actions automatically
  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.bpmClientService,
      getBusinessData: () => {
        const { profile } = this.customerManagerService.mapFormToDto(
          this.mainFormGroup,
          this.customerRelations,
        );
        return profile;
      },
      getProcessFiles: () => this.taskProcessFiles,
      getExistingProcessFiles: () => this.customerDetail?.bpmData?.taskProcessFiles || [],
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      audits: this.customerManagerService.generateTaskAudits(),
      originalBusinessData: this.customerDetail?.businessData,
      formGroup: this.mainFormGroup,
    };
  }

  ngOnInit(): void {
    this.initForm();
    this.loadCommonData();
    this.loadDataFromQueryParams();
    this.loadProcessFilesTemplate();
  }

  private loadProcessFilesTemplate(): void {
    this.bpmClientService.getProcessFiles('CRM.200.01').subscribe({
      next: (response) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }

  private initForm(): void {
    this.mainFormGroup = this.customerManagerService.createMainForm(this.customerType);

    // Listen to customerType changes
    this.mainFormGroup.get('formBasicInfo.customerType')?.valueChanges.subscribe((value) => {
      this.customerType = value || 'CM007.001';
    });
  }

  private loadCommonData(): void {
    this.commonDataService.getCommonData().subscribe({
      next: (data) => {
        this.commonData = data;
      },
      error: (err) => {
        console.error('Error loading common data:', err);
      },
    });
  }

  private loadDataFromQueryParams(): void {
    this.route.queryParams.subscribe((params: any) => {
      this.taskId = params['taskId'];
      this.processInstanceCode = params['processInstanceCode'];
      this.redirectPath = params['redirect'];

      if (this.taskId) {
        this.loadData();
      }
    });
  }

  private loadData(): void {
    if (this.taskId) {
      this.bpmClientService.getEditDetail(this.taskId).subscribe({
        next: (response) => {
          if (response?.status === 200 && response.data) {
            this.customerDetail = response.data;
            this.processInstanceCode = this.customerDetail?.bpmData?.processInstanceCode || '';
            this.customerRelations = this.customerDetail?.businessData?.relations || [];
            this.taskProcessFiles = this.customerDetail?.bpmData?.taskProcessFiles || [];

            const profile = response.data.businessData;
            const relations = response.data.businessData?.relations || [];

            // Populate form with data
            this.customerManagerService.populateForm(this.mainFormGroup, profile, relations);

            if (this.isViewOnly) {
              this.mainFormGroup.disable();
            }
          }
        },
      });
    }
  }

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
  }

  // Keep onPrint as custom action
  onPrint(): void {
    if (this.mainFormGroup.invalid) {
      this.mainFormGroup.markAllAsTouched();
      this.toastService.showWarning('Vui lòng hoàn thiện thông tin trước khi in', 'Thông báo');
      return;
    }

    const { profile } = this.customerManagerService.mapFormToDto(
      this.mainFormGroup,
      this.customerRelations,
    );

    if (!profile) return;

    this.custInfoService.downloadCustomerTemplateFile(profile);
  }
}
