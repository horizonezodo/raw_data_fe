import { ProductProcessService } from '@/services/product-process.service';
import { CommonModule } from '@angular/common';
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
  TaskAuditDto,
} from '@/interfaces/product-process.interface';
import { AuditVariablesDto } from '@/interfaces/interest-process.interface';
import { GeneralInfoComponent } from '@/components/product-process/shared/general-info/general-info.component';
import { AuditService, FormAuditService, TableAuditService } from '@/services/audit-service.service';
import { ProductAuditChangeComponent } from '@/components/product-process/shared/audit-change/audit-change.component';
import { mapTaskCommentsStatusToVi, mapTaskTrackingsStatusToVi } from '@/components/product-process/shared/task-activity-labels.util';
import { AuditEntry } from '@/interfaces/audit-data.interface';
import { ProductBaseService } from '@/services/product-base.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-product-process-edit',
  imports: [
    CommonModule,
    BpmTabsComponent,
    GeneralInfoComponent,
    ProductAuditChangeComponent,
  ],
  providers: [BpmFormActionsService, ProductBaseService],
  templateUrl: './product-process-edit.component.html',
})
export class ProductUpdateEditComponent implements OnInit {
  private readonly STORAGE_KEY = 'PRODUCT_HISTORY_DRAFT';
  readonly productProcessService = inject(ProductProcessService);
  readonly productBaseService = inject(ProductBaseService);
  private readonly fb = inject(FormBuilder);
  private readonly md = inject(MatDialog);
  private readonly route = inject(ActivatedRoute);
  private readonly dialogRef: MatDialogRef<ProductUpdateEditComponent> | null = (() => {
    try {
      return inject(MatDialogRef<ProductUpdateEditComponent>);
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
  private readonly auditService = inject(AuditService);
  public tableAudit = inject(TableAuditService);
  public formAudit = inject(FormAuditService);

  @ViewChild(GeneralInfoComponent) generalInfoComponent!: GeneralInfoComponent;

  formBasicInfo!: FormGroup;
  selectedTab = 0;
  isLoading: boolean = false;
  auditMode: boolean = true;
  taskId?: string;
  processInstanceCode?: string;
  dataAuditBe: TaskAuditDto[] = [];
  productDetail!: any;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  existingTaskFiles: ProcessFileDto[] = [];
  deletedFileIds: string[] = [];
  initialDetails: LnmTxnProductDtlDTO[] = [];

  readonly visibleBusinessTabs: BpmTabConfig[] = [
    { id: 0, label: 'Thông tin sản phẩm' },
    { id: 1, label: 'Thông tin điều chỉnh' },
  ];

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.productDetail?.bpmData?.taskProcessFiles,
      taskAudits: this.dataAuditBe,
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
        const productDetails = this.generalInfoComponent?.getDetails() || [];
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
      audits: this.mapAudits(this.auditService.getAll()),
      originalBusinessData: this.productDetail?.businessData,
      formGroup: this.formBasicInfo,
      processDefinitionKey: 'LNM.103.01',
    };
  }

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
    this.productBaseService.getProcessFiles('LNM.103.01').subscribe({
      next: (response: any) => {
        if (response.data) {
          this.processFilesTemplate = response.data;
        }
      },
    });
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

  loadData() {
    if (this.taskId) {
      this.isLoading = true;
      this.productBaseService.getApprovalDetail(this.taskId).subscribe({
        next: (response) => {
          if (response?.status === 200 && response.data) {
            this.productDetail = response.data;
            this.processInstanceCode = this.productDetail?.taskInfo?.processInstanceCode || '';
            if (this.productDetail?.businessData) {
              const profile = this.productDetail.businessData;
              this.formBasicInfo.patchValue({
                ...profile,
                applyAllOrg: profile.orgCode === '%',
              });
              this.formAudit.setOriginal(
                'FORM',
                profile
              );
              this.formBasicInfo.get('lnmProductCode')?.disable();
              this.initialDetails = profile.productDetails || [];
            }
            const filesFromDetail = this.productDetail.files || [];
            const filesFromTaskInfo = this.productDetail.bpmData?.taskProcessFiles || [];
            const allFiles = [...filesFromDetail, ...filesFromTaskInfo];
            this.existingTaskFiles = allFiles;
            this.taskProcessFiles = allFiles;
            this.dataAuditBe = this.productDetail?.bpmData?.taskAudits ?? [];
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

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  mapAudits(entries: AuditEntry[]): AuditVariablesDto[] {
    return entries.map(e => ({
      fieldCode: e.field,
      key: e.field,
      fieldName: e.label,
      oldValue: e.oldValue,
      newValue: e.newValue,
    }));
  }

  onTaskFilesChange(files: ProcessFileDto[]) {
    this.taskProcessFiles = files || [];
  }

  onDeletedFileIdsChange(ids: string[]) {
    this.deletedFileIds = ids || [];
  }
}
