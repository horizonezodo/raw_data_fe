import { Component, Input, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { TbFeComponent } from "../tb-fe/tb-fe.component";
import {
  TbfeConfig,
  ColumnsTbfeConfig,
} from "../../interfaces/tb-fe.interface";
import { AuditDto } from "../../interfaces/task-audit.interface";
import { FieldNameMap, ValueResolverMap } from "../../utils/task-audit.utils";

@Component({
  selector: "lib-task-audit",
  imports: [TbFeComponent],
  templateUrl: "./task-audit.html",
  styleUrl: "./task-audit.scss",
})
export class TaskAuditComponent {
  private readonly route = inject(ActivatedRoute);
  private _taskAudits: (AuditDto & { actionType?: string })[] = [];
  private _fieldNameMap: FieldNameMap = {};
  private _valueResolverMap: ValueResolverMap = {};
  private _rawTaskAudits: AuditDto[] = [];

  @Input() set taskAudits(value: AuditDto[]) {
    this._rawTaskAudits = value || [];
    this.processTaskAudits();
  }
  get taskAudits(): (AuditDto & { actionType?: string })[] {
    return this._taskAudits;
  }

  @Input() set fieldNameMap(value: FieldNameMap) {
    this._fieldNameMap = value || {};
    this.processTaskAudits();
  }

  @Input() set valueResolverMap(value: ValueResolverMap) {
    this._valueResolverMap = value || {};
    this.processTaskAudits();
  }

  @Input() isLoading = false;

  /**
   * Process raw taskAudits and format display values using fieldNameMap
   */
  private processTaskAudits(): void {
    this._taskAudits = this._rawTaskAudits.map((audit) => {
      // Extract parent key for array fields: relations[0] -> relations
      const parentKeyMatch = audit.fieldCode?.match(/^(.+)\[\d+\]$/);
      const parentKey = parentKeyMatch ? parentKeyMatch[1] : "";

      const oldDisplayValue =
        audit.oldDisplayValue ?? this.formatValue(audit.oldValue, parentKey);
      const newDisplayValue =
        audit.newDisplayValue ?? this.formatValue(audit.newValue, parentKey);

      // Determine action type based on display values
      let actionType = "Chỉnh sửa thông tin";
      const isOldEmpty = !oldDisplayValue || oldDisplayValue.trim() === "";
      const isNewEmpty = !newDisplayValue || newDisplayValue.trim() === "";

      if (isOldEmpty && !isNewEmpty) {
        actionType = "Thêm thông tin";
      } else if (!isOldEmpty && isNewEmpty) {
        actionType = "Xóa thông tin";
      }

      return {
        ...audit,
        fieldName: audit.fieldName?.replace(/\s\[\d+\]$/, ""),
        oldDisplayValue,
        newDisplayValue,
        actionType,
      };
    });
  }

  /**
   * Format value for display - converts objects to readable strings
   */
  private formatValue(value: any, parentKey: string = ""): string {
    if (value === null || value === undefined) {
      return "";
    }
    if (typeof value === "object") {
      return this.objectToDisplayString(value, parentKey);
    }
    return String(value);
  }

  /**
   * Convert object to display string using fieldNameMap for key labels
   * Format: "Label: value\nLabel2: value2"
   */
  private objectToDisplayString(obj: any, parentKey: string): string {
    if (!obj || typeof obj !== "object") {
      return String(obj || "");
    }
    return Object.entries(obj)
      .filter(([, v]) => v !== null && v !== undefined && v !== "")
      .map(([key, value]) => {
        // Try to find display name in fieldNameMap
        // Pattern: parentKey[].fieldKey (e.g., "relations[].relatedCustomerName")
        const arrayFieldPattern = parentKey ? `${parentKey}[].${key}` : "";
        const displayName =
          (arrayFieldPattern ? this._fieldNameMap[arrayFieldPattern] : null) ||
          this._fieldNameMap[key] ||
          key;
        // Resolve value using resolver map
        const resolverKey = arrayFieldPattern || `${parentKey}.${key}`;
        const resolvedValue = this.resolveValue(resolverKey, value);
        return `${displayName}: ${resolvedValue}`;
      })
      .join("\n");
  }

  /**
   * Resolve a value to its display name using the valueResolverMap.
   * Falls back to the raw value if no resolver is found.
   */
  private resolveValue(fieldPath: string, value: any): any {
    if (value === null || value === undefined || value === "") {
      return "";
    }

    // Try exact field path first
    if (this._valueResolverMap[fieldPath]) {
      return this._valueResolverMap[fieldPath](value) || value;
    }

    // Try just the field name (last segment after dot)
    const fieldName = fieldPath.includes(".")
      ? fieldPath.split(".").pop()!
      : fieldPath;
    if (fieldName !== fieldPath && this._valueResolverMap[fieldName]) {
      return this._valueResolverMap[fieldName](value) || value;
    }

    return value;
  }

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: true,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
    showHeader: true,
    showTotalRecord: true,
  };

  get customHeightTable(): string {
    const layout = this.route.snapshot.queryParamMap.get("layout");
    const offset = layout === "false" ? "234px" : "355px";
    return `calc(100vh - ${offset})`;
  }

  columns: ColumnsTbfeConfig[] = [
    { key: "fieldName", label: "Tên trường" },
    { key: "oldDisplayValue", label: "Giá trị cũ", type: "text" },
    { key: "newDisplayValue", label: "Giá trị mới", type: "text" },
    { key: "actionType", label: "Loại điều chỉnh", type: "text" },
  ];
}
