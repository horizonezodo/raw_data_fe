import { CtgInfCurrencyTypeService } from '@/services/ctg-inf-currency-type.service';
import { CtgInfCurrencyTypeModel } from '@/interfaces/ctg-inf-currency-type.model';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormFieldComponent, ToastService } from '@epas/core';
import { Common } from '@/interfaces/common.interface';
import { Observable, map, catchError, of } from 'rxjs';
import { CommonService } from '@/services/common.service';
import { OrganizationService } from '@/services/organization.service';
import { FormAuditService } from '@/services/audit-service.service';

@Component({
  selector: 'app-common-data',
  imports: [
    FormFieldComponent,
    ReactiveFormsModule
  ],
  templateUrl: './common-data.component.html',
})
export class CommonDataComponent implements OnInit {
  @Input() formBasicInfo!: FormGroup;
  @Input() isAuditMode: boolean = false;
  listOrg: ComInfOrganizationModel[] = [];
  listCurrency: CtgInfCurrencyTypeModel[] = [];
  listApplyType: Common[] = [];
  listRateType: Common[] = [];

  private readonly commonService = inject(CommonService);
  private readonly organizationService = inject(OrganizationService);
  private readonly currencyTypeService = inject(CtgInfCurrencyTypeService);
  private readonly ts = inject(ToastService)
  private readonly cdr = inject(ChangeDetectorRef);
  public formStateService = inject(FormAuditService);
  ngOnInit(): void {
    this.loadOrganizations();
    this.getCurrencyTypes();
    this.loadCommonByParentCode('CM057').subscribe((res) => {
      this.listRateType = res;
    });
    this.loadCommonByParentCode('CM091').subscribe((res) => {
      this.listApplyType = res;
    });
  }

  onBlur(controlName: string, label: string): void {
    if (!this.isAuditMode) return;
    const control = this.formBasicInfo.get(controlName);
    if (!control?.dirty) return;

    this.formStateService.auditChange(
      controlName,
      label,
      control.value,
      'Chỉnh sửa thông tin'
    );
  }

  getControl(controlName: string): FormControl {
    return this.formBasicInfo.get(controlName) as FormControl;
  }

  loadCommonByParentCode(commTypeCode: string): Observable<any[]> {
    return this.commonService.getAllByTypeCode(commTypeCode).pipe(
      map((res) => res || []),
      catchError((err) => {
        console.error('Error fetching data:', err);
        return of([]);
      }),
    );
  }

  loadOrganizations(): void {
    this.organizationService.getAll().subscribe((res) => {
      this.listOrg = res.data || [];
    });
  }

  getCurrencyTypes() {
    this.currencyTypeService
      .getAll()
      .subscribe({
        next: (res: any) => {
          this.listCurrency = res.data;
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.cdr.detectChanges();
        },
      });
  }
}
