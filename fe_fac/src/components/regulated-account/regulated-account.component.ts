import { CoaAcc, CoaAccRes, CoaTreeNode } from '@/interfaces/coa-acc.interface';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import {
  Action,
  ActionTbbeConfig,
  BtnComponent,
  ColumnsTbbeConfig,
  ConfirmDialogComponent,
  LayoutSidebarDynamicComponent,
  MODAL_SIZE,
  SearchChangedEvent,
  TbBeComponent,
  TbbeConfig,
  TitleFlexComponent,
  ToastService,
} from '@epas/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { CoaAccService } from '@/services/coa-acc.service';
import { CoaVerrsion } from '@/interfaces/coa-version.interface';
import { CoaVersionService } from '@/services/coa-version.service';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { CoaAccFilter } from '@/interfaces/coa-acc-filter.interface';
import { RegulatedAccountDetailComponent } from './regulated-account-detail/regulated-account-detail.component';
import { Common } from '@/interfaces/common.interface';
import { CommonService } from '@/services/common.service';

@Component({
  selector: 'app-regulated-account',
  imports: [
    TitleFlexComponent,
    TbBeComponent,
    MatIconModule,
    MatCheckboxModule,
    LayoutSidebarDynamicComponent,
    FormsModule,
    BtnComponent,
  ],
  templateUrl: './regulated-account.component.html',
  styleUrl: './regulated-account.component.scss',
})
export class RegulatedAccountComponent implements OnInit {
  title: string = 'Danh mục kế toán';
  subtitle: string = 'Tài khoản quy định';
  isLoading = true;
  pageSize = 10;
  totalItems = 0;

