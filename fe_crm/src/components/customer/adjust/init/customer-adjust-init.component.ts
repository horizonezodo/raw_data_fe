import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  BtnComponent,
  ProcessFileDto,
  AuditDto,
  BpmTabsComponent,
  BpmTabConfig,
  BpmData,
  buildTaskAdjustData,
  BpmFormActionsService,
  ComCfgProcessFileDto,
  ToastService,
  BpmActionConfig,
} from '@epas/core';
import { CustomerCommonDataService } from '@/services/customer-common-data.service';
import { GeneralInfoComponent } from '../../shared/ui/general-info/general-info.component';
import { CustRelnComponent } from '../../shared/ui/cust-reln/cust-reln.component';
import { CustomerRelationResponseDto } from '@/interfaces/customer-register.interface';
import { CustomerInfoService } from '@/services/customer-info.service';
import { CustomerManagerService } from '../../shared/services/customer-manager.service';
import { BpmClientService } from '@/services/bpm-client.service';

@Component({
  selector: 'app-customer-adjust-init',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BpmTabsComponent,
    BtnComponent,
    GeneralInfoComponent,
    CustRelnComponent,
  ],
  providers: [CustomerManagerService, BpmFormActionsService],
  templateUrl: './customer-adjust-init.component.html',
})
export class CustomerAdjustInitComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  readonly bpmClientService = inject(BpmClientService);
  private readonly custInfoService = inject(CustomerInfoService);
  private readonly commonDataService = inject(CustomerCommonDataService);
  private readonly customerManagerService = inject(CustomerManagerService);

  get adjustDataTable() {
    return buildTaskAdjustData(this.oldCustomerDto, this.newCustomerDto, this.fieldNameMap);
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

  // State
  selectedTab = 0;
  customerType = 'CM007.001';
  mainFormGroup!: FormGroup;
  taskProcessFiles: ProcessFileDto[] = [];
  customerRelations: CustomerRelationResponseDto[] = [];
  commonData: any = null;
  customerCode = '';
  deletedFileIds: string[] = [];
  oldFiles: ProcessFileDto[] = [];
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  redirectPath?: string;

  // Computed property để tính taskAudits real-time
  get taskAudits(): AuditDto[] {
    return this.customerManagerService.generateTaskAudits();
  }

  // BPM Action Config - lib will handle all actions automatically
  get bpmActionConfig(): BpmActionConfig {
    return {
      service: this.bpmClientService,
      getBusinessData: () => {
        const { profile } = this.customerManagerService.mapFormToDto(
          this.mainFormGroup,
          this.customerRelations,
        );
        return profile;
      },
      getProcessFiles: () => this.taskProcessFiles,
      getExistingProcessFiles: () => this.oldFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      audits: this.taskAudits,
      formGroup: this.mainFormGroup,
      processDefinitionKey: 'CRM.201.01',
    };
  }

  get visibleBusinessTabs(): BpmTabConfig[] {
    if (this.customerType === 'CM007.001') {
      return [
        { id: 0, label: 'Thông tin chung' },
        { id: 1, label: 'Người có liên quan' },
      ];
    } else {
      // CM007.002 - không có tab "Người có liên quan"
      return [{ id: 0, label: 'Thông tin chung' }];
    }
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
      taskAudits: this.taskAudits,
    };
  }

  ngOnInit(): void {
    this.initForm();
    this.loadCommonData();
    this.loadCustomerFromQueryParams();
    this.loadProcessFilesTemplate();
  }

  private loadProcessFilesTemplate(): void {
    this.bpmClientService.getProcessFiles('CRM.201.01').subscribe({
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
      next: (data: any) => {
        this.commonData = data;
      },
    });
  }

  private loadCustomerFromQueryParams(): void {
    this.route.queryParams.subscribe((params: any) => {
      const customerCode = params['customerCode'];
      this.redirectPath = params['redirect'];
      if (!customerCode) return;

      this.customerCode = customerCode;
      this.loadCustomerDetail(customerCode);
    });
  }

  private loadCustomerDetail(customerCode: string): void {
    this.custInfoService.getDetail(customerCode).subscribe({
      next: (data: any) => {
        const profile = data?.profile;
        const relations = data?.profile?.relations;
        this.taskProcessFiles = data?.files || [];

        this.oldFiles = this.taskProcessFiles.length > 0 ? [...this.taskProcessFiles] : [];
        this.oldCustomerRelations = relations ? [...relations] : [];
        this.customerRelations = relations ? [...relations] : [];

        // Populate form with customer data
        this.customerManagerService.populateForm(this.mainFormGroup, profile, relations);

        this.disableFixedFields();

        this.oldCustomerDto = this.customerManagerService.createDtoFromProfile(profile);

        setTimeout(() => {
          this.newCustomerDto = this.customerManagerService.createDtoFromProfile(profile); // Initialize
          this.customerManagerService.subscribeToFormChanges(
            this.mainFormGroup,
            this.customerRelations,
          );
        }, 100);
      },
    });
  }

  private disableFixedFields(): void {
    const basicInfo = this.mainFormGroup?.get('formBasicInfo') as any;
    if (!basicInfo) return;

    basicInfo.get('customerCode')?.disable({ emitEvent: false });
    basicInfo.get('customerType')?.disable({ emitEvent: false });
    basicInfo.get('orgCode')?.disable({ emitEvent: false });
  }

  onFormReady(form: FormGroup): void {
    this.mainFormGroup = form;
  }

  onCustomerTypeChange(type: string): void {
    this.customerType = type;
    if (this.selectedTab === 1 && this.customerType === 'CM007.002') {
      this.selectedTab = 0;
    }
  }

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
  }

  onCustomerRelationsChange(relations: any[]): void {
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

    this.custInfoService.downloadCustomerTemplateFile(profile);
  }
}
