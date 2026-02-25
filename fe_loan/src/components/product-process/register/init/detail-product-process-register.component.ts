import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild, inject } from '@angular/core';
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
import { Observable, map, timer } from 'rxjs';
import { GeneralInfoComponent } from '@/components/product-process/shared/general-info/general-info.component';
import { ProductProcessService } from '@/services/product-process.service';
import { ProductBaseService } from '@/services/product-base.service';
import { LnmTxnProductDtlDTO } from '@/interfaces/product-process.interface';

@Component({
  selector: 'app-detail-product-process-register',
  imports: [CommonModule, GeneralInfoComponent, BpmTabsComponent],
  providers: [ProductBaseService, BpmFormActionsService],
  templateUrl: './detail-product-process-register.component.html',
})
export class DetailProductProcessRegisterComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  readonly productProcessService = inject(ProductProcessService);
  readonly productBaseService = inject(ProductBaseService);
  private readonly ts = inject(ToastService);

  formBasicInfo!: FormGroup;
  selectedTab = 0;

  processFilesTemplate: ComCfgProcessFileDto[] = [];
  taskProcessFiles: ProcessFileDto[] = [];
  listCode: string[] = [];

  /** Kept in parent so tab switch does not lose data */
  currentDetails: LnmTxnProductDtlDTO[] = [];

  @ViewChild(GeneralInfoComponent) generalInfoComponent!: GeneralInfoComponent;

  get title(): string {
    return 'Khởi tạo Đăng ký sản phẩm';
  }

  get visibleBusinessTabs(): BpmTabConfig[] {
    return [{ id: 0, label: 'Thông tin sản phẩm' }];
  }

  get bpmData(): BpmData {
    return {
      taskProcessFiles: this.taskProcessFiles,
    };
  }

  onTaskFilesChange(files: ProcessFileDto[]) {
    this.taskProcessFiles = files?.length ? files : this.taskProcessFiles;
  }

  get bpmActionConfig(): BpmActionConfig {
    return {
      service: this.productBaseService,
      getBusinessData: () => {
        const raw = this.formBasicInfo.getRawValue();
        const productDetails = this.generalInfoComponent?.getDetails()?.length
          ? this.generalInfoComponent.getDetails()
          : this.currentDetails;

        return {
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
          productDetails,
        };
      },
      getProcessFiles: () => this.taskProcessFiles,
      redirectPath: '/bpm/transaction-inbox',
      formGroup: this.formBasicInfo,
      processDefinitionKey: 'LNM.102.01',
    };
  }

  ngOnInit(): void {
    this.loadProcessFilesTemplate();
    this.loadListCode();
    this.initForm();
  }

  initForm() {
    const loginInfoStr = localStorage.getItem('login_info');
    const resourceCode = loginInfoStr ? JSON.parse(loginInfoStr)?.resource?.resourceCode : '';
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
      effectiveDate: [this.today()],
      expiryDate: [''],
      description: [''],
    });

    this.formBasicInfo.get('lnmProductCode')?.setAsyncValidators(this.validateCodeExist.bind(this));
    this.formBasicInfo.get('lnmProductCode')?.updateValueAndValidity();
  }

  private today(): string {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split('T')[0];
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  onDetailsChange(details: LnmTxnProductDtlDTO[]): void {
    this.currentDetails = details;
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

  private loadListCode() {
    this.productProcessService.listCode().subscribe({
      next: (res) => {
        this.listCode = res.data || [];
      },
      error: (err) => {
        this.ts.showError(err.error?.message || 'Có lỗi xảy ra', 'ERROR');
      },
    });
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
