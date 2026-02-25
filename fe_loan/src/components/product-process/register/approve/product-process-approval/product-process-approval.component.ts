import { ProductProcessService } from '@/services/product-process.service';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  BpmTabsComponent,
  BpmTabConfig,
  BpmData,
  BpmActionConfig,
  BpmFormActionsService,
  ProcessFileDto,
  ComCfgProcessFileDto,
} from '@epas/core';
import { CommonModule } from '@angular/common';
import { GeneralInfoComponent } from '@/components/product-process/shared/general-info/general-info.component';
import {
  mapTaskCommentsStatusToVi,
  mapTaskTrackingsStatusToVi,
} from '@/components/product-process/shared/task-activity-labels.util';
import { ProductBaseService } from '@/services/product-base.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-product-process-approval',
  imports: [CommonModule, BpmTabsComponent, GeneralInfoComponent],
  providers: [BpmFormActionsService],
  templateUrl: './product-process-approval.component.html',
})
export class ProductProcessApprovalComponent implements OnInit {
  readonly productProcessService = inject(ProductProcessService);
  readonly productBaseService = inject(ProductBaseService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly dialogRef: MatDialogRef<ProductProcessApprovalComponent> | null = (() => {
    try {
      return inject(MatDialogRef<ProductProcessApprovalComponent>);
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
  isLoading = false;
  taskId?: string;
  processInstanceCode?: string;
  productDetail!: any;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  taskFiles: ProcessFileDto[] = [];
  deletedFileIds: string[] = [];
  initialDetails: any[] = [];

  readonly pageTitle = 'Phê duyệt thông tin sản phẩm';

  readonly businessTabs: BpmTabConfig[] = [{ id: 0, label: 'Thông tin sản phẩm' }];

  /** BPM data for lib-bpm-tabs */
  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.productDetail?.bpmData?.taskProcessFiles,
      taskComments: mapTaskCommentsStatusToVi(this.productDetail?.bpmData?.taskComments),
      taskTrackings: mapTaskTrackingsStatusToVi(this.productDetail?.bpmData?.taskTrackings),
      processInstanceCode: this.processInstanceCode,
    };
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      service: {
        submitApproveTask: (payload: any, taskId: string, files: any[]) =>
          this.productBaseService.submitApproveTask(payload, taskId, files),

      } as any,
      getBusinessData: () => this.productDetail?.businessData,
      getExistingProcessFiles: () => this.taskFiles,
      taskId: this.taskId,
      processInstanceCode: this.processInstanceCode,
      processDefinitionKey: 'LNM.102.01',
    };
  }

  readonly fieldNameMap: Record<string, string> = {};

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
      description: [''],
    });
  }

  ngOnInit(): void {
    this.initForm();
    this.loadData();
    this.loadProcessFilesTemplate();
    this.loadDataFromQueryParams();
  }

  private loadProcessFilesTemplate(): void {
    this.productProcessService.getProcessFiles('LNM.102.01').subscribe({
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
            this.processInstanceCode = this.productDetail?.taskInfo?.processInstanceCode || '';
            if (this.productDetail?.businessData) {
              const profile = this.productDetail.businessData;
              this.formBasicInfo.patchValue({
                ...profile,
                applyAllOrg: profile.orgCode === '%',
              });
              this.formBasicInfo.disable();
              this.initialDetails = profile.productDetails ? [...profile.productDetails] : [];
            }
            const filesFromDetail = this.productDetail.files || [];
            const filesFromTaskInfo = this.productDetail.taskInfo?.taskFiles || [];
            this.taskFiles =
              filesFromDetail.length || filesFromTaskInfo.length
                ? [...filesFromDetail, ...filesFromTaskInfo]
                : [];
          }
          this.isLoading = false;
        },
        error: () => {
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

  onTaskFilesChange(files: ProcessFileDto[]) {
    this.taskFiles = files || [];
  }

  onDeletedFileIdsChange(ids: string[]) {
    this.deletedFileIds = ids || [];
  }

  handleTabChange(_tabId: number) {
    //
  }
}
