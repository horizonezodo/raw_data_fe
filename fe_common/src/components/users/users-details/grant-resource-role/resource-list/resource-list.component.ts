import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { ReplaySubject } from 'rxjs';
import { AddResourceComponent } from '../add-resource/add-resource.component';
import {
  ActionTbfeConfig,
  ColumnsTbfeConfig,
  MODAL_SIZE,
  TbFeComponent,
  TbfeConfig,
} from '@epas/core';
import { Resource, ResourceType } from '@/interfaces/resource.interface';

@Component({
  selector: 'app-resource-list',
  imports: [TbFeComponent],
  templateUrl: './resource-list.component.html',
  styleUrls: ['./resource-list.component.scss'],
})
export class ResourceListComponent implements OnChanges, OnDestroy {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialog = inject(MatDialog);
  private readonly fb = inject(FormBuilder);

  dataTable: Resource[] = [];
  tmpData: Resource[] = [];
  pageSize = 10;
  currentPage = 0;
  totalItems = 0;
  @Input() isLoading = false;
  keywordSearch = '';
  lstRemoved: Resource[] = [];
  selectedRows: Resource[] = [];
  // Track last selection per resource type to avoid selection-change loops
  selectedCodesMap: Map<string, Set<string>> = new Map<string, Set<string>>();
  private isProcessingSelection = false;

  @Input() lstInputResource: Resource[] = [];
  @Input() resourceType: ResourceType | null = null;
  @Input() resourceArray!: FormArray;
  @Input() id!: string;
  @Output() lstResource = new EventEmitter<Resource[]>();
  @Input() isView = false;
  private readonly destroyed$ = new ReplaySubject<boolean>(1);

  get tbConfig(): TbfeConfig {
    return {
      select: true,
      sort: true,
      paginator: true,
      downloadExcel: false,
      viewColumn: false,
      search: true,
      stt: true,
      emitOnSortChange: false,
      showHeader: true,
      // nameFieldChecked: 'check',
    };
  }
  preSelectedField = 'check';

