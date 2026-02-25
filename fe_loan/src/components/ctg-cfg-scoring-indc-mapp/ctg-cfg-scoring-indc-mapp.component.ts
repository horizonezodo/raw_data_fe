import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import { CtgCfgScoringIndcMappService } from '@/services/ctg-cfg-scoring-indc-mapp.service';
import { TitleFlexComponent, ToastService, BtnComponent } from '@epas/core';
import { ScoringTypeComponent } from '../ctg-cfg-scoring-indc-mapp/scoring-type/scoring-type.component';
import { ScoringIndcGroupComponent } from '../ctg-cfg-scoring-indc-mapp/scoring-indc-group/scoring-indc-group.component';
import { ScoringIndcComponent } from '../ctg-cfg-scoring-indc-mapp/scoring-indc/scoring-indc.component';
import { CtgCfgScoringTypeDTO, CtgCfgScoringIndcGroupDTO, CtgCfgScoringIndc, CtgCfgScoringIndcMap } from '@/interfaces/ctg-cfg-scoring-indc.interface';


@Component({
  selector: 'lib-ctg-cfg-scoring-indc-mapp',
  standalone: true,
  imports: [CommonModule, TitleFlexComponent, BtnComponent, ScoringTypeComponent, ScoringIndcGroupComponent, ScoringIndcComponent],
  templateUrl: './ctg-cfg-scoring-indc-mapp.component.html',
})
export class CtgCfgScoringIndcMappComponent implements OnInit {

  // ===== Inject service theo Angular 19 =====
  private readonly ctgCfgScoringIndcMappService = inject(CtgCfgScoringIndcMappService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly ts = inject(ToastService);

  title = 'Mapping chỉ tiêu xếp hạng tín dụng';
  selectedRow!: CtgCfgScoringTypeDTO;
  selectedGroupRow!: CtgCfgScoringIndcGroupDTO;
  listFromChild: CtgCfgScoringIndc[] = [];
  groupMappedData: CtgCfgScoringIndcMap = {};
  reloadScoringTypeKey: number = 0;

  ngOnInit(): void {
    this.clearCacheLocal();
  }

  onRowSelected(row: CtgCfgScoringTypeDTO) {
    this.selectedRow = row;
  }

  onGroupRowSelected(row: CtgCfgScoringIndcGroupDTO) {
    this.selectedGroupRow = row;
  }

  onListReceived(list: CtgCfgScoringIndc[]) {
    this.listFromChild = list;
    const groupCode = this.selectedGroupRow?.scoringIndcGroupCode;

    if (groupCode) {
      this.groupMappedData[groupCode] = list;
    }
  }

  onSave() {
    if (!this.selectedGroupRow) return;
    this.ctgCfgScoringIndcMappService.save(this.groupMappedData).subscribe({
      next: () => {
        this.resetAll();
        this.reloadScoringType();
        this.ts.showSuccess('Mapping thành công', 'SUCCESS');
        this.clearCacheLocal();
      },
      error: (err: any) => {
        this.ts.showError(err?.error?.message || 'Có lỗi xảy ra', 'ERROR');
      },
    });
  }

  onDelete() {
    if (!this.selectedGroupRow) return;
    this.ctgCfgScoringIndcMappService.delete(this.selectedGroupRow.scoringIndcGroupCode).subscribe({
      next: () => {
        this.resetAll();
        this.reloadScoringType();
        this.ts.showSuccess('Xóa mapping thành công', 'SUCCESS');
        this.clearCacheLocal();
      },
      error: (err: any) => {
        this.ts.showError(err?.error?.message || 'Có lỗi xảy ra', 'ERROR');
      },
    });
  }

  clearCacheLocal() {
    localStorage.removeItem('scoring-indc');
  }

  resetAll() {
    this.selectedRow = undefined!;
    this.selectedGroupRow = undefined!;
    this.listFromChild = [];
    this.groupMappedData = {};
  }
  reloadScoringType() {
    this.reloadScoringTypeKey = 0;
    this.cdr.detectChanges(); // ép Angular nhận thay đổi
    this.reloadScoringTypeKey = 1;
  }

}
