import { ProductProcessService } from '@/services/product-process.service';
import { CommonModule, Location } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import {
  BpmTabsComponent,
  BpmTabConfig,
  BpmData,
  ProcessFileDto,
  BpmActionConfig,
  BpmFormActionsService,
  ComCfgProcessFileDto,
} from '@epas/core';
import {
  LnmTxnProductDtlDTO,
} from '@/interfaces/product-process.interface';
import { GeneralInfoComponent } from '@/components/product-process/shared/general-info/general-info.component';
import { mapTaskCommentsStatusToVi, mapTaskTrackingsStatusToVi } from '@/components/product-process/shared/task-activity-labels.util';
import { ProductBaseService } from '@/services/product-base.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-product-process-edit',
  imports: [CommonModule, BpmTabsComponent, GeneralInfoComponent],
  providers: [BpmFormActionsService, ProductBaseService],
  templateUrl: './product-process-edit.component.html',
})
export class ProductProcessEditComponent implements OnInit {
  private readonly STORAGE_KEY = 'PRODUCT_HISTORY_DRAFT';
  private readonly location = inject(Location);
  readonly productProcessService = inject(ProductProcessService);
  readonly productBaseService = inject(ProductBaseService);
  private readonly fb = inject(FormBuilder);
  private readonly md = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly dialogRef: MatDialogRef<ProductProcessEditComponent> | null = (() => {
    try {
      return inject(MatDialogRef<ProductProcessEditComponent>);
    } catch {
      return null;
    }
  })();
  private readonly dialogData: any = (() => {
    try {
      return inject(MAT_DIALOG_DATA);
    } catch {
      return null;
    }
  })();
  formBasicInfo!: FormGroup;
  selectedTab = 0;
  isLoading: boolean = false;
  taskId?: string;
  processInstanceCode?: string;
  productDetail!: any;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  existingTaskFiles: ProcessFileDto[] = [];
  deletedFileIds: string[] = [];
  /** Kept in parent so tab switch (lib-bpm-tabs destroys tab content) does not lose data */
  currentDetails: LnmTxnProductDtlDTO[] = [];

  readonly visibleBusinessTabs: BpmTabConfig[] = [
    { id: 0, label: 'Thông tin sản phẩm' },
  ];

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.productDetail.bpmData.taskProcessFiles,
      taskComments: mapTaskCommentsStatusToVi(this.productDetail?.bpmData?.taskComments),
      taskTrackings: mapTaskTrackingsStatusToVi(this.productDetail?.bpmData?.taskTrackings),
      processInstanceCode: this.processInstanceCode,
    };
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      service: this.productBaseService,
      getBusinessData: () => {
        const raw = this.formBasicInfo.getRawValue();
        const productDetails = this.generalInfoComponent?.getDetails()?.length
          ? this.generalInfoComponent.getDetails()
          : this.currentDetails;

        return {
          ...raw,
          orgCode: raw.applyAllOrg ? '%' : raw.orgCode,
          processInstanceCode: this.processInstanceCode,
          productDetails,
        };
      },
      getProcessFiles: () => this.taskProcessFiles,
      getExistingProcessFiles: () => this.existingTaskFiles,
      redirectPath: '/bpm/transaction-inbox',
      audits: [],
      originalBusinessData: this.productDetail?.businessData,
      formGroup: this.formBasicInfo,
      processDefinitionKey: 'LNM.102.01',
    };
  }

  @ViewChild(GeneralInfoComponent) generalInfoComponent!: GeneralInfoComponent;

  constructor() {
    if (this.dialogData) {
      this.taskId = this.dialogData.taskId;
    }
  }

  initForm() {
    this.formBasicInfo = this.fb.group({
      lnmProductCode: ['', Validators.required],
      lnmProductName: ['', Validators.required],
      currencyCode: ['', Validators.required],
      isActive: [1],
      orgCode: ['', Validators.required],
      applyAllOrg: [false],
      loanTermTypeCode: ['', Validators.required],
      lnmProductTypeCode: ['', Validators.required],
      loanTermFrom: [0, Validators.required],
      loanTermTo: [0, Validators.required],
      interestRateCode: ['', Validators.required],
      interestRateName: [''],
      accClassCode: ['', Validators.required],
      accClassName: [''],
      accStructureCode: ['', Validators.required],
      accStructureName: [''],
      effectiveDate: [''],
      expiryDate: [''],
      description: ['']
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.loadProcessFilesTemplate();
    this.loadData();
    this.loadDataFromQueryParams();
  }

  private loadProcessFilesTemplate(): void {
    this.productBaseService.getProcessFiles('LNM.102.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
  }

  loadData() {
    if (this.taskId) {
      this.isLoading = true;
      this.productBaseService.getApprovalDetail(this.taskId).subscribe({
        next: (response) => {
          if (response?.status === 200 && response.data) {
            this.productDetail = response.data;
            this.processInstanceCode = this.productDetail?.businessData?.processInstanceCode || '';
            if (this.productDetail?.businessData) {
              const profile = this.productDetail.businessData;
              this.formBasicInfo.patchValue({
                ...profile,
                applyAllOrg: profile.orgCode === '%',
              });
              this.formBasicInfo.get('lnmProductCode')?.disable();
              // Create a new array reference to ensure change detection
              this.currentDetails = profile.productDetails ? [...profile.productDetails] : [];
            }
            // Initialize taskFiles from productDetail.files (for update flows) or taskInfo.taskFiles (for register flows)
            // Merge both sources to ensure all files are displayed
            const filesFromDetail = this.productDetail.files || [];
            const filesFromTaskInfo = this.productDetail.taskInfo?.taskFiles || [];
            // Combine and deduplicate by file id if available
            const allFiles = [...filesFromDetail, ...filesFromTaskInfo];
            this.existingTaskFiles = allFiles.length > 0 ? allFiles : [];
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading product detail:', error);
          this.isLoading = false;
        },
      });
    }
  }

  private loadDataFromQueryParams(): void {
    this.route.queryParams.subscribe((params: any) => {
      this.taskId = params['taskId'];
      this.processInstanceCode = params['processInstanceCode'];

      if (this.taskId) {
        this.loadData();
      }
    });
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  onDetailsChange(details: LnmTxnProductDtlDTO[]): void {
    this.currentDetails = details;
  }

  onTaskFilesChange(files: ProcessFileDto[]) {
    this.taskProcessFiles = files || [];
  }

  onDeletedFileIdsChange(ids: string[]) {
    this.deletedFileIds = ids || [];
  }
}
