import { Common } from '@/interfaces/common.interface';
import { CtgCfgScoringIndcGroupModel } from '@/interfaces/ctg-cfg-scoring-indc-group.interface';
import { CtgCfgScoringTypeModel } from '@/interfaces/ctg-cfg-scoring-type.interface';
import { CommonService } from '@/services/common.service';
import { CtgCfgScoringIndcGroupService } from '@/services/ctg-cfg-scoring-indc-group.service';
import { CtgCfgScoringTypeService } from '@/services/ctg-cfg-scoring-type.service';
import { CommonModule } from '@angular/common';
import { Component, ChangeDetectorRef, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ReactiveFormsModule, ValidationErrors, FormControl } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { ToastService, DataDialog, Action, BtnComponent, FormFieldComponent } from '@epas/core';
import { ReplaySubject, Observable, timer } from 'rxjs';
import { switchMap, map, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'lib-scoring-indc-group-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDialogModule, BtnComponent, FormFieldComponent],
  templateUrl: './scoring-indc-group-detail.component.html',
})
export class ScoringIndcGroupDetailComponent implements OnInit, OnDestroy {
  // Inject services
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);
  private readonly dialogRef = inject(MatDialogRef<ScoringIndcGroupDetailComponent>);
  private readonly ctgCfgScoringIndcGroupService = inject(CtgCfgScoringIndcGroupService);
  private readonly commonService = inject(CommonService);
  private readonly scoringTypeService = inject(CtgCfgScoringTypeService);
  public ctgCfgScoringIndcGroup = inject<DataDialog<CtgCfgScoringIndcGroupModel>>(MAT_DIALOG_DATA);

  form!: FormGroup;
  title!: string;
  isView = false;
  isEdit = false;
  isAdd = false;
  isLoading = true;

  destroyed$: ReplaySubject<boolean> = new ReplaySubject(1);

  commons: Common[] = [];
  scoringTypes: CtgCfgScoringTypeModel[] = [];
  scoringIndcGroup!: CtgCfgScoringIndcGroupModel;

  ngOnInit() {
    this.isView = this.ctgCfgScoringIndcGroup.action === Action.VIEW;
    this.isEdit = this.ctgCfgScoringIndcGroup.action === Action.EDIT;
    this.isAdd = this.ctgCfgScoringIndcGroup.action === Action.ADD;

    this.initForm();
    this.getScoringIndcGroupTypes('CM058');
    this.getScoringType();

    if (this.isView || this.isEdit) {
      this.getInfo(this.ctgCfgScoringIndcGroup.data);
      if (this.isView) this.onView();
      if (this.isEdit) this.onEdit();
    } else {
      this.onAdd();
    }
  }

  initForm() {
    this.form = this.fb.group({
      scoringIndcGroupCode: ['', [Validators.required], this.validateCodeExist.bind(this)],
      scoringIndcGroupName: ['', Validators.required],
      weightScore: [''],
      sortNumber: ['', Validators.pattern('^[1-9][0-9]*$')],
      scoringTypeCode: ['', Validators.required],
      scoringIndcGroupType: ['', Validators.required],
      description: [''],
    });
  }

  getControl(controlName: string): FormControl {
    return this.form.get(controlName) as FormControl;
  }

  getScoringIndcGroupTypes(commonTypeCode: string) {
    this.commonService.getAllByTypeCode(commonTypeCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: res => { this.commons = res; this.cdr.detectChanges(); },
        error: () => { this.ts.showError('Lỗi tải dữ liệu', 'Errors'); this.isLoading = false; this.cdr.detectChanges(); }
      });
  }

  getScoringType() {
    this.scoringTypeService.getAll()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: res => { this.scoringTypes = res.data; this.cdr.detectChanges(); },
        error: () => { this.ts.showError('Lỗi tải dữ liệu', 'Errors'); this.isLoading = false; this.cdr.detectChanges(); }
      });
  }

  getInfo(data: CtgCfgScoringIndcGroupModel) {
    this.ctgCfgScoringIndcGroupService.getDetail(data.scoringIndcGroupCode)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res) => {
          this.scoringIndcGroup = res.data;
          this.scoringIndcGroup.weightScore = this.numberToVNString(this.scoringIndcGroup.weightScore);
          this.form.patchValue(res.data);
          this.cdr.detectChanges();
        },
        error: () => { this.ts.showError('Lỗi tải dữ liệu', 'Errors'); this.isLoading = false; this.cdr.detectChanges(); }
      });
  }

  onView() { this.title = 'Xem chi tiết thông tin nhóm chỉ tiêu xếp hạng'; this.form.disable(); }
  onEdit() { this.title = 'Sửa thông tin nhóm chỉ tiêu xếp hạng'; this.form.get('scoringIndcGroupCode')?.disable(); }
  onAdd() { this.title = 'Thêm mới thông tin nhóm chỉ tiêu xếp hạng'; }

  onSubmit() {
    if (this.form.invalid) {
      this.ts.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
      this.form.markAllAsTouched();
      return;
    }

    const data = this.getTrimmedValue(this.form);
    data.weightScore = this.vnNumberToFloat(this.form.get('weightScore')?.value);
    this.isEdit ? this.onUpdate(data) : this.onCreate(data);
  }

  getTrimmedValue(form: FormGroup) {
    const raw = form.getRawValue();
    const trimmed: any = {};
    for (const key in raw) trimmed[key] = typeof raw[key] === 'string' ? raw[key].trim() : raw[key];
    return trimmed;
  }

  onUpdate(data: CtgCfgScoringIndcGroupModel) {
    this.ctgCfgScoringIndcGroupService.update(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => { this.ts.showSuccess('Sửa thành công', 'Success'); this.closeModal(true); },
        error: () => { this.ts.showError('Lỗi update dữ liệu', 'Errors'); this.isLoading = false; this.cdr.detectChanges(); }
      });
  }

  onCreate(data: CtgCfgScoringIndcGroupModel) {
    this.ctgCfgScoringIndcGroupService.create(data)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: () => { this.ts.showSuccess('Tạo mới thành công', 'Success'); this.closeModal(true); },
        error: () => { this.ts.showError('Lỗi tạo mới dữ liệu', 'Errors'); this.isLoading = false; this.cdr.detectChanges(); }
      });
  }

  closeModal(ok: boolean) { this.dialogRef.close(ok); }

  allowOnlyPositiveIntegers(event: KeyboardEvent) {
    const char = event.key.codePointAt(0);
    if (char === undefined) return;
    if (char < 48 || char > 57) event.preventDefault();
  }


  validateCodeExist(control: AbstractControl): Observable<ValidationErrors | null> {
    return timer(300).pipe(
      switchMap(() => this.ctgCfgScoringIndcGroupService.checkExist(control.value).pipe(
        map(isExist => isExist ? { isExist: true } : null)
      ))
    );
  }

  onNumberInput(event: any) {
    let value = event.target.value.replaceAll(/[^0-9,]/g, '');
    let [intPart, decPart] = value.split(',');
    intPart = intPart.replaceAll(/\B(?=(\d{3})+(?!\d))/g, '.');
    event.target.value = decPart ? `${intPart},${decPart}` : intPart;
    this.form.get('weightScore')?.setValue(event.target.value, { emitEvent: false });
  }

  vnNumberToFloat(value: string | null | undefined): number | null {
    if (value == null || value.trim() === '') return null;

    const normalized = value
      .replaceAll('.', '')
      .replaceAll(',', '.');

    const num = Number.parseFloat(normalized);

    return Number.isNaN(num) ? null : num;
  }


  numberToVNString(value: number | null | undefined): string {
    if (value == null || Number.isNaN(value)) return '';
    return value.toLocaleString('vi-VN');
  }


  ngOnDestroy() { this.destroyed$.next(true); this.destroyed$.complete(); }
}
