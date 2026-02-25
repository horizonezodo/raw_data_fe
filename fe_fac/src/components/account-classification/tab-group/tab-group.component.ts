import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TabItem, TabFlexComponent, BtnComponent } from '@epas/core';
import { ReplaySubject } from 'rxjs';
import { AccountClassificationDetailComponent } from '../account-classification-detail/account-classification-detail.component';
import { AccountMappingComponent } from '../account-mapping/account-mapping.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-tab-group',
  imports: [
    TabFlexComponent,
    BtnComponent,
    AccountClassificationDetailComponent,
    AccountMappingComponent,
    CommonModule,
  ],
  templateUrl: './tab-group.component.html',
})
export class TabGroupComponent implements OnInit, OnDestroy {
  @ViewChild('accountMapping') childMap!: AccountMappingComponent;
  @ViewChild('accountDetail') childAccDetail!: AccountClassificationDetailComponent;

  title = 'Thêm phân loại tài khoản';
  selectedTab = 0;
  isView = false;
  action!: string;

  customerCode!: string;
  tabs: TabItem[] = [
    { id: 0, label: 'Thông tin phân loại tài khoản' },
    { id: 1, label: 'Mapping tài khoản quy định' },
  ];

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<TabGroupComponent>);
  public readonly data = inject(MAT_DIALOG_DATA);

  constructor() {
    this.action = this.data.action;
  }

  ngOnInit(): void {
    if (this.data.action === 'edit') {
      this.title = 'Sửa phân loại tài khoản';
    } else if (this.data.action === 'view') {
      this.title = 'Xem phân loại tài khoản';
    }
  }

  selectTab(index: number) {
    this.selectedTab = index;
    this.cdr.detectChanges();
  }

  handleTabChange(tabId: number) {
    this.selectedTab = tabId;
  }

  closeModal(ok: boolean): void {
    this.dialogRef.close(ok);
  }

  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  onSave() {
    this.childAccDetail.onSave();

    if (!this.childMap.dataTable[0].accCoaCode) {
      return;
    }
    for (const item of this.childMap.dataTable) {
      item.accClassCode = this.childAccDetail.accClass.accClassCode;
      item.orgCode = '%';
    }
    this.childMap.onSave();
  }
}
