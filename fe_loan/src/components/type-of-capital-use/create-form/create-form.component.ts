import { Common } from './../../../interfaces/common.interface';
import { CommonService } from './../../../services/common.service';
import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { CapitalUse, CapitalUseRate } from '@/interfaces/lnm-cfg-capital.interface';
import { CapitalUseService } from '@/services/capital-use.service';
import { OrganizationService } from '@/services/organization.service';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl, ReactiveFormsModule, AbstractControl } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Action, ActionTbIpConfig, BtnComponent, ColumnsTbInput, DataDialog, FormFieldComponent, InputTableConfigComponent, TbFeComponent, TbIpConfig, ToastService } from '@epas/core';
import { map, catchError, of, Observable, ReplaySubject, forkJoin } from 'rxjs';

@Component({
  selector: 'app-create-form',
  imports: [
    FormFieldComponent,
    BtnComponent,
    ReactiveFormsModule,
    MatCheckboxModule,
    InputTableConfigComponent
  ],
  templateUrl: './create-form.component.html',
  styleUrl: './create-form.component.scss',
})
export class CreateFormComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(CapitalUseService);
  public dialogRef = inject(MatDialogRef<CreateFormComponent>);
  private readonly ts = inject(ToastService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly organizationService = inject(OrganizationService);
  public country = inject(MAT_DIALOG_DATA) as DataDialog<any>;
  private readonly CommonService = inject(CommonService);
  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  @ViewChild('table') childTable!: TbFeComponent;


  formData!: FormGroup;
  title = 'Thêm mới thông tin loại sử dụng vốn';
  disable = false;
  isEdit = false;
  selectedTab = 0;
  toolData!: CapitalUse;
  listAiToolTypeCode: CapitalUse[] = [];
  listOrg: ComInfOrganizationModel[] = [];
  allCode: string[] = [];
  capitalUseCode!: string;

  dataTable: CapitalUseRate[] = [];
  listUseLevel: Common[] = [];
  listCapitalCode: Common[] = [];

  keywordSearch = '';
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  isLoading = false;
  pageSizes = [5, 10, 25, 100];
  isDefaultOrgCode: boolean = false;

  config: TbIpConfig = {
    paginator: false,
    search: true,
    stt: true,
    showHeader: true,
    showTotalRecord: false,
  };

  columns: ColumnsTbInput[] = [
    {
      key: 'effectiveDate',
      label: 'Ngày hiệu lực',
      width: '200px',
      type: 'date',
      validate: {
        required: true,
        message: { required: 'Loại tỉ lệ là bắt buộc' },
      },
    },
    {
      key: 'rateValueType',
      label: 'Loại tỉ lệ',
      width: '200px',
      type: 'select',
      options: [],
      validate: {
        required: true,
        message: { required: 'Loại tỉ lệ là bắt buộc' },
      },
    },
    {
      key: 'useLevel',
      label: 'Cấp sử dụng',
      width: '200px',
      type: 'select',
      options: [],
      validate: {
        required: true,
        message: { required: 'Cấp sử dụng là bắt buộc' },
      },
    },
    {
      key: 'rateValue',
      label: 'Giá trị tỉ lệ phân bổ',
      width: '200px',
      type: 'number',
      validate: {
        required: true,
        message: {
          required: 'Giá trị tỉ lệ phân bổ không được để trống',
          custom: 'Giá trị tỉ lệ phân bổ phải nằm trong khoảng từ 0 đến 100',
        },
        validators: [
          (control: AbstractControl) => {
            const value = control.value;

            if (value === null || value === undefined || value === '') {
              return null;
            }

            if (value < 0 || value > 100) {
              return { custom: true };
            }

            return null;
          },
        ],
      },
    },
    {
      key: 'payoutRatio',
      label: 'Giá trị tỉ lệ chi trả',
      width: '200px',
      type: 'number',
      validate: {
        required: true,
        message: {
          required: 'Giá trị tỉ lệ chi trả không được để trống',
          custom: 'Giá trị tỉ lệ chi trả phải nằm trong khoảng từ 0 đến 100',
        },
        validators: [
          (control: AbstractControl) => {
            const value = control.value;

            if (value === null || value === undefined || value === '') {
              return null;
            }

            if (value < 0 || value > 100) {
              return { custom: true };
            }

            return null;
          },
        ],
      },
    },
  ];

  actions: ActionTbIpConfig[] = [
    { type: 'add', icon: 'add_circle', label: 'Thêm dòng', colorIcon: 'green' },
    { type: 'delete', icon: 'delete', label: 'Xóa dòng', colorIcon: 'red' },
  ];

  ngOnInit(): void {
    this.initForm();
    console.log('call 2 time');


    forkJoin({
      cm158: this.loadCommon('CM158'),
      cm159: this.loadCommon('CM159'),
      orgs: this.loadOrg(),
      allCodes: this.loadAllCode()
    }).subscribe(({ cm158, cm159, orgs, allCodes }) => {

      // ===== load select options =====
      this.listCapitalCode = cm158.filter(item =>
        ['CM158.001', 'CM158.002'].includes(item.commonCode)
      );

      const options158 = cm158.map(item => ({
        value: item.commonValue,
        label: item.commonName
      }));

      const col158 = this.columns.find(c => c.key === 'useLevel');
      if (col158) col158.options = options158;

      const options159 = cm159.map(item => ({
        value: item.commonValue,
        label: item.commonName
      }));

      const col159 = this.columns.find(c => c.key === 'rateValueType');
      if (col159) col159.options = options159;

      // ===== load org + code =====
      this.listOrg = orgs;
      this.allCode = allCodes;

      // ===== load form data =====
      if (this.country.data) {
        this.toolData = this.country.data;
        this.capitalUseCode = this.toolData.capitalUseCode ?? '';
        this.formData.patchValue(this.country.data);
      }

      if (this.country.action === Action.EDIT) {
        this.title = 'Sửa thông tin loại sử dụng vốn';
        this.isEdit = true;
        this.formData.get("capitalUseCode")?.disable();
        this.formData.get("orgCode")?.disable();
      }

      if (this.country.action === Action.VIEW) {
        this.title = 'Xem thông tin loại sử dụng vốn';
        this.disable = true;
        this.formData.disable();
      }

      // ✅ QUAN TRỌNG: set dataTable sau khi options đã có
      if (this.toolData?.capitalUseRateDTOS?.length) {
        this.dataTable = this.toolData.capitalUseRateDTOS.map(item => ({
          ...item,
          effectiveDate: this.toDateInput(item.effectiveDate)
        }));
      } else {
        this.dataTable = [
          {
            capitalUseCode: this.formData.get("capitalUseCode")?.getRawValue()
          }
        ];
      }
    });
  }


  toDateInput(value?: string | Date): string {
    if (!value) return '';

    if (typeof value === 'string') {
      return value.split('T')[0];
    }

    return value.toISOString().slice(0, 10);
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  addRow() {
    console.log('add row call 2 times');

    const newRow: CapitalUseRate = {
      capitalUseCode: this.formData.get("capitalUseCode")?.getRawValue()
    };
    this.dataTable = [...this.dataTable, newRow];
  }

  deleteRow(row: CapitalUseRate) {
    if (this.dataTable.length === 1) {
      return;
    }

    if (row.id) {
      this.dataTable = this.dataTable.filter((item) => item.id !== row.id);
    } else {
      const index = this.dataTable.indexOf(row);
      if (index > -1) {
        this.dataTable.splice(index, 1);
        this.dataTable = [...this.dataTable];
      }
    }
  }

  initForm() {
    this.formData = this.fb.group({
      capitalUseCode: ['', Validators.required],
      capitalUseName: ['', Validators.required],
      orgCode: ['%', Validators.required],
      description: [''],
    });
  }

  onSetDefaultOrg(event: boolean) {
    this.isDefaultOrgCode = !this.isDefaultOrgCode;
    const orgCodeControl = this.formData.get('orgCode');

    if (event) {
      orgCodeControl?.setValue('%');
      orgCodeControl?.disable();
    } else {
      const orgControl = this.formData.get('orgCode');
      orgControl?.enable({ emitEvent: false });
      orgControl?.setValue('', { emitEvent: false });
    }
  }

  loadAllCode() {
    return this.service.allCode().pipe(
      map((res) => res?.data || []),
      catchError((err) => {
        console.error('Error fetching data:', err);
        return of([]);
      }),
    );
  }

  loadCommon(commTypeCode: string): Observable<any[]> {
    return this.CommonService.getAllByTypeCode(commTypeCode).pipe(
      map((res) => res || []),
      catchError((err) => {
        console.error('Error fetching data:', err);
        return of([]);
      }),
    );
  }

  loadOrg(): Observable<any[]> {
    return this.organizationService.getAll().pipe(
      map((res) => res?.data || []),
      catchError((err) => {
        console.error('Error fetching data:', err);
        return of([]);
      }),
    );
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  closeModal() {
    this.dialogRef.close();
  }

  save() {
    if (this.formData.invalid) {
      this.formData.markAllAsTouched();
      return;
    }

    const data: CapitalUse = this.formData.getRawValue();
    data.capitalUseRateDTOS = this.dataTable;

    console.log(data);

    if (this.country.action === Action.ADD) {
      this.service.create(data).subscribe({
        next: () => {
          this.ts.showSuccess('Thêm thông tin loại sử dụng vốn!');
          this.dialogRef.close('ok');
        },
        error: () => {
          this.ts.showError('Thêm thông tin loại sử dụng vốn thất bại!');
          this.cdr.detectChanges();
        },
      });
    }
    if (this.country.action === Action.EDIT) {
      this.service.update(data, this.toolData.id).subscribe({
        next: () => {
          this.ts.showSuccess('Sửa thông tin loại sử dụng vốn thành công!');
          this.dialogRef.close('ok');
        },
        error: () => {
          this.ts.showError('Sửa thông tin loại sử dụng vốn thất bại!');
          this.cdr.detectChanges();
        },
      });
    }
  }

  getControl(controlName: string): FormControl {
    return this.formData.get(controlName) as FormControl;
  }

}
