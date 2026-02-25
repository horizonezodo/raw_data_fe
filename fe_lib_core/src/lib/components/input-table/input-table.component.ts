import { CommonModule } from "@angular/common";
import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from "@angular/core";
import {
  FormArray,
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";
import {
  ActionTbIpConfig,
  ColumnsTbIpConfig,
  TbIpConfig,
} from "../../interfaces/input-table.interface";

@Component({
  selector: "input-table",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatTooltipModule,
  ],
  templateUrl: "./input-table.component.html",
  styleUrls: ["./input-table.component.scss"],
})
export class InputTableComponent implements OnChanges {
  [x: string]: any;

  @Input() config: TbIpConfig = {};
  @Input() columns: ColumnsTbIpConfig[] = [];
  @Input() actions: ActionTbIpConfig[] = [];
  @Input() data: any[] = [];
  @Input() isView = false;

  @Output() dataChange = new EventEmitter<any[]>();

  private readonly fb = inject(FormBuilder);

  formArray: FormArray = this.fb.array([]);

  searchText = "";
  filteredData: any[] = [];

  length = 0;
  pageIndex = 0;
  pageSize = 5;
  pageSizeOptions: number[] = [5, 10, 20, 50];
  showTotal = true;

  ngOnChanges(changes: SimpleChanges) {
    if (changes["data"]?.firstChange) {
      if (!this.data || this.data.length === 0) {
        this.data = [{}];
      }

      this.filteredData = [...this.data];
      this.length = this.filteredData.length;
      this.pageIndex = 0;
      this.initForm();
    }
  }

  get Math() {
    return Math;
  }

  initForm() {
    this.formArray.clear();

    for (const [index, row] of this.filteredData.entries()) {
      const fg = this.fb.group({});

      for (const col of this.columns) {
        const baseValidators = this.buildValidators(col);

        const ctrl = this.fb.control(
          {
            value: row[col.key] ?? col.defaultValue ?? "",
            disabled: this.isView,
          },
          baseValidators
        );

        (ctrl as any).__baseValidators = baseValidators;
        (ctrl as any).__customValidators = col.validate?.validators ?? [];
        (ctrl as any).__conditionalRequired = false;

        ctrl.valueChanges.subscribe(() => {
          ctrl.markAsTouched();
          const realIndex = this.formArray.controls.indexOf(fg);
          if (realIndex > -1) {
            this.applyConditionalRules(realIndex);
          }
          fg.updateValueAndValidity({ emitEvent: false });
        });

        fg.addControl(col.key, ctrl);
      }

      this.formArray.push(fg);
      this.applyConditionalRules(index);
    }
  }

  private buildValidators(col: ColumnsTbIpConfig): ValidatorFn[] {
    const validators: ValidatorFn[] = [];

    if (!col.validate) return validators;

    const hasRequiredWhen = !!col.requiredWhen;

    if (col.validate.required === true && !hasRequiredWhen) {
      validators.push(Validators.required);
    }

    if (col.validate.validators?.length) {
      validators.push(...col.validate.validators);
    }

    return validators;
  }

  onSearchChange() {
    const text = this.searchText.trim().toLowerCase();
    if (text) {
      this.filteredData = this.data.filter((row) =>
        this.columns.some((col) =>
          String(row[col.key] ?? "")
            .toLowerCase()
            .includes(text)
        )
      );
    } else {
      this.filteredData = [...this.data];
    }
    this.length = this.filteredData.length;
    this.pageIndex = 0;
    this.initForm();
  }

  get pagedItems(): FormGroup[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.formArray.controls.slice(start, end) as FormGroup[];
  }

  get totalPages(): number {
    return Math.ceil(this.length / this.pageSize);
  }

  markRowAsTouched(i: number) {
    const realIndex = this.pageIndex * this.pageSize + i;
    const rowFormValue = this.formArray.at(realIndex).getRawValue();
    this.data[realIndex] = { ...rowFormValue };
    this.filteredData[realIndex] = { ...rowFormValue };
    this.emitData();
  }