  /** Ngày hệ thống dạng YYYY-MM-DD (mặc định cho Ngày hiệu lực khi thêm mới) */
  private getTodayStr(): string {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  columns: ColumnsTbfeConfig[] = [
    { key: 'resourceCode', label: 'Mã tài nguyên' },
    { key: 'resourceName', label: 'Tên loại tài nguyên' },
    { key: 'resourceDesc', label: 'Mô tả' },
    { key: 'effectiveDate', label: 'Ngày hiệu lực', type: 'input', typeInput: 'date' },
    { key: 'expiryDate', label: 'Ngày hết hiệu lực', type: 'input', typeInput: 'date' }, 
  ];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['resourceType']?.currentValue) {
      this.resourceType = changes['resourceType'].currentValue;
      if (!this.resourceType) {
        return;
      }
      this.dataTable = [...this.lstInputResource];
      this.tmpData = [...this.lstInputResource];
      this.totalItems = this.dataTable.length;
      this.syncControlsFromInput();
    } else if (changes['lstInputResource']) {
      this.dataTable = [...this.lstInputResource];
      this.tmpData = [...this.lstInputResource];
      this.totalItems = this.dataTable.length;
      this.syncControlsFromInput();
    }
  }

  ngOnDestroy() {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }
  // onSearchChanged(event: SearchChangedEvent) {
  //   const keyword = event.searchTerm || '';
  //   if (keyword === '') {
  //     this.dataTable = this.tmpData;
  //     this.totalItems = this.tmpData.length;
  //   } else {
  //     const filteredData = this.tmpData.filter((resource) => {
  //       const resourceId = resource.resourceCode?.toLowerCase() || '';
  //       const resourceName = resource.resourceName?.toLowerCase() || '';
  //       const resourceDesc = resource.resourceDesc?.toLowerCase() || '';
  //       return (
  //         resourceId.includes(keyword.toLowerCase()) ||
  //         resourceName.includes(keyword.toLowerCase()) ||
  //         resourceDesc.includes(keyword.toLowerCase())
  //       );
  //     });
  //     this.dataTable = filteredData;
  //     this.totalItems = filteredData.length;
  //   }
  //   this.currentPage = 0;
  //   this.cdr.detectChanges();
  // }

  onInputChange(): void {
    const resourceTypeCode = this.resourceType?.resourceTypeCode;
    if (!resourceTypeCode || !this.resourceArray) return;
    const controls = this.resourceArray.controls as FormGroup[];
    for (const ctrl of controls) {
      if (ctrl.value?.key !== resourceTypeCode) continue;
      const row = this.dataTable.find((r) => r.resourceCode === ctrl.value.value?.resourceCode);
      if (row) {
        ctrl.patchValue({ value: { ...ctrl.value.value, effectiveDate: row.effectiveDate, expiryDate: row.expiryDate } });
      }
    }
  }

  onSelectedChange(rows: unknown[]) {
    if (this.isProcessingSelection || !this.resourceType) {
      return;
    }

    this.isProcessingSelection = true;

    try {
      // Parse selected rows
      const selectedResources = (rows || []).filter(
        (item): item is Resource => !!(item as Resource)?.resourceCode,
      );
      this.selectedRows = selectedResources;

      const resourceTypeCode = this.resourceType.resourceTypeCode;
      const selectedCodes = new Set(selectedResources.map((r) => r.resourceCode));

      // Get existing resource codes for this resource type from resourceArray
      const existingCodes = new Set<string>();
      const existingControls: Array<{ index: number; resourceCode: string }> = [];

      const controls = this.resourceArray.controls as FormGroup[];
      for (const [index, ctrl] of controls.entries()) {
        if (ctrl.value.key === resourceTypeCode) {
          const code = ctrl.value.value.resourceCode;
          existingCodes.add(code);
          existingControls.push({ index, resourceCode: code });
        }
      }

      // Find codes to add (selected but not existing)
      const codesToAdd = selectedResources.filter(
        (resource) => !existingCodes.has(resource.resourceCode),
      );

      // Find codes to remove (existing but not selected)
      const codesToRemove = existingControls.filter(
        (control) => !selectedCodes.has(control.resourceCode),
      );

      // Add new resources - EFFECTIVE_DATE bắt buộc, mặc định ngày hệ thống; EXPIRY_DATE không bắt buộc
      for (const resource of codesToAdd) {
        if (!resource.effectiveDate) {
          resource.effectiveDate = this.getTodayStr();
        }
        this.resourceArray.push(
          this.fb.group({
            key: [resourceTypeCode],
            value: [resource],
          }),
        );
      }

      // Remove unselected resources (remove from end to avoid index shifting)
      const sortedCodesToRemove = [...codesToRemove];
      sortedCodesToRemove.sort((a, b) => b.index - a.index);
      for (const control of sortedCodesToRemove) {
        this.resourceArray.removeAt(control.index);
      }

      // Update UI state (mutate to avoid recreating table + scroll jump)
      for (const item of this.dataTable) {
        item.check = selectedCodes.has(item.resourceCode);
      }
      this.tmpData = this.dataTable;
      this.totalItems = this.dataTable.length;

      // Store selection state to avoid reprocessing
      this.selectedCodesMap.set(resourceTypeCode, selectedCodes);

      this.lstResource.emit(this.dataTable);
      this.cdr.detectChanges();
    } finally {
      this.isProcessingSelection = false;
    }
  }

  private syncControlsFromInput() {
    const resourceType = this.resourceType;
    if (!resourceType) {
      return;
    }
    // ensure form array reflects pre-selected rows when switching back
    this.removeResourceTypeControls(resourceType.resourceTypeCode);
    for (const item of this.dataTable) {
      if (item.check === true) {
        this.resourceArray.push(
          this.fb.group({
            key: [resourceType.resourceTypeCode],
            value: [item],
          }),
        );
      }
    }
  }

  private removeResourceTypeControls(resourceTypeCode: string) {
    if (!resourceTypeCode) {
      return;
    }
    const indexesToRemove: number[] = [];
    const controls = this.resourceArray.controls as FormGroup[];
    for (const [idx, ctrl] of controls.entries()) {
      if (ctrl.value.key === resourceTypeCode) {
        indexesToRemove.push(idx);
      }
    }
    const reversedIndexes = [...indexesToRemove];
    reversedIndexes.reverse();
    for (const idx of reversedIndexes) {
      this.resourceArray.removeAt(idx);
    }
  }

  unAssign(resources: Resource[]) {
    this.dataTable = this.dataTable.filter((resource) => {
      if (resources.includes(resource)) {
        this.lstRemoved.push(resource);
        return false;
      }
      return true;
    });

    for (const resToRemove of resources) {
      const index = this.resourceArray.controls.findIndex((ctrl) => {
        return ctrl.value.value.resourceCode === resToRemove.resourceCode;
      });
      if (index !== -1) {
        this.resourceArray.removeAt(index);
      }
    }
    this.lstResource.emit(this.dataTable);
    this.cdr.detectChanges();
  }

  openModal() {
    const resourceType = this.resourceType;
    if (!resourceType) {
      return;
    }
    const dialogRef = this.dialog.open(AddResourceComponent, {
      data: {
        selectedResource: this.dataTable,
        removedResource: this.lstRemoved.filter(
          (item) => item.resourceTypeCode === resourceType.resourceTypeCode,
        ),
        resourceTypeId: resourceType.id,
        resourceType,
      },
      ...MODAL_SIZE.MEDIUM,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: Resource[] | undefined) => {
        if (res?.length) {
          for (const r of res) {
            if (!r.effectiveDate) r.effectiveDate = this.getTodayStr();
          }
          this.dataTable = [...this.dataTable, ...res];
          this.lstResource.emit(this.dataTable);
          this.cdr.detectChanges();
        }
      },
    });
  }
}
