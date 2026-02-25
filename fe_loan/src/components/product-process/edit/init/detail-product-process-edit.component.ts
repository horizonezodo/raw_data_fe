import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import {
  BpmActionConfig,
  BpmData,
  BpmFormActionsService,
  BpmTabConfig,
  BpmTabsComponent,
  ComCfgProcessFileDto,
  ProcessFileDto,
  ToastService
} from '@epas/core';
import { CommonModule } from '@angular/common';
import { LnmTxnProductDtlDTO, TaskAuditDto } from '@/interfaces/product-process.interface';
import { AuditVariablesDto } from '@/interfaces/interest-process.interface';
import { ProductProcessService } from '@/services/product-process.service';
import { GeneralInfoComponent } from '../../shared/general-info/general-info.component';
import { Observable, timer, map, takeUntil, Subject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { ProductBaseService } from '@/services/product-base.service';
import { AuditService, FormAuditService } from '@/services/audit-service.service';
import { AuditEntry } from '@/interfaces/audit-data.interface';
import { PRODUCT_FIELD_NAMES, PRODUCT_DISPLAY_ONLY_FIELDS } from '../../shared/constants/product-field-names.constant';

@Component({
  selector: 'app-detail-product-process-edit',
  imports: [
    CommonModule,
    GeneralInfoComponent,
    BpmTabsComponent
  ],
  providers: [BpmFormActionsService, ProductBaseService, AuditService, FormAuditService],
  templateUrl: './detail-product-process-edit.component.html',
})
export class DetailProductProcessEditComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly auditService = inject(AuditService);
  public formAudit = inject(FormAuditService);
  private readonly destroy$ = new Subject<void>();

  formBasicInfo!: FormGroup;
  selectedTab = 0;
  isAdd: boolean = false;
  isApproval: boolean = false;
  isEdit: boolean = false;
  isView: boolean = false;
  listCode: string[] = [];
  deletedFileIds: string[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  taskExistingProcessFiles: ProcessFileDto[] = [];
  processFilesTemplate: ComCfgProcessFileDto[] = [];
  redirectPath?: string;
  id: number = 0;
  currentDetails: LnmTxnProductDtlDTO[] = [];
  dataAuditBe: TaskAuditDto[] = [];

  public productProcessService = inject(ProductProcessService);
  readonly productBaseService = inject(ProductBaseService);
  private readonly ts = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  @ViewChild("generalInfo")
  generalInfoComponent!: GeneralInfoComponent;

  initForm() {
    const loginInfoStr = localStorage.getItem('login_info');
    const resourceCode =
      loginInfoStr ? JSON.parse(loginInfoStr)?.resource?.resourceCode : '';
    this.formBasicInfo = this.fb.group({
      lnmProductCode: ['', Validators.required],
      lnmProductName: ['', Validators.required],
      currencyCode: ['VND', Validators.required],
      isActive: [1],
      orgCode: [resourceCode, Validators.required],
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

    if (this.isAdd) {
      this.formBasicInfo
        .get('lnmProductCode')
        ?.setAsyncValidators(this.validateCodeExist.bind(this));
    } else {
      this.formBasicInfo.get('lnmProductCode')?.disable();
    }

    this.formBasicInfo
      .get('lnmProductCode')
      ?.updateValueAndValidity();
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      service: this.productBaseService,
      getBusinessData: () => {
        return this.mapFormToDTO();
      },
      getProcessFiles: () => this.taskProcessFiles,
      redirectPath: this.redirectPath || '/bpm/transaction-inbox',
      audits: this.taskAudits,
      formGroup: this.formBasicInfo,
      processDefinitionKey: 'LNM.103.01',
    };
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
      taskAudits: this.taskAudits,
    };
  }

  get taskAudits(): AuditVariablesDto[] {
    return this.mapAudits(this.auditService.getAll());
  }

  get visibleBusinessTabs(): BpmTabConfig[] {
    return [{ id: 0, label: 'Thông tin sản phẩm' }];
  }

  private loadCustomerFromQueryParams(): void {
    this.route.queryParams.subscribe((params => {
      this.id = params['id'];
      const layout = params['layout'];

      // If layout is false or not provided, set edit mode
      if (layout === 'false' || !layout) {
        this.isEdit = true;
      } else {
        this.isView = true;
      }

      this.loadData();
    }));
  }

  ngOnInit(): void {
    this.loadListCode();
    this.initForm();
    this.loadProcessFilesTemplate();
    this.loadCustomerFromQueryParams();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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

  loadData() {
    this.productProcessService.GetOne(this.id).subscribe({
      next: (response) => {
        if (response?.status === 200 && response.data) {
          if (response.data.profile) {
            const profile = response.data.profile;
            this.taskProcessFiles = response.data?.files || [];
            this.taskExistingProcessFiles = [...this.taskProcessFiles];
            console.log('this.taskExistingProcessFiles', this.taskExistingProcessFiles);

            // Clear previous audits if any
            this.auditService.clear();

            // Set original values for audit tracking
            this.formAudit.setOriginal('FORM', profile);

            // Set up listeners BEFORE patching values
            if (!this.isView) {
              this.initFormChangeListener();
            }

            // Now patch the form values
            this.formBasicInfo.patchValue(profile);
            this.currentDetails = profile.productDetails || [];

            // Only disable if in view mode
            if (this.isView) {
              this.formBasicInfo.disable();
            }
          }
        }
      },
      error: (err) => {
        this.ts.showError(err.error.message);
      }
    })
  }

  private initFormChangeListener(): void {
    // Get all form field names
    const fieldNames = Object.keys(this.formBasicInfo.controls);

    for (const fieldName of fieldNames) {
      // Skip display-only fields that shouldn't trigger audits
      if (PRODUCT_DISPLAY_ONLY_FIELDS.includes(fieldName)) {
        continue;
      }

      const control = this.formBasicInfo.get(fieldName);

      if (control) {
        control.valueChanges
          .pipe(
            takeUntil(this.destroy$)
          )
          .subscribe((newValue) => {
            const label =
              (PRODUCT_FIELD_NAMES as any)[fieldName] || fieldName;

            // Audit the change
            this.formAudit.auditChange(
              fieldName,
              label,
              newValue,
              'normal'
            );
          });
      }
    }
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  loadListCode() {
    this.productProcessService.listCode().subscribe({
      next: (res) => {
        this.listCode = res.data;
      }, error: (err) => {
        this.ts.showError(err.error.message);
      }
    })
  }

  private mapFormToDTO() {
    const raw = this.formBasicInfo.getRawValue();

    return {
      id: this.id,
      orgCode: raw.orgCode,
      currencyCode: raw.currencyCode,
      lnmProductCode: raw.lnmProductCode,
      lnmProductName: raw.lnmProductName,
      lnmProductTypeCode: raw.lnmProductTypeCode,
      loanTermTypeCode: raw.loanTermTypeCode,
      loanTermFrom: raw.loanTermFrom,
      loanTermTo: raw.loanTermTo,
      interestRateCode: raw.interestRateCode,
      interestRateName: raw.interestRateName,
      accClassCode: raw.accClassCode,
      accClassName: raw.accClassName,
      accStructureCode: raw.accStructureCode,
      accStructureName: raw.accStructureName,
      effectiveDate: raw.effectiveDate,
      expiryDate: raw.expiryDate,
      description: raw.description,
      isActive: raw.isActive,
      applyAllOrg: raw.applyAllOrg,
      productDetails: this.currentDetails,
    };
  }

  validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      map(() => {
        const value = (control.value || '').trim();

        if (!value) return null;

        if (this.listCode?.includes(value)) {
          this.ts.showError(
            'Mã sản phẩm đã tồn tại trong danh sách hiện tại!'
          );
          return { isExist: true };
        }

        return null;
      })
    );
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
}

