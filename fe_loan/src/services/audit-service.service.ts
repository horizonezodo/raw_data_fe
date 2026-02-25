import { AuditEntry } from '@/interfaces/audit-data.interface';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private audits: AuditEntry[] = [];

  add(entry: AuditEntry): void {
    this.removeIfReverted(entry);
    this.audits.push(entry);
  }

  getAll(): AuditEntry[] {
    return [...this.audits];
  }

  clear(): void {
    this.audits = [];
  }

  private removeIfReverted(entry: AuditEntry): void {
    this.audits = this.audits.filter(
      a =>
        !(
          a.scope === entry.scope &&
          a.key === entry.key &&
          a.field === entry.field
        )
    );
  }
  removeByKeyPrefix(keyPrefix: string): void {
    this.audits = this.audits.filter(
      a => !a.key.startsWith(keyPrefix)
    );
  }

}


export abstract class BaseAuditState<T> {
  protected original = new Map<string, T>();

  setOriginal(key: string, value: T): void {
    this.original.set(key, structuredClone(value));
  }

  getOriginal(key: string): T | undefined {
    return this.original.get(key);
  }
}


// form-audit.service.ts
@Injectable({ providedIn: 'root' })
export class FormAuditService extends BaseAuditState<any> {
  constructor(private readonly audit: AuditService) {
    super();
  }

  auditChange(
    field: string,
    label: string,
    newValue: any,
    type: string
  ): void {
    const original = this.getOriginal('FORM');
    if (!original) return;

    const oldValue = original[field];
    if (oldValue === undefined || oldValue === null) return;
    const hasChanged = JSON.stringify(oldValue) !== JSON.stringify(newValue);
    if (!hasChanged) return;

    this.audit.add({
      scope: 'FORM',
      key: 'FORM',
      field,
      label,
      oldValue,
      newValue,
      changedAt: new Date().toISOString(),
      type
    });
  }
}


// table-audit.service.ts
@Injectable({ providedIn: 'root' })
export class TableAuditService extends BaseAuditState<any> {
  constructor(private readonly audit: AuditService) {
    super();
  }

  auditChange(
    rowKey: string,      // ví dụ: "0-2"
    field: string,
    label: string,
    newValue: any,
    type: string
  ): void {
    const originalRow = this.getOriginal(rowKey);
    if (!originalRow) return;

    const oldValue = originalRow[field];

    // Skip audit if oldValue doesn't exist (field wasn't in original data)
    if (oldValue === undefined || oldValue === null) return;

    // Skip audit if value hasn't changed
    // Use JSON.stringify for deep comparison of objects/arrays
    const hasChanged = JSON.stringify(oldValue) !== JSON.stringify(newValue);
    if (!hasChanged) return;

    this.audit.add({
      scope: 'TABLE',
      key: rowKey,
      field,
      label,
      oldValue,
      newValue,
      changedAt: new Date().toISOString(),
      type
    });
  }
}

