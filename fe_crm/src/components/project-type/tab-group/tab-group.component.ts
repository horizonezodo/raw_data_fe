import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TabItem, TabFlexComponent, BtnComponent, Action } from '@epas/core';
import { ReplaySubject } from 'rxjs';
import { ProjectTypeDetailComponent } from '../project-type-detail/project-type-detail.component';
import { TemplateMappingComponent } from '../template-mapping/template-mapping.component';
import { CrmCfgProjectType } from '@/interfaces/crm-cfg-project-type.interface';

@Component({
  selector: 'app-tab-group',
  imports: [TabFlexComponent, BtnComponent, ProjectTypeDetailComponent, TemplateMappingComponent],
  templateUrl: './tab-group.component.html',
})
export class TabGroupComponent implements OnInit, OnDestroy {
  @ViewChild('childProjectType') childProject!: ProjectTypeDetailComponent;
  @ViewChild('childTemplate') childTemplate!: TemplateMappingComponent;

  title = 'Thêm loại dự án';
  selectedTab = 0;
  isView = false;

  customerCode!: string;
  tabs: TabItem[] = [
    { id: 0, label: 'Thông tin loại dự án' },
    { id: 1, label: 'Mapping mẫu biểu' },
  ];
  action!: string;
  projectTypeDetail!: CrmCfgProjectType;

  private readonly destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly dialogRef = inject(MatDialogRef<TabGroupComponent>);
  public readonly data = inject(MAT_DIALOG_DATA);

  constructor() {
    this.action = this.data.action;
  }

  ngOnInit(): void {
    if (this.action === 'edit') {
      this.title = 'Sửa phân loại tài khoản';
    } else if (this.action === 'view') {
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
    this.projectTypeDetail = this.childProject.form.value;
    if (this.data.action === Action.EDIT) {
      this.projectTypeDetail.projectTypeCode = this.childProject.form.get('projectTypeCode')?.value;
    }
    for (const item of this.childTemplate.projectTypeTemplates) {
      item.orgCode = this.projectTypeDetail.orgCode;
      item.projectTypeCode = this.projectTypeDetail.projectTypeCode;
    }

    this.childProject.onSave(this.projectTypeDetail);
    this.childTemplate.onSave(
      this.projectTypeDetail.projectTypeCode,
      this.childTemplate.projectTypeTemplates,
    );
  }
}
