import { Component, inject, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import {
  BpmTabsComponent,
  BpmTabConfig,
  BpmFormActionsService,
  ProcessFileDto,
  ComCfgProcessFileDto,
  BpmActionConfig,
} from '@epas/core';

import { CustomerCommonDataService } from '@/services/customer-common-data.service';
import { GeneralInfoComponent } from '../../shared/ui/general-info/general-info.component';
import { CustRelnComponent } from '../../shared/ui/cust-reln/cust-reln.component';
import { CustomerRelationResponseDto } from '@/interfaces/customer-register.interface';
import { CustomerManagerService } from '../../shared/services/customer-manager.service';
import { BpmClientService } from '@/services/bpm-client.service';

@Component({
  selector: 'app-customer-adjust-approve',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    BpmTabsComponent,
    GeneralInfoComponent,
    CustRelnComponent,
  ],
  providers: [CustomerManagerService, BpmFormActionsService],
  templateUrl: './customer-adjust-approve.component.html',
})
export class CustomerAdjustApproveComponent implements OnInit, AfterViewInit {
  // Services
  readonly bpmClientService = inject(BpmClientService);
  readonly customerManagerService = inject(CustomerManagerService);
  private readonly route = inject(ActivatedRoute);
  private readonly commonDataService = inject(CustomerCommonDataService);

  selectedTab = 0;
  customerType = 'CM007.001';
  mainFormGroup!: FormGroup;
  customerRelations: CustomerRelationResponseDto[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  commonData: any = null;
  taskId?: string;
  processInstanceCode?: string;
  customerDetail: any = null;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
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
      ? 'Xem thông tin Điều chỉnh khách hàng'
      : 'Phê duyệt Điều chỉnh khách hàng';
  }

  // BPM Action Config - lib will handle all actions automatically
  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.bpmClientService,
      getBusinessData: () => this.customerDetail?.businessData,
      getExistingProcessFiles: () => this.taskProcessFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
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

  ngAfterViewInit(): void {
    setTimeout(() => {
      if (this.mainFormGroup) {
        this.mainFormGroup.disable();
      }
    });
  }

  private initForm(): void {
    this.mainFormGroup = this.customerManagerService.createMainForm(this.customerType);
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
      this.bpmClientService.getApprovalDetail(this.taskId).subscribe({
        next: (response) => {
          if (response?.status === 200 && response.data) {
            this.customerDetail = response.data;
            this.processInstanceCode = this.customerDetail?.bpmData?.processInstanceCode || '';
            this.customerRelations = this.customerDetail?.businessData?.relations || [];
            this.taskProcessFiles = this.customerDetail?.bpmData?.taskProcessFiles || [];

            const profile = this.customerDetail?.businessData;
            if (profile) {
              // Populate form with data
              this.customerManagerService.populateForm(
                this.mainFormGroup,
                profile,
                this.customerRelations,
              );

              // Extract customerType
              this.customerType = profile?.basicInfo?.customerType || 'CM007.001';
            }

            setTimeout(() => {
              if (this.mainFormGroup) {
                this.mainFormGroup.disable();
              }
            }, 50);
          }
        },
        error: (error) => {
          console.error('Error loading customer detail:', error);
        },
      });
    }
  }

  handleTabChange(tabId: number): void {
    this.selectedTab = tabId;
  }
}
