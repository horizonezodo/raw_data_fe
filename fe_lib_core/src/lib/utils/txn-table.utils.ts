import { TemplateRef } from "@angular/core";
import { TxnTableColumn } from "./../interfaces/txn-table.interface";

/**
 * Utility function để tự động map cell templates từ ViewChild properties
 * Quy ước:
 * - @ViewChild('key') -> property name = key + 'Template'
 * - Tự động tìm template từ column key trực tiếp (ví dụ: key 'info' -> tìm 'info')
 * - Nếu có cellTemplate trong column, ưu tiên dùng cellTemplate
 *
 * @param component - Component instance chứa ViewChild template properties
 * @param columns - Danh sách columns (tự động tìm template từ key nếu không có cellTemplate)
 * @returns Record mapping template name -> TemplateRef
 *
 * @example
 * ```typescript
 * @ViewChild('info') infoTemplate?: TemplateRef<any>;
 * @ViewChild('sla') slaTemplate?: TemplateRef<any>;
 *
 * txnTableColumns = [
 *   { key: 'info' }, // Tự động tìm 'info'
 *   { key: 'sla' }   // Tự động tìm 'sla'
 * ];
 *
 * ngAfterViewInit() {
 *   this.cellTemplates = autoMapCellTemplates(this, this.txnTableColumns);
 * }
 * ```
 */
export function autoMapCellTemplates(
  component: any,
  columns: TxnTableColumn[]
): Record<string, TemplateRef<any>> {
  const templates: Record<string, TemplateRef<any>> = {};

  for (const col of columns) {
    // Ưu tiên dùng cellTemplate nếu có, nếu không thì dùng key trực tiếp
    const templateName = col.cellTemplate || col.key;

    // Tìm ViewChild property: templateName + 'Template'
    const templateProperty = templateName + "Template";
    const template = component[templateProperty] as
      | TemplateRef<any>
      | undefined;

    if (template) {
      templates[templateName] = template;
    }
  }
  return templates;
}