  add(index: number) {
    const fg = this.fb.group({});
    const realIndex = this.pageIndex * this.pageSize + index + 1;

    for (const col of this.columns) {
      const baseValidators = this.buildValidators(col);

      const value =
        this.data[realIndex]?.[col.key] !== undefined &&
        this.data[realIndex]?.[col.key] !== null &&
        this.data[realIndex]?.[col.key] !== ""
          ? this.data[realIndex][col.key]
          : col.defaultValue ?? "";

      const ctrl = this.fb.control(
        {
          value,
          disabled: this.isView,
        },
        baseValidators
      );

      (ctrl as any).__baseValidators = baseValidators;
      (ctrl as any).__customValidators = col.validate?.validators ?? [];
      (ctrl as any).__conditionalRequired = false;

      const isConditionTrigger = this.columns.some(
        (c) =>
          c.enableWhen?.field === col.key ||
          c.disableWhen?.field === col.key ||
          c.requiredWhen?.field === col.key
      );

      ctrl.valueChanges.subscribe(() => {
        ctrl.markAsTouched();
        if (isConditionTrigger) {
          this.applyConditionalRules(realIndex);
        }

        fg.updateValueAndValidity({ onlySelf: false, emitEvent: false });
      });

      fg.addControl(col.key, ctrl);
    }

    const newRow: any = {};
    this.data.splice(realIndex, 0, newRow);
    this.filteredData.splice(realIndex, 0, newRow);

    this.formArray.insert(realIndex, fg);
    this.length = this.filteredData.length;

    this.applyConditionalRules(realIndex);

    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    if (this.formArray.controls.slice(start, end).length > this.pageSize) {
      this.pageIndex = Math.floor((this.length - 1) / this.pageSize);
    }
    this.emitData();
  }

  delete(index: number) {
    const realIndex = this.pageIndex * this.pageSize + index;

    this.formArray.removeAt(realIndex);
    this.filteredData.splice(realIndex, 1);
    this.data.splice(realIndex, 1);
    this.length = this.filteredData.length;

    if (this.pageIndex >= this.totalPages) {
      this.pageIndex = this.totalPages - 1;
    }

    this.emitData();
  }

  emitData() {
    this.dataChange.emit(this.formArray.getRawValue());
  }

  onActionClick(action: ActionTbIpConfig, rowIndex: number) {
    const realIndex = this.pageIndex * this.pageSize + rowIndex;

    switch (action.type) {
      case "add":
        this.add(rowIndex);
        break;
      case "delete":
        this.delete(rowIndex);
        break;
      default: {
        const rowData = this.formArray.at(realIndex).getRawValue();
        action.onClick?.(rowData);
        break;
      }
    }
  }

  onPageChange(event: { pageIndex: number; pageSize: number }) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;

