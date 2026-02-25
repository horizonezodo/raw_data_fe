import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { GeneralInfoComponent } from '@/components/account-entry/general-info/general-info.component';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  ExportExcelRequest,
  LayoutSidebarDynamicComponent,
  MenuTreeSelectComponent,
  MenuTreeSelection,
  MenuTreeSelectNode,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Organization } from '@/interfaces/organization.interface';
import { AccountEntry, AccountEntrySearch, AccountProcess } from '@/interfaces/account-entry.interface';
import { AccountEntryService } from '@/services/account-entry.service';
import { OrganizationService } from '@/services/organization.service';
import { BusModuleService } from '@/services/bus-module.service';

@Component({
  selector: 'app-account-entry',
  imports: [
    TitleFlexComponent,
    TbBeComponent,
    BtnComponent,
    FormsModule,
    ReactiveFormsModule,
    LayoutSidebarDynamicComponent,
    MenuTreeSelectComponent,
  ],
  templateUrl: './account-entry.component.html',
  styleUrls: [],
  standalone: true,
})
export class AccountEntryComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly accountEntryService = inject(AccountEntryService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly toastService = inject(ToastService);
  private readonly organizationService = inject(OrganizationService);
  private readonly busModuleService = inject(BusModuleService);
  title = 'Danh mục kế toán';
  subtitle = 'Định nghĩa bút toán';
  pageIndex = 0;
  pageSize = 10;
  searchTerm = '';
  totalElements = 0;
  lstOrganization: Organization[] = [];
  isLoading = true;
  tableData: AccountEntry[] = [];
  orgCodeSelect = '';
  dataSearch: AccountEntrySearch = {
    keyword: '',
    orgCode: '',
    filters: [],
  };
  menuTreeData: MenuTreeSelectNode[] = [];
  menuTreeSelectionData: any;

  tbConfig: TbbeConfig = {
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
  };

  columns: ColumnsTbbeConfig[] = [
    { key: 'orgName', label: 'Chi nhánh' },
    { key: 'moduleName', label: 'Mã phân hệ' },
    { key: 'processTypeCode', label: 'Mã nghiệp vụ' },
    { key: 'processTypeName', label: 'Tên nghiệp vụ' },
    { key: 'isActiveText', label: 'Trạng thái' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: AccountProcess) => this.openModal(row, Action.EDIT),
    },
    {
      type: 'delete',
      onClick: (row: AccountProcess) => this.openConfirmDelete(row),
    },
  ];

  constructor() {}

  ngOnInit(): void {
    this.getAllOrganization();
    this.loadTree();
  }

  loadTree() {
    this.busModuleService.getFilterTree().subscribe({
      next: (res) => {
        this.menuTreeData = res.map((item: any) => ({
          name: item.moduleName,
          code: item.moduleCode,
          expanded: true,
          uniqueKey: item.moduleCode,
          children: item.processTypes.map((group: any) => ({
            name: group.processTypeName,
            code: group.processTypeCode,
            expanded: true,
            uniqueKey: `${item.moduleCode}:${group.processTypeCode}`,
            parentCode: item.moduleCode,
          })),
        }));
        this.menuTreeSelectionData = this.buildSelectionFromTreeData(this.menuTreeData);
        this.cdr.detectChanges();
      },
    });
  }

  private buildSelectionFromTreeData(
    nodes: MenuTreeSelectNode[],
  ): { moduleCode: string; listProcessTypeCode: string[] }[] {
    return nodes.map((node) => ({
      moduleCode: node.code,
      listProcessTypeCode: node.children?.map((child) => child.code) ?? [],
    }));
  }

  onSelectionChange(selection: MenuTreeSelection[]) {
    if (!selection || selection.length === 0) {
      this.menuTreeSelectionData = [];
      return;
    }
    this.menuTreeSelectionData = this.transformSelectionToMenuTreeData(selection);
    this.getData();
  }

  private transformSelectionToMenuTreeData(
    selection: MenuTreeSelection[],
  ): { moduleCode: string; listProcessTypeCode: string[] }[] {
    const selectionMap: { [key: string]: Set<string> } = {};
    for (const node of selection) {
      if (node.parentCode) {
        if (!selectionMap[node.parentCode]) {
          selectionMap[node.parentCode] = new Set();
        }
        selectionMap[node.parentCode].add(node.code);
      } else {
        const childCodes =
          node.selectedChildCodes && node.selectedChildCodes.length > 0
            ? node.selectedChildCodes
            : this.getChildCodesByParentCode(node.code);
        selectionMap[node.code] = new Set(childCodes);
      }
    }

    return Object.entries(selectionMap).map(([moduleCode, listProcessTypeCodeSet]) => ({
      moduleCode,
      listProcessTypeCode: Array.from(listProcessTypeCodeSet),
    }));
  }

  private getChildCodesByParentCode(code: string): string[] {
    const node = this.findNodeByCode(code, this.menuTreeData);
    return node?.children?.map((child) => child.code) ?? [];
  }

  private findNodeByCode(
    code: string,
    nodes: MenuTreeSelectNode[],
  ): MenuTreeSelectNode | undefined {
    for (const node of nodes) {
      if (node.code === code) {
        return node;
      }
      if (node.children?.length) {
        const found = this.findNodeByCode(code, node.children);
        if (found) {
          return found;
        }
      }
    }

    return undefined;
  }

  getData() {
    this.isLoading = true;

    const pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.dataSearch.keyword = this.searchTerm;
    this.dataSearch.orgCode = this.orgCodeSelect;
    if (this.menuTreeSelectionData) {
      this.dataSearch.filters = this.menuTreeSelectionData.map(
        (item: { moduleCode: any; listProcessTypeCode: any[] }) => ({
          moduleCode: item.moduleCode,
          processTypeCode: item.listProcessTypeCode,
        }),
      );
    }
    this.accountEntryService.search(this.dataSearch, pageable).subscribe({
      next: (res: any) => {
        this.tableData = res.data.content.map((item: any) => ({
          ...item,
          isActiveText: item.isActive === 1 ? 'Hiệu lực' : 'Hết hiệu lực',
        }));
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.toastService.showError('Lấy danh sách thất bại!');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  onAdd() {
    this.openModal(null, Action.ADD);
  }

  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;
    this.searchTerm = dataSearch.searchTerm;
    this.getData();
  }

  onSearchOrgCode($event: Event) {
    const select = $event.target as HTMLSelectElement;
    this.orgCodeSelect = select.value;
    this.getData();
  }

  onView(row: any) {
    this.openModal(row, Action.VIEW);
  }

  openModal(data?: any, action?: string) {
    const dialogRef = this.dialog.open(GeneralInfoComponent, {
      data: { data, action: action },
      ...MODAL_SIZE.FULL_SCREEN,
      autoFocus: false,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.pageIndex = 0;
          this.getData();
        }
      },
    });
  }

  openConfirmDelete(row: AccountProcess) {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      ...MODAL_SIZE.XS,
    });
    dialogRef.afterClosed().subscribe({
      next: (res: any) => {
        if (res) {
          this.deleteItem(row.processTypeCode, row.orgCode);
        }
      },
    });
  }

  getAllOrganization() {
    this.organizationService.getAllOrganization().subscribe({
      next: (res: any) => {
        this.lstOrganization = res;
      },
      error: () => {
        this.toastService.showError('Lấy danh sách tổ chức thất bại!');
      },
    });
  }

  deleteItem(processTypeCode: string, orgCode: string): void {
    const pageable = {
      page: this.pageIndex,
      size: this.pageSize,
    };
    this.accountEntryService.delete(processTypeCode, orgCode, pageable).subscribe({
      next: () => {
        this.pageIndex = 0;
        this.pageSize = 10;
        this.getData();
        this.toastService.showSuccess('Xóa thành công!', 'Thành công');
      },
      error: () => {
        this.toastService.showError('Xóa thất bại!');
      },
    });
  }

  downloadExcel(event: boolean) {
    if (event) {
      const exportRequest: ExportExcelRequest = {
        labels: this.columns.map((col) => ({
          key: col.key,
          value: col.label,
        })),
      };

      for (const item of exportRequest.labels) {
        if (item.key === 'enabledText') {
          item.key = 'enabled';
        }
      }

      const fileName = 'danh-sach-but-toan';

      this.accountEntryService.export(exportRequest).subscribe({
        next: (res: any) => {
          const blob = res.body as Blob;
          this.saveFile(blob, fileName.concat('.xlsx'));
        },
        error: () => {
          this.toastService.showError('Lỗi tải file', 'Errors');
        },
      });
    }
  }

  private saveFile(blob: Blob, fileName: string) {
    const url = globalThis.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    globalThis.URL.revokeObjectURL(url);
  }
}
