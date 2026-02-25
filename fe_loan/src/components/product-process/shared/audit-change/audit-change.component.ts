import { AuditEntry } from '@/interfaces/audit-data.interface';
import { TaskAuditDto } from '@/interfaces/product-process.interface';
import { AuditService } from '@/services/audit-service.service';
import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { ColumnsTbfeConfig, TbFeComponent, TbfeConfig } from '@epas/core';

@Component({
  selector: 'app-product-audit-change',
  imports: [
    CommonModule,
    TbFeComponent
  ],
  templateUrl: './audit-change.component.html',
})
export class ProductAuditChangeComponent implements OnInit, OnChanges {
  @Input() dataAuditBe: TaskAuditDto[] = [];
  @Input() refreshTrigger?: number;

  private readonly auditService = inject(AuditService);
  dataTable: TaskAuditDto[] = [];
  isLoading: boolean = false;

  tbConfig: TbfeConfig = {
    select: false,
    sort: true,
    paginator: true,
    downloadExcel: false,
    viewColumn: true,
    search: true,
    stt: true,
    emitOnSortChange: true,
    add: false,
    selectedOne: false,
    showHeader: true,
    showTotalRecord: false,
  };

  columns: ColumnsTbfeConfig[] = [
    { key: 'fieldName', label: 'Tên trường' },
    { key: 'oldValue', label: 'Giá trị cũ', tooltip: true },
    { key: 'newValue', label: 'Giá trị mới', tooltip: true },
    { key: 'action', label: 'Loại điều chỉnh' },
  ];

  ngOnInit(): void {
    this.updateDataTable();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dataAuditBe'] || changes['refreshTrigger']) {
      this.updateDataTable();
    }
  }

  updateDataTable(): void {
    this.dataTable = this.mergeTaskAudit(this.dataAuditBe, this.auditService.getAll());
  }

  mergeTaskAudit(
    existing: TaskAuditDto[],
    audits: AuditEntry[]
  ): TaskAuditDto[] {
    const converted: TaskAuditDto[] = audits.map(a => ({
      fieldName: a.label,
      oldValue: a.oldValue,
      newValue: a.newValue,
      action: a.type
    }));

    return [...existing, ...converted];
  }
}