    if (!this.pageSizeOptions.includes(this.pageSize)) {
      this.pageSizeOptions = [...this.pageSizeOptions, this.pageSize].sort(
        (a, b) => a - b
      );
    }
  }

  onViewAll() {
    if (!this.pageSizeOptions.includes(this.length)) {
      this.pageSizeOptions = [...this.pageSizeOptions, this.length].sort(
        (a, b) => a - b
      );
    }
    this.pageSize = this.length || this.pageSize;
    this.pageIndex = 0;
  }

  goToPage(newPageIndex: number, newPageSize?: number) {
    if (newPageSize !== undefined) {
      this.pageSize = newPageSize;
      if (!this.pageSizeOptions.includes(this.pageSize)) {
        this.pageSizeOptions = [...this.pageSizeOptions, this.pageSize].sort(
          (a, b) => a - b
        );
      }
    }

    if (newPageIndex >= 0 && newPageIndex < this.totalPages) {
      this.pageIndex = newPageIndex;
    } else if (newPageIndex === 0) {
      this.pageIndex = 0;
    }
  }

  nextPage() {
    if (this.pageIndex < this.totalPages - 1) this.pageIndex++;
  }

  prevPage() {
    if (this.pageIndex > 0) this.pageIndex--;
  }

  hasError(item: FormGroup, col?: ColumnsTbIpConfig): boolean {
    if (!col?.validate) return false;

    const control = item.get(col.key);
    return !!(control && control.invalid && control.touched);
  }

  getErrorMessage(item: FormGroup, col?: ColumnsTbIpConfig): string {
    if (!col?.validate) return "";

    const control = item.get(col.key);
    if (!control?.errors) return "";

    if (control.errors["required"])
      return col.validate?.message?.required || "Không được để trống";
    if (control.errors["minlength"])
      return (
        col.validate?.message?.minLength ||
        `Nhập tối thiểu ${control.errors["minlength"].requiredLength} ký tự`
      );
    if (control.errors["maxlength"])
      return (
        col.validate?.message?.maxLength ||
        `Nhập tối đa ${control.errors["maxlength"].requiredLength} ký tự`
      );
    if (control.errors["pattern"])
      return col.validate?.message?.pattern || "Định dạng không hợp lệ";
    const customKey = Object.keys(control.errors).find((k) =>
      k.startsWith("custom_")
    );
    if (customKey) return col.validate?.message?.custom;
    return "";
  }

  applyConditionalRules(realIndex: number) {
    const rowForm = this.formArray.at(realIndex) as FormGroup;
    if (!rowForm) return;

    for (const col of this.columns) {
      const ctrl = rowForm.get(col.key);
      if (!ctrl) continue;

      const conditions = this.evaluateConditions(col, rowForm);

      if (conditions.shouldDisable || !conditions.shouldEnable) {
        this.disableControl(ctrl);
        continue;
      }

      this.enableAndApplyValidators(ctrl, col, conditions.shouldRequire);
    }
  }

  private evaluateConditions(
    col: ColumnsTbIpConfig,
    rowForm: FormGroup
  ): { shouldEnable: boolean; shouldDisable: boolean; shouldRequire: boolean } {
    let shouldEnable = true;
    let shouldDisable = false;
    let shouldRequire = false;

    if (col.enableWhen) {
      const val = rowForm.get(col.enableWhen.field)?.value;
      shouldEnable =
        col.enableWhen.equals === undefined
          ? val !== col.enableWhen.notEquals
          : val === col.enableWhen.equals;
    }

    if (col.disableWhen) {
      const val = rowForm.get(col.disableWhen.field)?.value;
      shouldDisable =
        col.disableWhen.equals === undefined
          ? val !== col.disableWhen.notEquals
          : val === col.disableWhen.equals;
    }

    if (col.requiredWhen) {
      const val = rowForm.get(col.requiredWhen.field)?.value;
      shouldRequire =
        col.requiredWhen.equals === undefined
          ? val !== col.requiredWhen.notEquals
          : val === col.requiredWhen.equals;
    }

    return { shouldEnable, shouldDisable, shouldRequire };
  }

  private disableControl(ctrl: any): void {
    if (ctrl.enabled) {
      ctrl.disable({ emitEvent: false });
    }
    ctrl.setValue(null, { emitEvent: false });
    ctrl.clearValidators();
    ctrl.setErrors(null);
    ctrl.__conditionalRequired = false;
  }

  private enableAndApplyValidators(
    ctrl: any,
    col: ColumnsTbIpConfig,
    shouldRequire: boolean
  ): void {
    if (ctrl.disabled) {
      ctrl.enable({ emitEvent: false });
    }

    const baseValidators: ValidatorFn[] = ctrl.__baseValidators || [];
    const customValidators: ValidatorFn[] = ctrl.__customValidators || [];
    let finalValidators = [...baseValidators, ...customValidators];

    if (shouldRequire && !finalValidators.includes(Validators.required)) {
      finalValidators.push(Validators.required);
      ctrl.__conditionalRequired = true;
    } else if (!shouldRequire && ctrl.__conditionalRequired) {
      finalValidators = finalValidators.filter(
        (v) => v !== Validators.required
      );
      ctrl.__conditionalRequired = false;
    }

    ctrl.setValidators(finalValidators);
    ctrl.updateValueAndValidity({ emitEvent: false });
  }
}
