import { Component, inject, OnInit, ViewChild } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  BpmActionConfig,
  BpmData,
  BpmFormActionsService,
  BpmTabConfig,
  BpmTabsComponent,
  ComCfgProcessFileDto,
  ProcessFileDto,
  ToastService,
} from '@epas/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import ProductRegisterRequestDTO, {
  LnmTxnProductDtlDTO,
  ProductHistoryDraft,
  ProductHistoryDTO,
} from '@/interfaces/product-process.interface';
import { ProductProcessService } from '@/services/product-process.service';
import { GeneralInfoComponent } from '../../shared/general-info/general-info.component';
import { map, Observable, timer } from 'rxjs';
import { AuditVariablesDto } from '@/interfaces/interest-process.interface';
import { AuditEntry } from '@/interfaces/audit-data.interface';
import {
  AuditService,
  FormAuditService,
  TableAuditService,
} from '@/services/audit-service.service';
import { ProductAuditChangeComponent } from '../../shared/audit-change/audit-change.component';
import { ProductBaseService } from '@/services/product-base.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-detail-product-process',
  imports: [CommonModule, BpmTabsComponent, GeneralInfoComponent, ProductAuditChangeComponent],
  providers: [BpmFormActionsService, ProductBaseService],
  templateUrl: './detail-product-process.component.html',
})
export class DetailProductProcessComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  formBasicInfo!: FormGroup;
  selectedTab = 0;
  historyGroups!: ProductHistoryDTO[];
  historySaveDraft!: ProductHistoryDraft;
  isAdd: boolean = false;
  isApproval: boolean = false;
  isEdit: boolean = false;
  isView: boolean = false;
  listCode: string[] = [];
  redirectPath?: string;
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  taskFiles: ProcessFileDto[] = [];
  taskId?: string;
  processInstanceCode?: string;

  get visibleBusinessTabs(): BpmTabConfig[] {
    if (this.isEdit) {
      return [
        { id: 0, label: 'Thông tin sản phẩm' },
        { id: 1, label: 'Thông tin điều chỉnh' },
      ];
    }
    return [{ id: 0, label: 'Thông tin sản phẩm' }];
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskFiles,
      taskComments: undefined,
      taskTrackings: undefined,
      processInstanceCode: undefined,
    };
  }
  get bpmActionConfig(): BpmActionConfig {
    return {
      service: {
        ...this.productBaseService,
        startProcess: this.productBaseService.startProcess.bind(this.productBaseService),
        submitTask: (body: any, taskId?: string, files?: any[]) =>
          this.productBaseService.submitEditTask(body, taskId, files),
        saveDraft: this.productBaseService.saveDraft.bind(this.productBaseService),
      } as any,
      getBusinessData: () => {
        const { profile } = this.mapFormToDTO();
        return profile;
      },
      taskId: this.taskId,
      audits: this.isEdit ? this.mapAudits(this.auditService.getAll()) : [],
      processInstanceCode: this.processInstanceCode,
      getProcessFiles: () => this.taskFiles,
      redirectPath: this.redirectPath || (this.country ? '/bpm/transaction-inbox' : '/loan/product-process/info'),
      formGroup: this.formBasicInfo,
      processDefinitionKey: 'LNM.102.01',
    };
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

  deletedFileIds: string[] = [];
  title: string = 'Thêm mới thông tin sản phẩm';
  /** Kept in parent so tab switch (lib-bpm-tabs destroys tab content) does not lose data */
  currentDetails: LnmTxnProductDtlDTO[] = [];
  auditRefreshTrigger: number = 0;

  @ViewChild(GeneralInfoComponent) generalInfoComponent!: GeneralInfoComponent;

  private readonly dialogRef: MatDialogRef<DetailProductProcessComponent> | null = inject(
    MatDialogRef<DetailProductProcessComponent>,
    { optional: true }
  );
  private readonly md = inject(MatDialog);
  readonly productProcessService = inject(ProductProcessService);
  readonly productBaseService = inject(ProductBaseService);
  private readonly ts = inject(ToastService);
  private readonly auditService = inject(AuditService);
  public formAudit = inject(FormAuditService);
  public tableAudit = inject(TableAuditService);
  private readonly route = inject(ActivatedRoute);
  public router = inject(Router);

  public country: any = inject(MAT_DIALOG_DATA, { optional: true });

  initForm() {
    this.formBasicInfo = this.fb.group({
      lnmProductCode: ['', Validators.required],
      lnmProductName: ['', Validators.required],
      currencyCode: ['VND', Validators.required],
      isActive: [1],
      orgCode: ['', Validators.required],
      applyAllOrg: [false],
      loanTermTypeCode: ['', Validators.required],
      lnmProductTypeCode: ['', Validators.required],
      loanTermFrom: [0, Validators.required],
      loanTermTo: [0, Validators.required],
      interestRateCode: ['', Validators.required],
      // display-only fields (filled by selection dialogs)
      interestRateName: [''],
      accClassCode: ['', Validators.required],
      accClassName: [''],
      accStructureCode: ['', Validators.required],
      accStructureName: [''],
      effectiveDate: [''],
      expiryDate: [''],
      description: [''],
    });

    if (this.isAdd) {
      this.formBasicInfo
        .get('lnmProductCode')
        ?.setAsyncValidators(this.validateCodeExist.bind(this));
    }

    this.formBasicInfo.get('lnmProductCode')?.updateValueAndValidity();
  }

  ngOnInit(): void {
    // Handle both dialog-based and route-based initialization
    if (this.country) {
      // Dialog-based initialization
      const { action, data } = this.country;
      this.isView = action === 'VIEW';
      this.isEdit = action === 'EDIT';
      this.isAdd = action === 'ADD';
      this.loadListCode();
      this.initForm();
      this.loadProcessFilesTemplate();

      if (this.isEdit && data?.profile) {
        this.taskId = data.taskId || this.country.taskId;
        this.processInstanceCode = data.processInstanceCode;
        this.title = 'Chỉnh sửa thông tin sản phẩm';
        this.formBasicInfo.patchValue(data.profile);
        this.formBasicInfo.get('lnmProductCode')?.disable();
        this.currentDetails = data.profile.productDetails || [];
        this.taskFiles = data.files || [];
        this.formAudit.setOriginal('FORM', data.profile);
      }
      if (this.isView && data?.profile) {
        this.title = 'Xem thông tin sản phẩm';
        this.formBasicInfo.patchValue(data.profile);
        this.formBasicInfo.disable();
        this.currentDetails = data.profile.productDetails || [];
        this.taskFiles = data.files || [];
      }
    } else {
      // Route-based initialization
      this.isView = true; // Default to view mode when loaded from route
      this.loadListCode();
      this.initForm();
      this.loadProcessFilesTemplate();
      
      // Load product data from query params
      this.route.queryParams.subscribe((params) => {
        const id = params['id'];
        if (id) {
          this.loadProductData(id);
        }
      });
    }
  }

  private loadProductData(id: number): void {
    this.productProcessService.GetOne(id).subscribe({
      next: (response) => {
        if (response?.status === 200 && response.data?.profile) {
          const profile = response.data.profile;
          this.title = 'Xem thông tin sản phẩm';
          this.formBasicInfo.patchValue(profile);
          this.formBasicInfo.disable();
          this.currentDetails = profile.productDetails || [];
          this.taskFiles = response.data.files || [];
        }
      },
      error: (err) => {
        this.ts.showError(err.error?.message || 'Không thể tải dữ liệu sản phẩm');
      }
    });
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
    // Refresh audit data when switching to audit change tab (second business tab)
    if (tabId === 1 && this.isEdit) {
      this.auditRefreshTrigger = Date.now();
    }
  }

  onDetailsChange(details: LnmTxnProductDtlDTO[]): void {
    this.currentDetails = details;
  }

  mapAudits(entries: AuditEntry[]): AuditVariablesDto[] {
    return entries.map((e) => ({
      key: e.field,
      fieldName: e.label,
      oldValue: e.oldValue,
      newValue: e.newValue,
    }));
  }

  loadListCode() {
    this.productProcessService.listCode().subscribe({
      next: (res) => {
        this.listCode = res.data || [];
      },
      error: (err) => {
        this.ts.showError(err.error.message, 'ERROR');
      },
    });
  }

  private mapFormToDTO(): ProductRegisterRequestDTO {
    const raw = this.formBasicInfo.getRawValue();
    const productDetails = this.generalInfoComponent?.getDetails()?.length
      ? this.generalInfoComponent.getDetails()
      : this.currentDetails;

    return {
      profile: {
        orgCode: raw.applyAllOrg ? '%' : raw.orgCode,
        currencyCode: raw.currencyCode,
        processInstanceCode: '',
        lnmProductCode: raw.lnmProductCode,
        lnmProductName: raw.lnmProductName,
        lnmProductTypeCode: raw.lnmProductTypeCode,
        loanTermTypeCode: raw.loanTermTypeCode,
        interestRateCode: raw.interestRateCode,
        accClassCode: raw.accClassCode,
        accStructureCode: raw.accStructureCode,
        loanTermFrom: raw.loanTermFrom,
        loanTermTo: raw.loanTermTo,
        effectiveDate: raw.effectiveDate,
        expiryDate: raw.expiryDate,
        description: raw.description,
        // BE expects `productDetails`
        productDetails,
      },
    };
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      map(() => {
        const value = (control.value || '').trim();

        if (!value) return null;

        if (this.listCode?.includes(value)) {
          this.ts.showError('Mã sản phẩm đã tồn tại trong danh sách hiện tại!');
          return { isExist: true };
        }

        return null;
      }),
    );
  }
}