  private readonly CommonService = inject(CommonService);
  currentPage = 0;
  treeMenu: CoaAccRes[] = [];
  treeData: CoaTreeNode[] = [];
  listVersion: CoaVerrsion[] = [];
  listAccType: Common[] = [];
  selectedCodes: string[] = [];
  selectedTypes: string[] = [];
  dataTable: CoaAccRes[] = [];
  keyword: string = '';
  selectedVersion: any;
  isInternal: string = 'TKNB';
  isInternals = ['TKNB', 'TKTC'];
  accTypesExpanded = true;
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly service = inject(CoaAccService);
  private readonly versionService = inject(CoaVersionService);
  private readonly ts = inject(ToastService);
  private readonly dialog = inject(MatDialog);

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
  };
  columns: ColumnsTbbeConfig[] = [
    { key: 'accCoaCode', label: 'Mã tài khoản' },
    { key: 'accCoaName', label: 'Tên tài khoản' },
    { key: 'accNature', label: 'Tính chất' },
  ];

  actions: ActionTbbeConfig[] = [
    {
      type: 'edit',
      onClick: (row: CoaAcc) => this.openEditModel(row),
    },
    {
      type: 'delete',
      onClick: (row: CoaAcc) => this.openConfirmDelete(row),
    },
  ];

  ngOnInit(): void {
    forkJoin({
      menu: this.service.getAll(),
      version: this.versionService.getAllWithCommon('CM155'),
      acctypes: this.loadCommon('CM082'),
    }).subscribe({
      next: (result) => {
        this.treeMenu = result.menu.data;
        this.listVersion = result.version.data;
        this.listAccType = result.acctypes.map((item) => ({
          ...item,
          isChecked: true,
        }));

        this.selectedTypes = this.listAccType.map((item) => item.commonCode);

        if (this.listVersion && this.listVersion.length > 0) {
          const defaultVersion =
            this.listVersion.find((v) => v.isDefault === 1 && v.commonValue === 'TKNB') ??
            this.listVersion[0];

          this.listVersion.sort((a, b) => {
            const score = (v: any) => (v.isDefault === 1 && v.commonValue === 'TKNB' ? 1 : 0);

            return score(b) - score(a);
          });

          this.selectedVersion = defaultVersion;
          this.isInternal = defaultVersion.commonValue;
        }

        this.onVersionChange();
        this.loadData();
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.ts.showError(error.error.message, 'ERRORS');
        this.cdr.detectChanges();
      },
    });
  }

  onTypeChecked(item: Common, checked: boolean) {
    item.isChecked = checked;

    if (checked) {
      if (!this.selectedTypes.includes(item.commonCode)) {
        this.selectedTypes.push(item.commonCode);
      }
    } else {
      this.selectedTypes = this.selectedTypes.filter((code) => code !== item.commonCode);
    }
    this.buildTwoLevelTree(this.treeMenu, this.selectedVersion.coaVersionCode, this.selectedTypes);
    this.currentPage = 0;
    this.loadData();
  }
  onVersionChange() {
    this.isInternal = this.selectedVersion.commonValue;

    if (!this.selectedVersion.coaVersionCode) return;
    this.buildTwoLevelTree(this.treeMenu, this.selectedVersion.coaVersionCode, this.selectedTypes);
    this.selectedCodes = [];
    for (const p of this.treeData) {
      p.isChecked = true;
      const combinedParent = `_${p.accCoaCode}`;
      this.selectedCodes.push(combinedParent);
      if (p.children && p.children.length > 0) {
        for (const c of p.children) {
          c.isChecked = true;
          const combined = `${c.accCoaCode}_${p.accCoaCode}`;
          this.selectedCodes.push(combined);
        }
      }
    }
    this.loadData();
  }

  buildTwoLevelTree(list: CoaAccRes[], versionCode: string, accTypes: string[]) {
    if (!accTypes || accTypes.length === 0) {
      this.treeData = [];
      return;
    }
    const filtered = list.filter(
      (item) => item.coaVersionCode === versionCode && accTypes.includes(item.commonName),
    );

    const level1 = filtered.filter((item) => item.accLevel === 1);

    const groupByParent = filtered.reduce(
      (acc, item) => {
        if (!item.accType) return acc;
        if (!acc[item.accType]) acc[item.accType] = [];
        acc[item.accType].push({
          accCoaCode: item.accCoaCode,
          accCoaName: item.accCoaName,
          accType: item.accType,
          isChecked: true,
          expanded: false,
          children: [],
        });
        return acc;
      },
      {} as Record<string, CoaTreeNode[]>,
    );

    this.treeData = level1.map((parent) => ({
      accCoaCode: parent.accCoaCode,
      accCoaName: parent.accCoaName,
      accType: parent.accType,
      isChecked: false,
      expanded: false,
      children: groupByParent[parent.accType] || [],
    }));
  }

  loadData() {
    const pageable = { page: this.currentPage, size: this.pageSize };

    const filter: CoaAccFilter = {
      filterList: this.selectedCodes,
      keyword: this.keyword,
      versionCode: this.selectedVersion.coaVersionCode,
      accTypes: this.selectedTypes,
      isInternal: this.isInternal,
    };

    this.service.search(filter, pageable).subscribe({
      next: (res) => {
        this.dataTable = res.data.content;
        this.totalItems = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.ts.showError(err.error.message, 'ERRORS');
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  loadCommon(commTypeCode: string): Observable<any[]> {
    return this.CommonService.getAll(commTypeCode).pipe(
      map((res) => res?.data || []),
      catchError((err) => {
        console.error(err);
        return of([]);
      }),
    );
  }

  onAdd() {
    this.openModal(undefined, Action.ADD, this.selectedVersion.coaVersionCode, this.listAccType);
  }

  downloadExcel(event: boolean) {
    if (!event) return;
    const fileName = 'Danh sách tài khoản quy định';
    this.service.exportExcel(fileName, this.isInternals).subscribe({
      next: (response: any) => {
        const blob = new Blob([response.body], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });
        const url = globalThis.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${this.subtitle}.xlsx`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        globalThis.URL.revokeObjectURL(url);
      },
      error: (err: any) => {
        this.ts.showError(err.error.message, 'ERRORS');
      },
    });
  }

  onSearchChange(dataSearch: SearchChangedEvent) {
    this.currentPage = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;

    this.keyword = dataSearch.searchTerm ?? '';
    this.loadData();
  }

  openView(d: CoaAcc) {
    this.service.getDetail(d.id).subscribe({
      next: (res) => {
        const data = res.data;
        data.parentName = d?.parentName;

        this.openModal(data, Action.VIEW);
      },
      error: (err: any) => {
        this.ts.showError(err.error.message, 'ERRORS');
      },
    });
  }

  openEditModel(d: CoaAcc) {
    this.service.getDetail(d.id).subscribe({
      next: (res) => {
        const data = res.data;
        data.parentName = d?.parentName;
        this.openModal(data, Action.EDIT);
      },
      error: (err: any) => {
        this.ts.showError(err.error.message, 'ERRORS');
      },
    });
  }

  openModal(data?: CoaAcc, action?: string, selectedVersionCode?: string, listAccType?: Common[]) {
    const sizeModal = MODAL_SIZE.EXTRA_LARGE;
    const dialogRef = this.dialog.open(RegulatedAccountDetailComponent, {
      data: { data, action, selectedVersionCode, listAccType },
      width: sizeModal.width,
      height: sizeModal.height,
      minWidth: sizeModal.minWidth,
      autoFocus: false,
    });

    dialogRef.afterClosed().subscribe({
      next: (res) => {
        this.service.getAll().subscribe({
          next: (response) => {
            this.treeMenu = response.data;
            this.onVersionChange();
          },
          error: (err) => {
            this.ts.showError('Không thể tải lại dữ liệu', 'ERROR');
          },
        });
      },
    });
  }

  openConfirmDelete(row: CoaAcc) {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height,
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.delete(row);
        }
      },
    });
  }

  toggleParent(parent: CoaTreeNode) {
    parent.expanded = !parent.expanded;
  }

  delete(row: CoaAcc) {
    this.service.delete(row.id).subscribe({
      next: () => {
        this.loadData();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.ts.showError(err.error.message, 'ERROR');
        this.cdr.detectChanges();
      },
    });
  }

  isExpandAccType() {
    this.accTypesExpanded = !this.accTypesExpanded;
  }

  isAllSelected(): boolean {
    return !!this.selectedTypes?.length;
  }

  toggleSelectAll(checked: boolean) {
    if (checked) {
      this.selectedTypes = this.listAccType.map((item) => {
        item.isChecked = true;
        return item.commonCode;
      });
    } else {
      this.listAccType.forEach((item) => (item.isChecked = false));
      this.selectedTypes = [];
    }
     this.loadData();
  }
}
