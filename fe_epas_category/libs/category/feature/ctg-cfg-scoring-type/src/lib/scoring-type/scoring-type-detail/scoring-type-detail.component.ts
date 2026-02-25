import {
  ChangeDetectorRef,
  Component,
  Inject,
  OnDestroy,
  OnInit,
  ViewChild,
} from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Action, DataDialog, ToastService } from '@mfe/service-common';
import {
  Common,
  CommonService,
  CtgCfgBusModuleModel,
  CtgCfgBusModuleService,
  CtgCfgInterestRateDtlService,
  CtgCfgInterestRateModel,
  CtgCfgInterestRateService,
  CtgCfgScoringTypeModel,
  CtgCfgScoringTypeService,
  CtgInfCurrencyTypeModel,
  CtgInfCurrencyTypeService,
  Organization,
  OrganizationService,
} from 'category-data-access';
import { map, Observable, ReplaySubject, switchMap, takeUntil, timer } from 'rxjs';

@Component({
  selector: 'lib-scoring-type-detail',
  templateUrl: './scoring-type-detail.component.html',
  styleUrls: ['./scoring-type-detail.component.scss'],
})
export class ScoringTypeDetailComponent implements OnInit,OnDestroy{
  interestCode:string;
  form: FormGroup;
  title: string;
  isView: boolean=false;
  isEdit: boolean=false;
  isAdd: boolean=false;
  isLoading: boolean = true;
  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private ts: ToastService,
     private scoringTypeService:CtgCfgScoringTypeService,
    private dialogRef: MatDialogRef<ScoringTypeDetailComponent>,

    private organizationService: OrganizationService,
    private currencyTypeService: CtgInfCurrencyTypeService,
    private commonService: CommonService,
    private busModuleService: CtgCfgBusModuleService,

