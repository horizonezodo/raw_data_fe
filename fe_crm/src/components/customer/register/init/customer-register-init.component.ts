import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  BtnComponent,
  ProcessFileDto,
  BpmTabsComponent,
  BpmTabConfig,
  BpmData,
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
  selector: 'app-customer-register-init',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BpmTabsComponent,
    BtnComponent,
    GeneralInfoComponent,
    CustRelnComponent,
  ],
  providers: [CustomerManagerService, BpmFormActionsService],
  templateUrl: './customer-register-init.component.html',
})
export class CustomerRegisterInitComponent implements OnInit {
  // Services
  private readonly custInfoService = inject(CustomerInfoService);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  readonly bpmClientService = inject(BpmClientService);
  private readonly commonDataService = inject(CustomerCommonDataService);
  private readonly customerManagerService = inject(CustomerManagerService);

  selectedTab = 0;
  customerType = 'CM007.001';
  mainFormGroup!: FormGroup;
  taskProcessFiles: ProcessFileDto[] = [];
  customerRelations: CustomerRelationResponseDto[] = [];
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  commonData: any = null;
  redirectPath?: string;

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
    };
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
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      formGroup: this.mainFormGroup,
      processDefinitionKey: 'CRM.200.01',
    };
  }

  ngOnInit(): void {
    this.initForm();
    this.loadCommonData();
    this.loadProcessFilesTemplate();
    this.loadDataFromQueryParams();
  }

  private loadDataFromQueryParams(): void {
    this.route.queryParams.subscribe((params: any) => {
      this.redirectPath = params['redirect'];
    });
  }

  private loadProcessFilesTemplate(): void {
    this.bpmClientService.getProcessFiles('CRM.200.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }

  private initForm(): void {
    this.mainFormGroup = this.customerManagerService.createMainForm(this.customerType);

    // Get default orgCode from localStorage login_info
    try {
      const loginInfoStr = localStorage.getItem('login_info');
      if (loginInfoStr) {
        const loginInfo = JSON.parse(loginInfoStr);
        const resourceCode = loginInfo?.resource?.resourceCode;
        if (resourceCode) {
          this.mainFormGroup.get('formBasicInfo.orgCode')?.setValue(resourceCode);
        }
      }
    } catch (e) {
      console.error('Error parsing login_info from localStorage', e);
    }

    // Listen to customerType changes
    this.mainFormGroup.get('formBasicInfo.customerType')?.valueChanges.subscribe((value) => {
      this.customerType = value || 'CM007.001';
      if (this.selectedTab === 1 && this.customerType === 'CM007.002') {
        this.selectedTab = 0;
      }
    });
  }

  private loadCommonData(): void {
    this.commonDataService.getCommonData().subscribe({
      next: (data: any) => {
        this.commonData = data;
      },
    });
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
