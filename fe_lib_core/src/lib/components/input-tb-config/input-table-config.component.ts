import { CommonModule } from "@angular/common";
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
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
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { debounceTime, isObservable, Subject } from "rxjs";
import {
  ActionTbIpConfig,
  ColumnsTbInput,
  TbIpConfig,
} from "../../interfaces/input-table.interface";
import { BtnComponent } from "../btn/btn.component";

type Condition = { field: string; equals?: any; notEquals?: any };

@Component({
  selector: "input-table-config",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatTooltipModule,
    BtnComponent,
  ],
  templateUrl: "./input-table-config.component.html",
  styleUrls: ["./input-table-config.component.scss"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputTableConfigComponent implements OnInit, OnChanges {
  @Input() config: TbIpConfig = {};
  @Input() actions: ActionTbIpConfig[] = [];
  @Input() data: any[] = [];
  @Input({ required: true }) public columns: ColumnsTbInput[] = [];
  @Input() isView = false;

  /** paging */
  @Input() pageSize = 5;
  @Input() pageSizeOptions: number[] = [5, 10, 20, 50];

  /** OUTPUTS */
  @Output() dataChange = new EventEmitter<any[]>();
  @Output() rowChange = new EventEmitter<{
    type: "add" | "delete";
    index: number;
    data: any[];
  }>();
  @Output() validityChange = new EventEmitter<boolean>();
  @Output() editData = new EventEmitter<number>();

  @Output() changeSelect = new EventEmitter<{
    index: number;
    value: any;
    row: any;
  }>();
  @Output() inputChange = new EventEmitter<void>();

  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  /** chặn vòng lặp parent re-assign */
  private internalPatch = false;

  /** touched theo cell: rowIndex -> Set<key> */
  private readonly touchedCells = new Map<number, Set<string>>();

  /** master form array */
  formArray: FormArray<FormGroup> = this.fb.array<FormGroup>([]);

  /** search */
  searchText = "";
  private readonly search$ = new Subject<string>();

  /** view layer */
  private viewIndices: number[] = [];
  pageIndex = 0;
  length = 0;

  get Math() {
    return Math;
  }

  ngOnInit(): void {
    this.search$
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe((text) => {
        this.searchText = text;
        this.pageIndex = 0;
        this.recomputeViewIndices();
        this.cdr.markForCheck();
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (this.internalPatch && changes["data"] && !changes["columns"]) return;

    if (changes["data"] || changes["columns"]) {
      this.normalizeData();
      this.buildMasterForm();
      this.recomputeViewIndices();
      // TỐI ƯU: Ép nạp options ngay khi có data để chế độ View có nhãn hiển thị ngay
      if (this.data?.length > 0) {
        this.preloadAllOptions();
      }
      this.emitValidity();
      this.cdr.markForCheck();
    }

    if (changes["isView"] && !changes["isView"].firstChange) {
      this.applyViewMode();
      this.cdr.markForCheck();
    }

    this.cdr.detectChanges();
  }

  /** Nạp trước toàn bộ options cho các cột select để hiển thị Label ở mode View */
  private preloadAllOptions(): void {
    queueMicrotask(() => {
      this.data.forEach((_, index) => {
        this.columns.forEach((col) => {
          if (col.type === "select") {
            this.getCellOptions(col, index);
          }
        });
      });
    });
  }

  private normalizeData(): void {
    if (!Array.isArray(this.data)) this.data = [];

    // Lấy số lượng dòng tối thiểu từ config, mặc định là 0 nếu không truyền
    const minRows = this.config?.minRows ?? 1;

    // Nếu số lượng data hiện tại ít hơn minRows, thì thêm cho đủ
    if (this.data.length < minRows && !this.isView) {
      const rowsToAdd = minRows - this.data.length;
      for (let i = 0; i < rowsToAdd; i++) {
        this.data.push({});
      }
    }
  }

  private buildMasterForm(): void {
    this.formArray.clear();
    this.touchedCells.clear();

    this.data.forEach((row, index) => {
      this.formArray.push(this.buildRowForm(row, index));
      this.applyConditionalRules(index);
    });

    queueMicrotask(() => {
      this.formArray.controls.forEach((_, i) => {
        this.applyConditionalRules(i);
      });
      this.cdr.detectChanges();
    });
  }

  private buildRowForm(row: any, masterIndex: number): FormGroup {
    const fg = this.fb.group({});

    for (const col of this.columns) {
      const baseValidators = this.buildBaseValidators(col);

      const value =
        row?.[col.key] ??
        (typeof col.defaultValue === "function"
          ? col.defaultValue(masterIndex)
          : (col.defaultValue ?? (col.type === "select" ? null : "")));

      const ctrl = this.fb.control(
        { value, disabled: this.isView },
        baseValidators,
      );

      // valueChanges: chỉ validate cell đang nhập
      ctrl.valueChanges
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((raw) => {
          const currentIndex = this.formArray.controls.indexOf(fg);
          if (currentIndex === -1) return;

          // 1. Xử lý parser (giữ nguyên)
          if (col.parser) {
            const parsed = col.parser(raw);
            if (parsed !== raw) {
              ctrl.setValue(parsed, { emitEvent: false });
            }
          }

          // 2. CẬP NHẬT DATA: Rất quan trọng để các cột phụ thuộc lấy được rowValue mới
          this.data[currentIndex] = {
            ...this.data[currentIndex],
            [col.key]: ctrl.value,
          };

          // 3. Xử lý Dependency (Xóa cache và reset cột phụ thuộc)
          let affectedKeys: string[] = [col.key];
          let foundNew: boolean;

          // Vòng lặp tìm tất cả các cấp phụ thuộc (A -> B -> C...)
          do {
            foundNew = false;
            this.columns.forEach((c) => {
              if (
                c.dependOn &&
                affectedKeys.includes(c.dependOn) &&
                !affectedKeys.includes(c.key)
              ) {
                affectedKeys.push(c.key);
                foundNew = true;
              }
            });
          } while (foundNew);

          // Bỏ cột hiện tại (cột vừa thay đổi) ra khỏi danh sách cần reset
          affectedKeys.shift();

          // Reset tất cả các cột con trong chuỗi
          affectedKeys.forEach((key) => {
            const dependentCellKey = `${currentIndex}_${key}`;
            const targetCol = this.columns.find((c) => c.key === key);

            // CHỈ XÓA CACHE nếu là cột nạp API (giữ an toàn cho cột options tĩnh)
            if (targetCol && !targetCol.options) {
              this.cellOptionsMap.delete(dependentCellKey);
              this.loadingStates.delete(dependentCellKey);
            }

            // Reset giá trị về null trên giao diện
            const depCtrl = fg.get(key);
            if (depCtrl) {
              // Dùng emitEvent: false để tránh kích hoạt lại chính hàm này,
              // vì vòng lặp trên đã dọn dẹp sạch sẽ cả chuỗi rồi.
              depCtrl.setValue(null, { emitEvent: false });

              // Cập nhật mảng data cho đồng bộ
              this.data[currentIndex][key] = null;
            }
          });

          // 4. Validate và UI (giữ nguyên)
          this.markCellTouched(currentIndex, col.key);
          ctrl.updateValueAndValidity({ emitEvent: false, onlySelf: true });

          this.emitValidity();
          this.emitData(); // Đẩy dữ liệu ra ngoài component cha nếu cần

          this.cdr.markForCheck(); // Kích hoạt nạp lại options ở Template
        });

      fg.addControl(col.key, ctrl);
    }

    this.applyConditionalRules(masterIndex);
    return fg;
  }

  /** gọi từ template (blur) để validate khi user click rồi bỏ ra */
  onCellBlur(rowIndex: number, key: string): void {
    this.markCellTouched(rowIndex, key);
    this.applyConditionalRules(rowIndex);
    const ctrl = this.formArray.at(rowIndex)?.get(key);
    if (!ctrl) return;

    ctrl.updateValueAndValidity({ emitEvent: false, onlySelf: true });

    this.emitValidity();
    this.cdr.markForCheck();
  }

  // HiepNH fix EPAS-2241
  onSelectBlur(rowIndex: number, key: string) {
    this.markCellTouched(rowIndex, key);
    this.applyConditionalRules(rowIndex);

    const ctrl = this.formArray.at(rowIndex)?.get(key);
    if (ctrl) {
      ctrl.updateValueAndValidity({ emitEvent: false, onlySelf: true });
    }

    // commit SAU KHI user rời select
    this.commitRow(rowIndex);
  }

  private applyConditionalRules(index: number): void {
    const rowForm = this.formArray.at(index);
    if (!rowForm) return;

    const rowValue = rowForm.getRawValue();

    for (const col of this.columns) {
      const ctrl = rowForm.get(col.key);
      if (!ctrl) continue;

      const staticDisabled =
        typeof col.disabled === "function"
          ? col.disabled(rowValue)
          : col.disabled === true;

      if (staticDisabled) {
        if (ctrl.enabled) {
          ctrl.disable({ emitEvent: false });
        }
        continue;
      }

      if (this.isView) {
        ctrl.disable({ emitEvent: false });
        continue;
      }

      const shouldEnable = col.enableWhen
        ? this.evalCondition(rowValue, col.enableWhen)
        : true;
      const shouldDisable = col.disableWhen
        ? this.evalCondition(rowValue, col.disableWhen)
        : false;
      const shouldRequire = col.requiredWhen
        ? this.evalCondition(rowValue, col.requiredWhen)
        : false;

      if (shouldDisable || !shouldEnable) {
        if (ctrl.enabled) {
          ctrl.disable({ emitEvent: false });
          ctrl.setValue(null, { emitEvent: false });
        }
        continue;
      }

      if (ctrl.disabled) ctrl.enable({ emitEvent: false });

      // validators = base + custom + requiredWhen
      const validators: ValidatorFn[] = [
        ...this.buildBaseValidators(col),
        ...(col.validate?.validators ?? []),
      ];

      if (shouldRequire && !validators.includes(Validators.required)) {
        validators.push(Validators.required);
      }

      ctrl.setValidators(validators);

      ctrl.updateValueAndValidity({ emitEvent: false });
    }
  }

  addRow(afterIndexOnPage: number): void {
    const masterAfterIndex = this.pagedRowIndices[afterIndexOnPage];
    const insertIndex = (masterAfterIndex ?? -1) + 1;

    this.data.splice(insertIndex, 0, {});

    const fg = this.buildRowForm({}, insertIndex);
    this.formArray.insert(insertIndex, fg);

    this.applyConditionalRules(insertIndex);
    this.shiftTouchedCells(insertIndex, +1);

    this.recomputeViewIndices();

    this.rowChange.emit({ type: "add", index: insertIndex, data: this.data });

    this.emitData();
    this.emitValidity();
    this.cdr.markForCheck();
  }

  deleteRow(indexOnPage: number): void {
    const masterIndex = this.pagedRowIndices[indexOnPage];
    if (masterIndex === undefined) return;

    if (this.data.length === 1) {
      this.data[0] = {};
      this.formArray.at(0).reset({}, { emitEvent: false });
      this.touchedCells.clear();
    } else {
      this.data.splice(masterIndex, 1);
      this.formArray.removeAt(masterIndex);

      // shift touchedCells indices sau delete
      this.shiftTouchedCells(masterIndex, -1);
    }

    this.recomputeViewIndices();

    this.rowChange.emit({
      type: "delete",
      index: masterIndex,
      data: this.data,
    });

    this.emitData();
    this.emitValidity();
    // Xóa sạch cache để các dòng sau khi dồn lên sẽ load lại đúng dữ liệu của chính nó
    this.cellOptionsMap.clear();
    this.loadingStates.clear();
    this.cdr.markForCheck();
  }

  onSearchChange(): void {
    this.search$.next(this.searchText ?? "");
  }

  private recomputeViewIndices(): void {
    const text = this.searchText.trim().toLowerCase();

    this.viewIndices = this.data
      .map((row, idx) => ({ row, idx }))
      .filter(
        ({ row }) =>
          !text ||
          this.columns.some((c) =>
            String(row?.[c.key] ?? "")
              .toLowerCase()
              .includes(text),
          ),
      )
      .map((v) => v.idx);

    this.length = this.viewIndices.length;
    // 2. NẾU TẮT PHÂN TRANG: Ép pageSize bằng số lượng data thực tế
    // Điều này đảm bảo các logic phụ thuộc vào pageSize không bị kẹt ở con số 5
    if (this.config?.paginator === false) {
      this.pageIndex = 0;
    } else {
      this.clampPageIndex();
    }

    this.cdr.markForCheck(); // Ép render lại giao diện
  }

  private emitData(): void {
    this.internalPatch = true;
    this.dataChange.emit(this.formArray.getRawValue());
    queueMicrotask(() => (this.internalPatch = false));
  }

  private emitValidity(): void {
    this.validityChange.emit(this.formArray.valid);
  }

  private buildBaseValidators(col: ColumnsTbInput): ValidatorFn[] {
    const v: ValidatorFn[] = [];
    if (!col.validate) return v;

    // required tĩnh nếu không có requiredWhen
    if (col.validate.required && !col.requiredWhen) v.push(Validators.required);

    if (col.validate.validators?.length) v.push(...col.validate.validators);

    return v;
  }

  /** show error theo cell (rowIndex + key) */
  hasError(
    rowForm: FormGroup,
    col: ColumnsTbInput,
    masterIndex: number,
  ): boolean {
    const ctrl = rowForm.get(col.key);
    if (!ctrl || !col.validate) return false;

    if (!this.isCellTouched(masterIndex, col.key)) return false;

    return ctrl.invalid;
  }

  getErrorMessage(rowForm: FormGroup, col: ColumnsTbInput): string {
    const ctrl = rowForm.get(col.key);
    if (!ctrl?.errors || !col.validate) return "";

    const msg = col.validate.message;

    if (ctrl.errors["required"]) return msg?.required ?? "Không được để trống";

    if (ctrl.errors["minlength"]) {
      return (
        msg?.minLength ??
        `Nhập tối thiểu ${ctrl.errors["minlength"].requiredLength} ký tự`
      );
    }

    if (ctrl.errors["maxlength"]) {
      return (
        msg?.maxLength ??
        `Nhập tối đa ${ctrl.errors["maxlength"].requiredLength} ký tự`
      );
    }

    if (ctrl.errors["pattern"]) return msg?.pattern ?? "Định dạng không hợp lệ";

    const customKey = Object.keys(ctrl.errors).find((k) =>
      k.startsWith("custom_"),
    );
    if (customKey) return (msg?.custom as string) ?? "Giá trị không hợp lệ";

    return "Giá trị không hợp lệ";
  }

  /** commit row -> merge dữ liệu */
  commitRow(rowIndexOnPage: number): void {
    const rowGroup = this.formArray.at(rowIndexOnPage);

    if (!rowGroup || rowGroup.invalid) {
      Object.values(rowGroup.controls).forEach((control) => {
        control.markAsTouched();
      });
      return;
    }

    const masterIndex = this.pagedRowIndices[rowIndexOnPage];
    if (masterIndex === undefined) return;

    const rowForm = this.formArray.at(masterIndex);
    const raw = rowForm.getRawValue();

    this.data[masterIndex] = { ...this.data[masterIndex], ...raw };

    this.emitData();
    this.emitValidity();
    this.cdr.markForCheck();
  }

  get totalPages(): number {
    return this.pageSize > 0 ? Math.ceil(this.length / this.pageSize) : 0;
  }

  get pagedRowIndices(): number[] {
    if (this.config?.paginator === false) {
      return this.viewIndices;
    }

    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.viewIndices.slice(start, end);
  }

  getRowForm(masterIndex: number): FormGroup {
    return this.formArray.at(masterIndex);
  }

  isColumnHidden(col: ColumnsTbInput, rowValue?: any): boolean {
    if (typeof col.hidden === "function") return col.hidden(rowValue);
    return !!col.hidden;
  }

  private applyViewMode(): void {
    this.formArray.controls.forEach((fg) => {
      Object.values(fg.controls).forEach((ctrl) => {
        if (this.isView) ctrl.disable({ emitEvent: false });
        else ctrl.enable({ emitEvent: false });
      });
    });
    this.emitValidity();
  }

  private clampPageIndex(): void {
    const tp = this.totalPages;
    if (tp <= 0) this.pageIndex = 0;
    else if (this.pageIndex >= tp) this.pageIndex = tp - 1;
    else if (this.pageIndex < 0) this.pageIndex = 0;
  }

  private evalCondition(rowValue: any, cond: Condition): boolean {
    const val = rowValue?.[cond.field];
    if (cond.equals !== undefined) return val === cond.equals;
    if (cond.notEquals !== undefined) return val !== cond.notEquals;
    return false;
  }

  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;

    if (!this.pageSizeOptions.includes(this.pageSize)) {
      this.pageSizeOptions = [...this.pageSizeOptions, this.pageSize].sort(
        (a, b) => a - b,
      );
    }

    this.clampPageIndex();
    this.cdr.markForCheck();
  }

  onViewAll(): void {
    if (!this.pageSizeOptions.includes(this.length)) {
      this.pageSizeOptions = [...this.pageSizeOptions, this.length].sort(
        (a, b) => a - b,
      );
    }
    this.pageSize = this.length || this.pageSize;
    this.pageIndex = 0;
    this.cdr.markForCheck();
  }

  nextPage(): void {
    if (this.pageIndex < this.totalPages - 1) this.pageIndex++;
    this.cdr.markForCheck();
  }

  prevPage(): void {
    if (this.pageIndex > 0) this.pageIndex--;
    this.cdr.markForCheck();
  }

  onActionClick(action: ActionTbIpConfig, rowIndexOnPage: number) {
    // 1. Xác định dữ liệu thực tế của dòng
    const masterIndex = this.pagedRowIndices[rowIndexOnPage];
    const rowData = this.data[masterIndex];

    // 2. Nếu Action có định nghĩa onClick riêng -> Giao toàn quyền cho cha
    if (action.onClick) {
      action.onClick(rowData);
      return;
    }

    // 3. Nếu không có onClick, chạy logic mặc định của Lib (Tương thích ngược)
    switch (action.type) {
      case "add":
        this.addRow(rowIndexOnPage);
        break;
      case "edit":
        this.edit(rowIndexOnPage);
        break;
      case "delete":
        this.deleteRow(rowIndexOnPage);
        break;
      default: {
        break;
      }
    }
  }

  expandedRowIndices: Set<number> = new Set<number>();

  toggleExpand(rowIndexOnPage: number): void {
    if (this.expandedRowIndices.has(rowIndexOnPage)) {
      this.expandedRowIndices.delete(rowIndexOnPage);
    } else {
      this.expandedRowIndices.add(rowIndexOnPage);
    }

    this.cdr.markForCheck();
  }

  isExpanded(rowIndexOnPage: number): boolean {
    return this.expandedRowIndices.has(rowIndexOnPage);
  }

  @Input() expandTemplate?: TemplateRef<any>;

  getColspan(): number {
    let count = 0;

    // cột STT
    if (this.config?.stt) {
      count += 1;
    }

    if (this.config?.showExpandButton) {
      count += 1;
    }

    if (this.config?.showCheckBox) {
      count += 1;
    }

    // cột dữ liệu
    count += this.columns?.length || 0;

    // cột action
    if (this.actions?.length) {
      count += 1;
    }

    return count;
  }

  private markCellTouched(rowIndex: number, key: string): void {
    if (!this.touchedCells.has(rowIndex))
      this.touchedCells.set(rowIndex, new Set());
    this.touchedCells.get(rowIndex)!.add(key);
  }

  private isCellTouched(rowIndex: number, key: string): boolean {
    return this.touchedCells.get(rowIndex)?.has(key) ?? false;
  }

  /** shift map keys khi insert/remove row */
  private shiftTouchedCells(fromIndex: number, delta: 1 | -1): void {
    if (this.touchedCells.size === 0) return;

    const entries = Array.from(this.touchedCells.entries()).sort((a, b) =>
      delta === 1 ? b[0] - a[0] : a[0] - b[0],
    ); // tránh overwrite

    for (const [idx, set] of entries) {
      if (idx < fromIndex) continue;
      this.touchedCells.delete(idx);
      this.touchedCells.set(idx + delta, set);
    }
  }

  edit(index: number) {
    this.editData.emit(index);
  }

  onToolbarAdd(): void {
    if (this.config?.onToolbarAdd) {
      this.config.onToolbarAdd();
    } else {
      // Logic mặc định của Lib
      const lastRowIndexOnPage = this.pagedRowIndices.length - 1;
      this.addRow(Math.max(lastRowIndexOnPage, 0));
    }
  }

  onToolbarDelete(): void {
    // Nếu cha muốn tự xử lý việc xóa hàng loạt (đây là nơi xử lý "vấn đề lớn")
    if (this.config?.onToolbarDelete) {
      const selectedData = this.data.filter((_, idx) =>
        this.selectedIndices.has(idx),
      );
      this.config.onToolbarDelete(selectedData);
      return;
    }

    if (this.selectedIndices.size > 0) {
      this.deleteSelected();
      return;
    }

    if (this.expandedRowIndices.size > 0) {
      const indices = Array.from(this.expandedRowIndices).sort((a, b) => b - a);

      indices.forEach((i) => this.deleteRow(i));
      this.expandedRowIndices.clear();
    }
  }

  // set logic xóa các dòng cho checkbox
  selectedIndices: Set<number> = new Set();

  onCheckBoxChange(index: number, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.toggleRow(index, checked);
  }

  toggleRow(masterIndex: number, checked: boolean) {
    if (checked) {
      this.selectedIndices.add(masterIndex);
    } else {
      this.selectedIndices.delete(masterIndex);
    }
  }

  isSelected(masterIndex: number): boolean {
    return this.selectedIndices.has(masterIndex);
  }

  deleteSelected(): void {
    const indices = Array.from(this.selectedIndices).sort((a, b) => b - a);

    indices.forEach((index) => {
      this.remapExpandedIndicesAfterDelete(index);

      this.data.splice(index, 1);
      this.formArray.removeAt(index);
    });

    this.selectedIndices.clear();

    this.emitData();
    this.emitValidity();
  }

  private remapExpandedIndicesAfterDelete(deletedIndex: number): void {
    const newExpanded = new Set<number>();

    this.expandedRowIndices.forEach((index) => {
      if (index < deletedIndex) {
        newExpanded.add(index);
      } else if (index > deletedIndex) {
        newExpanded.add(index - 1);
      }
      // index === deletedIndex -> bỏ
    });

    this.expandedRowIndices = newExpanded;
  }

  onHover(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.scrollWidth > input.clientWidth) {
      input.title = input.value;
    } else {
      input.title = "";
    }
  }

  // Key format: "rowIndex_columnKey" -> ví dụ: "0_amtParamCode"
  private readonly cellOptionsMap = new Map<string, any[]>();
  private readonly loadingStates = new Set<string>(); // Để tránh gọi API trùng lặp

  // Hàm này ưu tiên lấy từ optionConfig (động), nếu không có thì lấy options (tĩnh)
  getCellOptions(
    col: ColumnsTbInput,
    rowIndex: number,
  ): Array<{ value: any; label: string }> {
    // 1. Nếu là options tĩnh, trả về luôn
    if (col.options) return col.options;

    // 2. Nếu không có loadOptions động, trả về mảng trống
    if (!col.loadOptions) return [];

    // Lấy giá trị TRỰC TIẾP từ Form để đảm bảo tính thời gian thực
    const rowGroup = this.formArray.at(rowIndex);
    const rowValue = rowGroup ? rowGroup.getRawValue() : this.data[rowIndex];

    // Tạo Cache Key dựa trên giá trị cột phụ thuộc (ví dụ: "amtParamCode_GOC")
    const dependValue = col.dependOn ? rowValue?.[col.dependOn] : "root";
    const cacheKey = `${col.key}_${dependValue}`;

    // 3. Nếu đã có dữ liệu trong Cache, trả về dữ liệu đó
    if (this.cellOptionsMap.has(cacheKey)) {
      return this.cellOptionsMap.get(cacheKey)!;
    }

    if (this.loadingStates.has(cacheKey) || (col.dependOn && !dependValue)) {
      return [];
    }

    // 3. BẮT ĐẦU NẠP
    const result = col.loadOptions(rowValue);

    if (isObservable(result)) {
      this.loadingStates.add(cacheKey);
      result.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
        next: (options) => {
          this.cellOptionsMap.set(cacheKey, options || []);
          this.loadingStates.delete(cacheKey);
          this.cdr.markForCheck(); // Cực kỳ quan trọng để UI vẽ lại Select
        },
        error: () => {
          this.loadingStates.delete(cacheKey);
        },
      });
    } else {
      // Trường hợp trả về mảng đồng bộ
      this.cellOptionsMap.set(cacheKey, result || []);
      return result || [];
    }

    return []; // Trả về mảng trống trong lúc chờ API
  }

  onSelect(e: Event, row: any, nameCode?: string, index?: number) {
    if (!nameCode || index === undefined) return;

    row[nameCode] = (e.target as HTMLSelectElement).value;

    this.changeSelect.emit({
      index,
      value: row[nameCode],
      row,
    });
  }

  changeInput() {
    this.inputChange.emit();
  }
}