    @Inject(MAT_DIALOG_DATA)
    public ctgCfgScoringType: DataDialog<any>
  ) {
    if (ctgCfgScoringType.action == Action.VIEW) {
      this.isView = true;
    }
    if (ctgCfgScoringType.action == Action.EDIT) {
      this.isEdit = true;
    }
    if (ctgCfgScoringType.action == Action.ADD) {
      this.isAdd = true;
    }

  }


  initForm() {
    this.form = this.fb.group({
      scoringTypeCode: ['', [Validators.required],this.validateCodeExist.bind(this),],
      scoringTypeName: ['', [Validators.required]],
      description: [''],
      sqlDataCollection: [''],
      templateCollectionCode: [''],
      sqlCalcResult: ['' ],
      templateResultCode: [''],
    });

   
  }

  ngOnInit() {

    this.initForm();
    if (this.isView) {
      this.getInfo(this.ctgCfgScoringType.data);
      this.onView();
    } else if (this.isEdit) {
      this.getInfo(this.ctgCfgScoringType.data);
      this.onEdit();
    } else {
      this.onAdd();
    }

    
  }

  organizations: Organization[];
  getOrganizations() {
    this.organizationService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.organizations = res.data;

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  currencyTypes: CtgInfCurrencyTypeModel[];
  getCurrencyTypes() {
    this.currencyTypeService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.currencyTypes = res.data;

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  busModules: CtgCfgBusModuleModel[];
  getBusModules() {
    this.busModuleService
      .getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.busModules = res.data;
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  commons: Common[];
  getInterestTypes(commonTypeCode: string) {
    this.commonService
      .getAllByTypeCode(commonTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.commons = res;

          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  getInfo(data: CtgCfgScoringTypeModel) {
    this.scoringTypeService
      .getDetail(data.scoringTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.scoringType = res.data;
          this.downloadFile(data.scoringTypeCode+'templateCollectionCode','templateCollectionCode');
          this.downloadFile(data.scoringTypeCode+'templateResultCode','templateResultCode');

          if(this.scoringType.templateCollectionCode===null&& this.isView){
            this.scoringType.templateCollectionCode=''
          }

          if(this.scoringType.templateResultCode===null&& this.isView){
            this.scoringType.templateResultCode=''
          }      
          this.form?.patchValue(this.scoringType);                          
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }



  onView() {
    this.title = 'Xem thông tin Loại xếp hạng tín dụng';

    this.form.disable();
  }

  onEdit() {
    this.title = 'Sửa thông tin Loại xếp hạng tín dụng';
    this.form.get('scoringTypeCode')?.disable();
  }
  onAdd() {
    this.title = 'Thêm mới thông tin Loại xếp hạng tín dụng';
  }

  scoringType: CtgCfgScoringTypeModel;
  onSubmit() {
    if (this.form.invalid) {
      this.ts.showWarning(
        'Vui lòng nhập đầy đủ thông tin bắt buộc!',
        'Cảnh báo'
      );
      this.form.markAllAsTouched();
      return;
    }

    this.scoringType = this.getTrimmedValue(this.form);

    this.isEdit
      ? this.onUpdate(this.scoringType)
      : this.onCreate(this.scoringType);
  }
  getTrimmedValue(form: FormGroup): any {
    const raw = form.getRawValue();
    const trimmed: any = {};
    for (const key in raw) {
      const val = raw[key];
      trimmed[key] = typeof val === 'string' ? val.trim() : val;
    }
    return trimmed;
  }

  onUpdate(data: CtgCfgScoringTypeModel) {
    this.scoringTypeService
      .update(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.deleteFile(data.scoringTypeCode+'templateCollectionCode');
          this.deleteFile(data.scoringTypeCode+'templateResultCode');
          this.uploadFile(this.selectedFileTemplateCollectionCode!,this.scoringType.scoringTypeCode+'templateCollectionCode');
          this.uploadFile(this.selectedFileTemplateResultCode!,this.scoringType.scoringTypeCode+'templateResultCode');
          this.isLoading = false;
          this.cdr.detectChanges();
          this.ts.showSuccess('Sửa thành công', 'Success');
          this.closeModal(true);
          return;
        },
        error: () => {
          this.ts.showError('Lỗi update dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
          return;
        },
      });
  }
  onCreate(data: CtgCfgScoringTypeModel) {
    this.scoringTypeService
      .create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.uploadFile(this.selectedFileTemplateCollectionCode!,this.scoringType.scoringTypeCode+'templateCollectionCode');
          this.uploadFile(this.selectedFileTemplateResultCode!,this.scoringType.scoringTypeCode+'templateResultCode');
          this.ts.showSuccess('Tạo mới thành công', 'Success');
          this.isLoading = false;
          this.cdr.detectChanges();
          this.closeModal(true);
        },
        error: () => {
          this.ts.showError('Lỗi tạo mới dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  selectedFileTemplateCollectionCode: File | null = null;
  selectedFileTemplateResultCode:File | null=null;



  isCheckFileTemplateCollection:boolean=true;
  isCheckFileTemplateResult:boolean=true;
 onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (file) {
    // kiểm tra dung lượng (30KB = 30 * 1024 bytes)
    if (file.size > 30 * 1024) {
     this.ts.showWarning(
        'Tập tin tải lên không hợp lệ!',
        'Cảnh báo'
      );
      this.isCheckFileTemplateCollection=true
      this.selectedFileTemplateCollectionCode = null;
      this.form.get('templateCollectionCode')?.setValue(null);

      // reset input file để user chọn lại
      input.value = '';
      return;
    }
   this.isCheckFileTemplateCollection=false

    // Lưu file đã chọn để hiển thị
    this.selectedFileTemplateCollectionCode = file;

    // Lưu tên file vào form (hidden input)
    this.form.get('templateCollectionCode')?.setValue(file.name);
  }
}


removeFile() {
  this.selectedFileTemplateCollectionCode = null;
  this.form.get('templateCollectionCode')?.reset();
  this.isCheckFileTemplateCollection=true
}


onFileSelected1(event: Event) {
  // const file = (event.target as HTMLInputElement).files?.[0];
  // if (file) {
  //   this.selectedFileTemplateResultCode = file;
  //   // Lưu tên file vào form (hidden input)
  //   this.form.get('templateResultCode')?.setValue(file.name);
  // }

  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (file) {
    // kiểm tra dung lượng (30KB = 30 * 1024 bytes)
    if (file.size > 30 * 1024) {
     this.ts.showWarning(
        'Tập tin tải lên không hợp lệ!',
        'Cảnh báo'
      );
      this.isCheckFileTemplateResult=true;
      this.selectedFileTemplateResultCode = null;
      this.form.get('templateCollectionCode')?.setValue(null);

      // reset input file để user chọn lại
      input.value = '';
      return;
    }
   

    // Lưu file đã chọn để hiển thị
    this.selectedFileTemplateResultCode = file;
    this.isCheckFileTemplateResult=false;

    // Lưu tên file vào form (hidden input)
    this.form.get('templateCollectionCode')?.setValue(file.name);
  }
  
}


removeFile1() {
  this.selectedFileTemplateResultCode = null;
  this.form.get('templateResultCode')?.reset();
  this.isCheckFileTemplateResult=true;
}


  uploadFile(file:File,objectCode:string){
    this.scoringTypeService
      .uploadFile(file,objectCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }


  downloadFile(objectCode:string,name:string): void{
    this.scoringTypeService
      .downloadFile(objectCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          if(name==='templateResultCode'){
            this.selectedFileTemplateResultCode=new File(
          [blob],
          `${this.scoringType.templateResultCode}`,
          { type: blob.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
        );
           
            if(this.scoringType.templateResultCode===null && this.isEdit){
              this.removeFile1();
            }

           

          }

          else{
            this.selectedFileTemplateCollectionCode=new File(
          [blob],
          `${this.scoringType.templateCollectionCode}`,
          { type: blob.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }
        );
            if(this.scoringType.templateCollectionCode===null && this.isEdit){
              this.removeFile();
            }
            
          }
          
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
     
  }

    deleteFile(objectCode:string){
    this.scoringTypeService
      .deleteFile(objectCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }




  validateCodeExist(
    control: AbstractControl
  ): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.scoringTypeService.checkExist(control.value).pipe(
          map((isValid) => {
            if (isValid) {
              return {
                isExist: true,
              };
            }
            return null;
          })
        )
      )
    );
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }
  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
}
