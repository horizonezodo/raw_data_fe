import { ComInfOrganizationModel } from '@/interfaces/com-inf-organization.interface';
import { Common } from '@/interfaces/common.interface';
import { CtgCfgScoringTypeModel } from '@/interfaces/ctg-cfg-scoring-type.interface';
import { CtgCfgScoringTypeService } from '@/services/ctg-cfg-scoring-type.service';
import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors, FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { ToastService, DataDialog, Action, BtnComponent, FormFieldComponent } from '@epas/core';
import { ReplaySubject, Observable, timer, switchMap, map, takeUntil } from 'rxjs';

@Component({
  selector: 'lib-scoring-type-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, MatExpansionModule, BtnComponent, FormFieldComponent],
  templateUrl: './scoring-type-detail.component.html',
})
export class ScoringTypeDetailComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly scoringTypeService = inject(CtgCfgScoringTypeService);
  private readonly dialogRef = inject(MatDialogRef<ScoringTypeDetailComponent>);
  private readonly ctgCfgScoringType = inject<DataDialog<any>>(MAT_DIALOG_DATA);

  destroyed$ = new ReplaySubject<boolean>(1);

  form!: FormGroup;
  title = '';
  isView = false;
  isEdit = false;
  isAdd = false;
  isLoading = true;

  scoringType!: CtgCfgScoringTypeModel;
  organizations: ComInfOrganizationModel[] = [];
  commons: Common[] = [];

  selectedFileTemplateCollectionCode: File | null = null;
  selectedFileTemplateResultCode: File | null = null;
  isCheckFileTemplateCollection = true;
  isCheckFileTemplateResult = true;

  ngOnInit(): void {
    this.isView = this.ctgCfgScoringType.action === Action.VIEW;
    this.isEdit = this.ctgCfgScoringType.action === Action.EDIT;
    this.isAdd = this.ctgCfgScoringType.action === Action.ADD;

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

  initForm() {
    this.form = this.fb.group({
      scoringTypeCode: ['', [Validators.required], this.validateCodeExist.bind(this)],
      scoringTypeName: ['', Validators.required],
      description: [''],
      sqlDataCollection: ['', Validators.required],
      templateCollectionCode: ['', Validators.required],
      sqlCalcResult: [''],
      templateResultCode: [''],
    });
  }
  getControl(controlName: string): FormControl {
    return this.form.get(controlName) as FormControl;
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

  getInfo(data: CtgCfgScoringTypeModel) {
    this.scoringTypeService.getDetail(data.scoringTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: res => {
          this.scoringType = res.data;

          // download files nếu cần
          this.downloadFile(data.scoringTypeCode + 'templateCollectionCode', 'templateCollectionCode');
          this.downloadFile(data.scoringTypeCode + 'templateResultCode', 'templateResultCode');

          if (this.scoringType.templateCollectionCode === null && this.isView) this.scoringType.templateCollectionCode = '';
          if (this.scoringType.templateResultCode === null && this.isView) this.scoringType.templateResultCode = '';

          this.form.patchValue(this.scoringType);
          this.cdr.detectChanges();
        },
        error: () => {
          this.ts.showError('Lỗi tải dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.ts.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.form.markAllAsTouched();
      return;
    }
    const data = this.getTrimmedValue(this.form);
    this.isEdit ? this.onUpdate(data) : this.onCreate(data);
  }

  getTrimmedValue(form: FormGroup) {
    const raw = form.getRawValue();
    const trimmed: any = {};
    for (const key in raw) {
      trimmed[key] = typeof raw[key] === 'string' ? raw[key].trim() : raw[key];
    }
    return trimmed;
  }

  onUpdate(data: CtgCfgScoringTypeModel) {
    this.scoringTypeService.update(data).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        // upload files nếu cần
        if (this.selectedFileTemplateCollectionCode) this.uploadFile(this.selectedFileTemplateCollectionCode, data.scoringTypeCode + 'templateCollectionCode');
        if (this.selectedFileTemplateResultCode) this.uploadFile(this.selectedFileTemplateResultCode, data.scoringTypeCode + 'templateResultCode');

        this.ts.showSuccess('Sửa thành công', 'Success');
        this.closeModal(true);
      },
      error: () => this.ts.showError('Lỗi update dữ liệu', 'Errors')
    });
  }

  onCreate(data: CtgCfgScoringTypeModel) {
    this.scoringTypeService.create(data).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => {
        if (this.selectedFileTemplateCollectionCode) this.uploadFile(this.selectedFileTemplateCollectionCode, data.scoringTypeCode + 'templateCollectionCode');
        if (this.selectedFileTemplateResultCode) this.uploadFile(this.selectedFileTemplateResultCode, data.scoringTypeCode + 'templateResultCode');
        this.ts.showSuccess('Tạo mới thành công', 'Success');
        this.closeModal(true);
      },
      error: () => this.ts.showError('Lỗi tạo mới dữ liệu', 'Errors')
    });
  }

  uploadFile(file: File, objectCode: string) {
    this.scoringTypeService.uploadFile(file, objectCode).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => this.cdr.detectChanges(),
      error: () => {
        this.ts.showError('Lỗi tải dữ liệu', 'Errors');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  downloadFile(objectCode: string, name: string) {
    this.scoringTypeService.downloadFile(objectCode).pipe(takeUntil(this.destroyed$)).subscribe({
      next: res => {
        const blob = res.body as Blob;
        const fileName = name === 'templateResultCode' ? this.scoringType.templateResultCode : this.scoringType.templateCollectionCode;
        if (!fileName) return;
        if (name === 'templateResultCode') {
          this.selectedFileTemplateResultCode = new File([blob], fileName);
        } else {
          this.selectedFileTemplateCollectionCode = new File([blob], fileName);
        }
      },
      error: () => this.ts.showError('Lỗi tải dữ liệu', 'Errors')
    });
  }

  deleteFile(objectCode: string) {
    this.scoringTypeService.deleteFile(objectCode).pipe(takeUntil(this.destroyed$)).subscribe({
      next: () => this.cdr.detectChanges(),
      error: () => this.ts.showError('Lỗi tải dữ liệu', 'Errors')
    });
  }

  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() =>
        this.scoringTypeService.checkExist(control.value).pipe(
          map(isExist => isExist ? { isExist: true } : null)
        )
      )
    );
  }
  removeFile1() {
    this.selectedFileTemplateResultCode = null;
    this.form.get('templateResultCode')?.reset();
    this.isCheckFileTemplateResult = true;
  }

  onFileSelected1(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      if (file.size > 30 * 1024) {
        this.ts.showWarning(
          'Tập tin tải lên không hợp lệ!',
          'Cảnh báo'
        );
        this.isCheckFileTemplateResult = true;
        this.selectedFileTemplateResultCode = null;
        this.form.get('templateCollectionCode')?.setValue(null);
        input.value = '';
        return;
      }
      this.selectedFileTemplateResultCode = file;
      this.isCheckFileTemplateResult = false;
      this.form.get('templateCollectionCode')?.setValue(file.name);
    }

  }

  removeFile() {
    this.selectedFileTemplateCollectionCode = null;
    this.form.get('templateCollectionCode')?.reset();
    this.isCheckFileTemplateCollection = true
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      if (file.size > 30 * 1024) {
        this.ts.showWarning(
          'Tập tin tải lên không hợp lệ!',
          'Cảnh báo'
        );
        this.isCheckFileTemplateCollection = true
        this.selectedFileTemplateCollectionCode = null;
        this.form.get('templateCollectionCode')?.setValue(null);
        input.value = '';
        return;
      }
      this.isCheckFileTemplateCollection = false
      this.selectedFileTemplateCollectionCode = file;
      this.form.get('templateCollectionCode')?.setValue(file.name);
    }
  }

  closeModal(ok: boolean) {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.next(true);
    this.destroyed$.complete();
  }
}
