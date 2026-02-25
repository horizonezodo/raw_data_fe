import { CustomerInfoService } from '@/services/customer-info.service';
import { CustomerCommonDataService } from '@/services/customer-common-data.service';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CustomerInfoDto, TransactionHistory } from '@/interfaces/customer-info.interface';
import {
  ToastService,
  BpmTabsComponent,
  BpmTabConfig,
  BpmData,
  ComCfgProcessFileDto,
} from '@epas/core';
import {
  GeneralInfoComponent,
  CommonData,
} from '../../shared/ui/general-info/general-info.component';
import { CustRelnComponent } from '../../shared/ui/cust-reln/cust-reln.component';
import { CustomerManagerService } from '../../shared/services/customer-manager.service';
import {
  ServiceUsageComponent,
  ServiceUsageData,
} from '../../shared/ui/service-usage/service-usage.component';
import { TransactionHistoryComponent } from '../../shared/ui/transaction-history/transaction-history.component';
import { BpmClientService } from '@/services/bpm-client.service';

@Component({
  selector: 'app-customer-info-details',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatProgressSpinnerModule,
    BpmTabsComponent,
    GeneralInfoComponent,
    CustRelnComponent,
    ServiceUsageComponent,
    TransactionHistoryComponent,
  ],
  providers: [CustomerManagerService],
  templateUrl: './customer-info-details.component.html',
})
export class CustomerInfoDetailsComponent implements OnInit {
  private readonly custInfoService = inject(CustomerInfoService);
  private readonly commonDataService = inject(CustomerCommonDataService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ts = inject(ToastService);
  private readonly bpmClientService = inject(BpmClientService);
  private readonly customerManagerService = inject(CustomerManagerService);

  customerCode = '';
  customerData?: CustomerInfoDto;
  isLoading = true;
  mainFormGroup!: FormGroup;
  commonData: CommonData | null = null;
  processFilesTemplate: ComCfgProcessFileDto[] = [];

  get customerType(): string {
    return this.customerData?.profile?.basicInfo?.customerType || 'CM007.001';
  }

  get visibleBusinessTabs(): BpmTabConfig[] {
    if (this.customerData?.profile?.basicInfo?.customerType === 'CM007.001') {
      return [
        { id: 0, label: 'Thông tin chung' },
        { id: 1, label: 'Người có liên quan' },
        { id: 2, label: 'Dịch vụ sử dụng' },
        { id: 3, label: 'Lịch sử giao dịch' },
      ];
    } else {
      return [
        { id: 0, label: 'Thông tin chung' },
        { id: 2, label: 'Dịch vụ sử dụng' },
        { id: 3, label: 'Lịch sử giao dịch' },
      ];
    }
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.customerData?.files || [],
      taskAudits: [],
    };
  }

  ngOnInit(): void {
    this.initializeForm();
    this.loadCommonData();
    this.loadProcessFilesTemplate();

    // Lấy customerCode từ route params
    this.route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.customerCode = params['id'];
      if (this.customerCode) {
        this.loadCustomerDetails();
      }
    });
  }

  private initializeForm(): void {
    this.mainFormGroup = this.customerManagerService.createMainForm();
  }

  private loadCommonData(): void {
    this.commonDataService.getCommonData().subscribe({
      next: (data) => {
        this.commonData = data;
      },
    });
  }

  loadCustomerDetails(): void {
    this.isLoading = true;
    this.custInfoService
      .getDetail(this.customerCode)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.customerData = data;
          this.populateForm(data);
          this.isLoading = false;
        },
        error: (err) => {
          this.ts.showError('Lỗi tải thông tin khách hàng', err);
          this.isLoading = false;
        },
      });
  }

  private populateForm(data: CustomerInfoDto): void {
    if (!data.profile) return;

    this.customerManagerService.populateForm(
      this.mainFormGroup,
      data.profile,
      data.profile?.relations,
    );

    // Disable all form controls for view mode
    this.mainFormGroup.disable();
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

  goBack(): void {
    this.router.navigate(['/crm/customer/info']);
  }

  formatDate(date?: Date | string): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('vi-VN');
  }

  getYesNo(value?: number): string {
    return value === 1 ? 'Có' : 'Không';
  }

  // Mock data for service usage - replace with actual API call
  get serviceUsages(): ServiceUsageData[] {
    return [
      {
        serviceName: 'Internet Banking',
        serviceCode: 'IB001',
        startDate: '2024-01-15',
        status: 'active',
        description: 'Dịch vụ ngân hàng trực tuyến',
      },
      {
        serviceName: 'SMS Banking',
        serviceCode: 'SMS001',
        startDate: '2024-01-15',
        status: 'active',
        description: 'Dịch vụ thông báo qua SMS',
      },
    ];
  }

  get transactionHistory(): TransactionHistory[] {
    return this.customerData?.histories || [];
  }
}
