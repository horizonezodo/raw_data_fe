import {
  Component,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  TemplateRef,
  ViewChild,
  ViewEncapsulation,
  OnDestroy,
} from "@angular/core";
import { Subject, Subscription } from "rxjs";
import { debounceTime, distinctUntilChanged } from "rxjs/operators";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";
import { MatCheckboxModule } from "@angular/material/checkbox";
import { MatMenuModule } from "@angular/material/menu";
import { MatButtonModule } from "@angular/material/button";
import { BtnComponent } from "../btn/btn.component";
import {
  TxnTableColumn,
  TxnTableConfig,
  TxnTableHeaderButton,
  TxnTablePageChangeEvent,
} from "../../interfaces/txn-table.interface";

@Component({
  selector: "lib-txn-table",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatTooltipModule,
    MatCheckboxModule,
    MatMenuModule,
    MatButtonModule,
    BtnComponent,
  ],
  templateUrl: "./txn-table.component.html",
  styleUrl: "./txn-table.component.scss",
  encapsulation: ViewEncapsulation.None,
})
export class TxnTableComponent implements OnInit, OnChanges, OnDestroy {
  @Input() config: TxnTableConfig = {};
  @Input() columns: TxnTableColumn[] = [];
  @Input() data: any[] = [];
  @Input() totalRecords: number = 0;
  @Input() headerButtons: TxnTableHeaderButton[] = [];
  @Input() actionsTemplate?: TemplateRef<any>;
  @Input() cellTemplates?: Record<string, TemplateRef<any>>;
  @ViewChild("columnMenu") columnMenu?: any;

  @Output() pageChange = new EventEmitter<TxnTablePageChangeEvent>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() exportExcel = new EventEmitter<void>();
  @Output() columnToggle = new EventEmitter<string>();
  @Output() rowDoubleClick = new EventEmitter<any>();

  private searchSubject = new Subject<string>();
  private searchSubscription?: Subscription;

  keywordSearch = "";
  pageSize = 10;
  pageIndex = 0;
  selectedItems: Record<string, boolean> = {};
  openActionMenu?: string;
  internalPageSizeOptions: number[] = [10, 20, 50, 100];

  Math = Math;

  private get rowIdentifierKey(): string {
    return this.config.rowIdentifierKey ?? "code";
  }

  get showActionsColumn(): boolean {
    return this.config.showActions === true && !!this.getActionsTemplate();
  }

  get actionsColumn(): TxnTableColumn {
    const defaultCol: TxnTableColumn = {
      key: "actions",
      label: "",
      visible: true,
      align: "right",
      width: "60px",
      minWidth: "60px",
    };
    return this.config.actionsColumn
      ? { ...defaultCol, ...this.config.actionsColumn }
      : defaultCol;
  }

