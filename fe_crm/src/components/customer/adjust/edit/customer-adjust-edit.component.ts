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
  BpmData,
  AuditDto,
  ComCfgProcessFileDto,
  ToastService,
  BpmActionConfig,
} from '@epas/core';

import { CustomerCommonDataService } from '@/services/customer-common-data.service';
import { GeneralInfoComponent } from '../../shared/ui/general-info/general-info.component';
import { CustRelnComponent } from '../../shared/ui/cust-reln/cust-reln.component';
import { CustomerRelationResponseDto } from '@/interfaces/customer-register.interface';
import { CustomerManagerService } from '../../shared/services/customer-manager.service';
import { CustomerInfoService } from '@/services/customer-info.service';
import { BpmClientService } from '@/services/bpm-client.service';

@Component({
  selector: 'app-customer-adjust-edit',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BpmTabsComponent,
    BtnComponent,
    GeneralInfoComponent,
    CustRelnComponent,
  ],
  providers: [CustomerManagerService, BpmFormActionsService],
  templateUrl: './customer-adjust-edit.component.html',
})
export class CustomerAdjustEditComponent implements OnInit {
  // Services
  readonly customerBaseService = inject(BpmClientService);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  readonly bpmClientService = inject(BpmClientService);
  private readonly custInfoService = inject(CustomerInfoService);
  private readonly commonDataService = inject(CustomerCommonDataService);
  private readonly customerManagerService = inject(CustomerManagerService);

  selectedTab = 0;
  customerType = 'CM007.001';
  mainFormGroup!: FormGroup;
  taskProcessFiles: ProcessFileDto[] = [];
  customerRelations: CustomerRelationResponseDto[] = [];
  deletedFileIds: string[] = [];
  commonData: any = null;
  taskId?: string;
  processInstanceCode?: string;
  customerDetail: any = null;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  redirectPath?: string;

  oldFiles: ProcessFileDto[] = [];
  newCustomerRelations: any[] = [];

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
      ? 'Xem thông tin Điều chỉnh khách hàng'
      : 'Chỉnh sửa Điều chỉnh khách hàng';
  }

  // BPM Action Config - lib will handle all actions automatically
  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.customerBaseService,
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
      originalBusinessData: this.customerDetail?.originalBusinessData,
      formGroup: this.mainFormGroup,
    };
  }

  get fieldNameMap() {
    return this.customerManagerService.fieldNameMap;
  }
  get oldCustomerDto() {
    return this.customerManagerService.oldCustomerDto;
  }
  set oldCustomerDto(value) {
    this.customerManagerService.oldCustomerDto = value;
  }

  get newCustomerDto() {
    return this.customerManagerService.newCustomerDto;
  }
  set newCustomerDto(value) {
    this.customerManagerService.newCustomerDto = value;
  }

  get oldCustomerRelations() {
    return this.customerManagerService.oldCustomerRelations;
  }
  set oldCustomerRelations(value) {
    this.customerManagerService.oldCustomerRelations = value;
  }

  // Computed property để tính taskAudits real-time
  get taskAudits(): AuditDto[] {
    return this.customerManagerService.generateTaskAudits();
  }

  // Merge bpmData từ customerDetail với taskAudits mới
  get bpmData(): BpmData {
    return {
      ...this.customerDetail?.bpmData,
      taskAudits: this.taskAudits, // Override với taskAudits mới real-time
      taskProcessFiles: this.taskProcessFiles,
    };
  }

  ngOnInit(): void {
    this.initForm();
    this.loadCommonData();
    this.loadDataFromQueryParams();
    this.loadProcessFilesTemplate();
  }

  private loadProcessFilesTemplate(): void {
    this.bpmClientService.getProcessFiles('CRM.201.01').subscribe({
      next: (res) => {
        if (res.data) {
          this.processFilesTemplate = res.data;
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
      next: (data: any) => {
        this.commonData = data;
      },
      error: (err: any) => {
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
      this.customerBaseService.getEditDetail(this.taskId).subscribe({
        next: (response) => {
          if (response?.status === 200 && response.data) {
            this.customerDetail = response.data;
            this.processInstanceCode = this.customerDetail?.bpmData?.processInstanceCode || '';
            this.taskProcessFiles = this.customerDetail?.bpmData?.taskProcessFiles || [];

            const profile = response.data.businessData;
            const relations = response.data.businessData?.relations || [];
            const originalProfile = (response.data as any).originalBusinessData;

            this.customerRelations = relations;

            // Save old data for comparison
            this.oldFiles = this.taskProcessFiles.length > 0 ? [...this.taskProcessFiles] : [];
            this.oldCustomerRelations = relations ? [...relations] : [];
            this.newCustomerRelations = relations ? [...relations] : [];

            // Populate form with data
            this.customerManagerService.populateForm(this.mainFormGroup, profile, relations);

            if (this.isViewOnly) {
              this.mainFormGroup.disable();
            }

            if (originalProfile) {
              this.oldCustomerDto =
                this.customerManagerService.createDtoFromProfile(originalProfile);
            } else if (profile?.basicInfo?.customerCode) {
              // Nếu không có originalBusinessData, thử fetch từ customerCode
              this.custInfoService.getDetail(profile.basicInfo.customerCode).subscribe({
                next: (data: any) => {
                  this.oldCustomerDto = this.customerManagerService.createDtoFromProfile(
                    data?.profile,
                  );
                },
              });
            } else {
              this.oldCustomerDto = this.customerManagerService.createDtoFromProfile(profile);
            }

            setTimeout(() => {
              this.newCustomerDto = this.customerManagerService.createDtoFromProfile(profile); // Initialize
              this.customerManagerService.subscribeToFormChanges(
                this.mainFormGroup,
                this.customerRelations,
              );
            }, 100);
          }
        },
        error: (error) => {
          console.error('Error loading customer detail:', error);
        },
      });
    }
  }

  onFormReady(form: FormGroup): void {
    this.mainFormGroup = form;
  }

  onCustomerTypeChange(type: string): void {
    this.customerType = type;
  }

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
  }

  onCustomerRelationsChange(relations: any[]): void {
    this.newCustomerRelations = relations ? [...relations] : [];
    this.customerRelations = relations ? [...relations] : [];
    const { profile } = this.customerManagerService.mapFormToDto(
      this.mainFormGroup,
      this.customerRelations,
    );
    this.newCustomerDto = profile || {};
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

    this.custInfoService.getCustomerTemplate(profile).subscribe({
      next: (blob: Blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Don_Dang_Ky_KH_${profile.basicInfo?.customerName || 'Export'}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading template:', err);
        this.toastService.showError('Lỗi khi tải mẫu đơn', 'Lỗi');
      },
    });
  }
}