  ngOnInit() {
    this.pageSize = this.config.defaultPageSize || 10;
    this.updatePageSizeOptions();

    this.searchSubscription = this.searchSubject
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe((searchText) => {
        this.pageIndex = 0;
        this.searchChange.emit(searchText);
      });
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes["config"] || changes["totalRecords"]) {
      this.updatePageSizeOptions();
    }
    if (changes["config"] && this.config.defaultPageSize) {
      this.pageSize = this.config.defaultPageSize;
    }
    if (changes["data"]) {
      // Reset selection when data changes
      this.selectedItems = {};
    }
  }

  ngOnDestroy() {
    this.searchSubscription?.unsubscribe();
  }

  private updatePageSizeOptions(): void {
    const options = this.config.pageSizeOptions || [10, 20, 50, 100];
    if (this.totalRecords > 0 && !options.includes(this.totalRecords)) {
      this.internalPageSizeOptions = [...options, this.totalRecords].sort(
        (a, b) => a - b,
      );
    } else {
      this.internalPageSizeOptions = [...options];
    }
  }

  isColumnDisplayed(key: string): boolean {
    if (key === "check") return this.config.showSelection !== false;
    if (key === "tt") return this.config.showRowNumber !== false;
    if (key === "actions") return this.showActionsColumn;
    const column = this.columns.find((c) => c.key === key);
    return column?.visible !== false;
  }

  get visibleColumnsCount(): number {
    let count = this.columns.filter((c) =>
      this.isColumnDisplayed(c.key),
    ).length;
    if (this.config.showSelection !== false) count++;
    if (this.config.showRowNumber !== false) count++;
    if (this.showActionsColumn) count++;
    return count;
  }

  toggleColumn(key: string): void {
    if (key === "check" || key === "tt") {
      return; // always visible, not toggleable
    }
    if (key === this.actionsColumn.key) {
      return; // actions column controlled by config.showActions
    }
    const column = this.columns.find((c) => c.key === key);
    if (column) {
      column.visible = !column.visible;
      this.columnToggle.emit(key);
    }
  }

  toggleAllSelection(checked: boolean): void {
    if (checked) {
      const next: Record<string, boolean> = {};
      for (const item of this.data) {
        if (!this.isRowSelectionVisible(item)) {
          continue;
        }
        const identifier = this.getItemIdentifier(item);
        if (identifier) {
          next[identifier] = true;
        }
      }
      this.selectedItems = next;
    } else {
      this.selectedItems = {};
    }
    this.emitSelectionChange();
  }

  toggleItemSelection(item: any, checked: boolean): void {
    const identifier = this.getItemIdentifier(item);
    if (identifier) {
      this.selectedItems = { ...this.selectedItems, [identifier]: checked };
      this.emitSelectionChange();
    }
  }

  isSelected(item: any): boolean {
    const identifier = this.getItemIdentifier(item);
    return identifier ? !!this.selectedItems[identifier] : false;
  }

  get allSelected(): boolean {
    const selectableData = this.data.filter((item) =>
      this.isRowSelectionVisible(item),
    );
    return (
      selectableData.length > 0 &&
      selectableData.every((item) => {
        const identifier = this.getItemIdentifier(item);
        return identifier ? this.selectedItems[identifier] : false;
      })
    );
  }

  get someSelected(): boolean {
    const selectedCount = this.data.filter((item) => {
      if (!this.isRowSelectionVisible(item)) {
        return false;
      }
      const identifier = this.getItemIdentifier(item);
      return identifier ? this.selectedItems[identifier] : false;
    }).length;
    return selectedCount > 0 && !this.allSelected;
  }

  onRowDoubleClick(row: any): void {
    this.rowDoubleClick.emit(row);
  }

  onPageIndexChange(index: number): void {
    const lastPageIndex = Math.max(this.totalPages() - 1, 0);
    this.pageIndex = Math.min(Math.max(index, 0), lastPageIndex);
    this.emitPageChange();
  }

  onPageSizeChange(size: number): void {
    const parsed = Number(size) || this.pageSize;
    this.pageSize = parsed;
    this.pageIndex = 0;
    this.emitPageChange();
  }

  onViewAll(): void {
    this.pageIndex = 0;
    if (this.totalRecords > 0) {
      this.pageSize = this.totalRecords;
      this.updatePageSizeOptions();
    }
    this.emitPageChange();
  }

  totalPages(): number {
    return this.pageSize > 0 ? Math.ceil(this.totalRecords / this.pageSize) : 0;
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.keywordSearch = input.value ?? "";
    this.searchSubject.next(this.keywordSearch);
  }

  clearSearch(): void {
    this.keywordSearch = "";
    this.searchSubject.next(this.keywordSearch);
  }

  onExportExcel(): void {
    this.exportExcel.emit();
  }

  isButtonVisible(button: TxnTableHeaderButton): boolean {
    return button.visible !== false;
  }

  isButtonDisabled(button: TxnTableHeaderButton): boolean {
    return !!button.disabled;
  }

  onHeaderButtonClick(button: TxnTableHeaderButton, event?: Event): void {
    button.onClick?.(event);
  }

  getCellValue(row: any, col: TxnTableColumn): any {
    return row[col.key] ?? "";
  }

  getCellTemplate(col: TxnTableColumn): TemplateRef<any> | null {
    if (!this.cellTemplates) {
      return null;
    }

    // Ưu tiên dùng cellTemplate nếu có, nếu không thì dùng key trực tiếp
    const templateName = col.cellTemplate || col.key;

    return this.cellTemplates[templateName] || null;
  }

  getActionsTemplate(): TemplateRef<any> | null {
    if (this.actionsTemplate) return this.actionsTemplate;
    if (!this.cellTemplates) return null;
    return this.cellTemplates["actions"] || null;
  }

  toggleActionMenu(item: any): void {
    const identifier = this.getItemIdentifier(item);
    this.openActionMenu =
      this.openActionMenu === identifier ? undefined : identifier;
  }

  @HostListener("document:click", ["$event"])
  handleDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const actionMenu = target.closest(".action-menu");
    if (!actionMenu) {
      this.openActionMenu = undefined;
    }
  }

  private getItemIdentifier(item: any): string | undefined {
    return item[this.rowIdentifierKey] || item.id || undefined;
  }

  isRowSelectionVisible(row: any): boolean {
    if (!this.config.selectionVisibleField) {
      return true;
    }
    return !!row[this.config.selectionVisibleField];
  }

  private emitPageChange(): void {
    this.pageChange.emit({
      pageIndex: this.pageIndex,
      pageSize: this.pageSize,
    });
  }

  private emitSelectionChange(): void {
    const selected = this.data.filter((item) => {
      const identifier = this.getItemIdentifier(item);
      return identifier ? this.selectedItems[identifier] : false;
    });
    this.selectionChange.emit(selected);
  }

  getColumnClass(col: TxnTableColumn): string {
    const classes: string[] = [];
    if (col.headerClass) {
      classes.push(col.headerClass);
    }
    if (col.align) {
      classes.push(`text-${col.align}`);
    }
    return classes.join(" ");
  }

  getCellClass(col: TxnTableColumn): string {
    const classes: string[] = [];
    if (col.cellClass) {
      classes.push(col.cellClass);
    }
    if (col.align) {
      classes.push(`text-${col.align}`);
    }
    return classes.join(" ");
  }
}
