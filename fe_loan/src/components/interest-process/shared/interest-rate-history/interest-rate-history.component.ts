import { AuditService, TableAuditService } from './../../../../services/audit-service.service';
import { Common } from '@/interfaces/common.interface';
import { BaseRateDTO, InterestHistoryDTO } from '@/interfaces/interest-process.interface';
import { BaseRateService } from '@/services/base-rate.service';
import { CommonService } from '@/services/common.service';
import { InterestHistoryStateService } from '@/services/interest-history-storage.service';
import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import { FormGroup, FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ToastService, BtnComponent } from '@epas/core';
import { catchError, forkJoin, map, Observable, of, Subscription } from 'rxjs';
import { NumberFormatDirective } from '../directive/number-format-directive.directive';

@Component({
  selector: 'app-interest-rate-history',
  imports: [
    FormsModule,
    CommonModule,
    MatIconModule,
    BtnComponent,
    NumberFormatDirective
  ],
  templateUrl: './interest-rate-history.component.html',
  styleUrl: './interest-rate-history.component.scss',
})
export class InterestRateHistoryComponent implements OnChanges, OnInit, OnDestroy {
  @Input() formBasicInfo!: FormGroup;
  @Input() isView = false;
  [x: string]: any;
  keyword = '';
  isAllMode = false;
  isMinMiax = false;
  isShowAll = true;
  isLs = false;
  private subscribed = false;
  applyType: any;
  interestRateType: any;
  listApplyType: Common[] = [];
  listRateType: Common[] = [];
  listCapRate: Common[] = [];
  baseRate: BaseRateDTO[] = [];
  private prevRateApply?: { rateName: string; applyName: string };

  FIELD_LABEL_MAP: Record<string, string> = {
    applyDate: 'Ngày áp dụng',
    decisionNo: 'Văn bản',
    decisionDate: 'Ngày QĐ',
    amtFrom: 'Số dư từ',
    amtTo: 'Số dư đến',
    interestRate: 'Lãi suất',
    baseRateCode: 'Tham chiếu',
    resetFreq: 'Chu kỳ',
    spread: 'Biên độ',
    interestRateMin: 'Lãi suất Min',
    interestRateMax: 'Lãi suất Max',
    capInterestRate: 'Trần',
    floorInterestRate: 'Sàn',
  };

  private readonly subs = new Subscription();
  private readonly commonService = inject(CommonService);
  private readonly ts = inject(ToastService)
  private readonly baseRateService = inject(BaseRateService);
  private readonly historyState = inject(InterestHistoryStateService);
  public tableAudit = inject(TableAuditService);
  public audit = inject(AuditService);

  ngOnInit(): void {
    this.subs.add(
      this.historyState.data$.subscribe(state => {
        if (!state.rateName || !state.applyName) return;
        this.groups = state.groups.map(g => ({
          ...g,
          effectiveDate: this.isView ? this.formatDate(g.effectiveDate) : this.toDateInput(g.effectiveDate),
          decisionDate: this.isView ? this.formatDate(g.decisionDate) : this.toDateInput(g.decisionDate),
          historyDetails: g.historyDetails
            ? g.historyDetails.map(d => ({ ...d }))
            : [],
        }));

        this.prevRateApply = {
          rateName: state.rateName,
          applyName: state.applyName,
        };
      })
    );

    forkJoin([
      this.loadCommonByParentCode('CM057'),
      this.loadCommonByParentCode('CM091')
    ]).subscribe(([rateTypes, applyTypes]) => {
      this.listRateType = rateTypes;
      this.listApplyType = applyTypes;
      this.loadBaseRates();
      this.updateViewMode();
    });
    this.loadCommonByParentCode('CM154').subscribe((data) => {
      this.listCapRate = data;
    })
  }

  ngOnChanges() {
    if (!this.formBasicInfo || this.subscribed) return;
    this.subscribed = true;

    this.applyType = this.formBasicInfo.get('applyType')?.value;
    this.interestRateType = this.formBasicInfo.get('interestRateType')?.value;

    this.subs.add(
      this.formBasicInfo.get('applyType')!.valueChanges.subscribe(v => {
        this.applyType = v;
        this.updateViewMode();
      })
    );

    this.subs.add(
      this.formBasicInfo.get('interestRateType')!.valueChanges.subscribe(v => {
        this.interestRateType = v;
        this.updateViewMode();
      })
    );
  }

  toDateInput(value?: string | Date): string {
    if (!value) return '';

    if (typeof value === 'string') {
      return value.split('T')[0];
    }
    return value.toISOString().slice(0, 10);
  }


  private updateViewMode() {
    const current = this.getCurrentRateApply();
    if (!current.rateName || !current.applyName) return;

    const prev = this.historyState.snapshot;

    const modeChanged =
      prev.rateName &&
      (prev.rateName !== current.rateName ||
        prev.applyName !== current.applyName);

    this.isMinMiax = current.rateName === 'CM057.001';
    this.isShowAll = current.applyName === 'CM091.002';
    this.isLs = current.rateName === 'CM057.001';

    if (modeChanged) {
      this.auditDeleteAllInterestHistory();
      this.historyState.resetByMode(
        current.rateName,
        current.applyName
      );
    }
  }

  loadBaseRates() {
    this.baseRateService.getAll().subscribe({
      next: (res) => {
        this.baseRate = res || [];
      },
      error: (err) => {
        this.ts.showError('Lấy dữ liệu lãi suất cơ bản thất bại: ' + err.message);
      }
    });
  }

  loadCommonByParentCode(commTypeCode: string): Observable<any[]> {
    return this.commonService.getAllByTypeCode(commTypeCode).pipe(
      map((res) => res || []),
      catchError((err) => {
        console.error('Error fetching data:', err);
        return of([]);
      }),
    );
  }

  groups: InterestHistoryDTO[] = [];

  /* ================= FILTER ================= */
  get filteredGroups(): InterestHistoryDTO[] {
    if (!this.keyword) return this.groups;

    const k = this.keyword.toLowerCase();
    return this.groups.filter(
      (g) =>
        g.effectiveDate?.toString().includes(k) ||
        g.decisionNo?.toLowerCase().includes(k) ||
        g.decisionDate?.toString().includes(k)
    );
  }

  /* ================= GROUP ================= */
  addGroup() {
    this.groups.push({
      __groupId: crypto.randomUUID(),
      checked: false,
      effectiveDate: this.formatDate(new Date()),
      decisionNo: '',
      decisionDate: this.formatDate(new Date()),
      expanded: true,
      historyDetails: [
        {
          __rowId: crypto.randomUUID(),
          id: null,
          amtFrom: null as any,
          amtTo: null as any,
          baseRateCode: '',
          interestRate: null as any,
          interestRateMin: null as any,
          interestRateMax: null as any,
          resetFreq: '',
          spread: null as any,
          floorInterestRate: null as any,
          capInterestRate: null as any,
        },
      ],
    });

  }

  deleteSelectedGroups() {
    this.groups = this.groups.filter((g) => !g.checked);
  }

  private formatDate(d?: Date | string | null): string {
    if (!d) return '';

    const date = d instanceof Date ? d : new Date(d);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    const day = ('0' + date.getDate()).slice(-2);
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  toggleGroup(g: InterestHistoryDTO) {
    g.expanded = !g.expanded;
  }

  addRow(g: InterestHistoryDTO) {
    g.historyDetails ??= [];
    g.historyDetails.push({
      __rowId: crypto.randomUUID(),
      id: null,
      amtFrom: null as any,
      amtTo: null as any,
      baseRateCode: '',
      interestRate: null as any,
      interestRateMin: null as any,
      interestRateMax: null as any,
      resetFreq: '',
      spread: null as any,
      floorInterestRate: null as any,
      capInterestRate: null as any,
    });
  }


  removeRow(g: InterestHistoryDTO, index: number) {
    if (g.historyDetails?.length === 1) return;
    g.historyDetails?.splice(index, 1);
  }

  sortRows(g: InterestHistoryDTO) {
    g.historyDetails?.sort((a, b) => (a.amtFrom ?? 0) - (b.amtFrom ?? 0));
  }
  ngOnDestroy() {
    this.persistState();
    this.auditInterestHistoryRows();
  }

  persistState(): void {
    const { rateName, applyName } = this.getCurrentRateApply();
    if (!rateName || !applyName) return;

    this.historyState.updateGroups(
      rateName,
      applyName,
      this.groups
    );

    const valid = this.groups.every(g =>
      g.historyDetails?.every(r => this.isRowValid(r)) ?? true
    );
    this.historyState.setIsValid(valid);
  }


  validateRate(r: any): void {
    const rate = r.interestRate;
    const min = r.interestRateMin;
    const max = r.interestRateMax;

    // Min > Max
    if (
      min != null &&
      max != null &&
      min > max
    ) {
      this.ts.showError('Lãi suất Min không được lớn hơn lãi suất Max');
    }

    // Rate < Min
    if (
      rate != null &&
      min != null &&
      rate < min
    ) {
      this.ts.showError('Lãi suất phải lớn hơn hoặc bằng lãi suất Min');
    }

    // Rate > Max
    if (
      rate != null &&
      max != null &&
      rate > max
    ) {
      this.ts.showError('Lãi suất phải nhỏ hơn hoặc bằng lãi suất Max');
    }
  }

  validateAtmFrom(r: any): void {
    const atmFrom = r.amtFrom;
    if (atmFrom < 0) {
      this.ts.showError('Số tiền từ phải lớn hơn hoặc bằng 0');
    }
  }

  validateFloor(r: any): void {
    const capInterestRate = r.capInterestRate;
    const floorInterestRate = r.floorInterestRate;
    if (capInterestRate < floorInterestRate) {
      this.ts.showError('Trần phải lớn hơn hoặc bằng sàn');
    }
  }

  validateAtmTo(r: any, currentGroup?: any): void {
    const atmFrom = Number(r.amtFrom);
    const atmTo = Number(r.amtTo);

    if (r.amtFrom == null || r.amtTo == null || r.amtFrom === '' || r.amtTo === '') {
      r._error = false;
      return;
    }

    if (atmTo < 0) {
      this.ts.showError('Số tiền đến phải lớn hơn hoặc bằng 0');
      r._error = true;
      return;
    }

    if (atmTo < atmFrom) {
      this.ts.showError('Số tiền đến phải lớn hơn hoặc bằng số tiền từ');
      r._error = true;
      return;
    }

    if (this.checkOverlap(r, currentGroup)) {
      this.ts.showError('Khoảng tiền bị chồng lấn với nhóm khác');
      r._error = true;
      return;
    }

    r._error = false;
  }

  private isValidRange(from: number, to: number): boolean {
    return !!from && !!to;
  }

  private isOverlap(from1: number, to1: number, from2: number, to2: number): boolean {
    return !(to1 < from2 || from1 > to2);
  }

  checkOverlap(row: any, currentGroup?: any): boolean {
    const from = Number(row.amtFrom);
    const to = Number(row.amtTo);

    if (!this.isValidRange(from, to)) return false;

    const currentGroupId = currentGroup?.__groupId;

    return this.groups.some(group =>
      group.__groupId === currentGroupId &&
      (group.historyDetails ?? []).some(r => {
        if (r === row) return false;

        const f = Number(r.amtFrom);
        const t = Number(r.amtTo);

        return this.isValidRange(f, t) && this.isOverlap(from, to, f, t);
      })
    );
  }

  private getCurrentRateApply(): { rateName: string | undefined; applyName: string | undefined } {
    const rateName =
      this.listRateType.find(i => i.commonCode === this.interestRateType)?.commonCode;

    const applyName =
      this.listApplyType.find(i => i.commonCode === this.applyType)?.commonCode;

    return { rateName, applyName };
  }

  isRowValid(
    r: any,
    mode?: 'AMOUNT' | 'RATE' | 'MIN_MAX' | 'FLOOR_CAP'
  ): boolean {
    const values = this.normalizeRow(r);

    const validators: Record<string, () => boolean> = {
      AMOUNT: () => this.validateAmount(values),
      MIN_MAX: () => this.validateMinMax(values),
      FLOOR_CAP: () => this.validateFloorCap(values),
      RATE: () => this.validateRateValid(values),
    };

    if (!mode) {
      return Object.values(validators).every(fn => fn());
    }

    return validators[mode]?.() ?? true;
  }

  private normalizeRow(r: any) {
    const n = (v: any) =>
      v === null || v === undefined || v === '' ? null : Number(v);

    return {
      amtFrom: n(r.amtFrom),
      amtTo: n(r.amtTo),
      rate: n(r.interestRate),
      rateMin: n(r.interestRateMin),
      rateMax: n(r.interestRateMax),
      floor: n(r.floorInterestRate),
      cap: n(r.capInterestRate),
    };
  }

  private validateAmount(v: any): boolean {
    const { amtFrom, amtTo } = v;

    if (amtFrom !== null && amtFrom < 0) return false;
    if (amtTo !== null && amtTo < 0) return false;
    if (amtFrom !== null && amtTo !== null && amtTo < amtFrom) return false;

    return true;
  }

  private validateMinMax(v: any): boolean {
    const { rateMin, rateMax } = v;
    return !(rateMin !== null && rateMax !== null && rateMin > rateMax);
  }

  private validateFloorCap(v: any): boolean {
    const { floor, cap } = v;
    return !(floor !== null && cap !== null && floor > cap);
  }

  private validateRateValid(v: any): boolean {
    const { rate, rateMin, rateMax, floor, cap } = v;

    if (rate !== null && rate < 0) return false;

    if (rateMin !== null && rate !== null && rate < rateMin) return false;
    if (rateMax !== null && rate !== null && rate > rateMax) return false;

    if (floor !== null && rate !== null && rate < floor) return false;
    if (cap !== null && rate !== null && rate > cap) return false;

    return true;
  }

  // =======================
  // BUILD ROW TEXT
  // =======================
  private buildRowDisplayText(row: any): string {
    const parts: string[] = [];

    for (const [field, label] of Object.entries(this.FIELD_LABEL_MAP)) {
      const value = row[field];

      if (
        value === null ||
        value === undefined ||
        (typeof value === 'string' && value.trim() === '')
      ) {
        continue;
      }

      parts.push(`${label}: ${value}`);
    }

    return parts.join(' | ');
  }

  // =======================
  // BUILD GROUP HEADER
  // =======================
  private buildGroupHeaderText(g: any): string {
    const parts: string[] = [];

    if (g.effectiveDate) {
      parts.push(`Ngày áp dụng: ${this.formatDateData(g.effectiveDate)}`);
    }
    if (g.decisionNo) {
      parts.push(`Văn bản: ${g.decisionNo}`);
    }
    if (g.decisionDate) {
      parts.push(`Ngày QĐ: ${this.formatDateData(g.decisionDate)}`);
    }

    return parts.join(' | ');
  }

  // =======================
  // FORMAT DATE
  // =======================
  formatDateData(value: string): string {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(value));
  }

  // =======================
  // BUILD GROUP + ROW TEXT
  // =======================
  private buildGroupRowText(group: any, row: any): string {
    const groupText = this.buildGroupHeaderText(group);
    const rowText = this.buildRowDisplayText(row);

    if (!groupText && !rowText) return '';

    if (groupText && rowText) {
      return `${groupText}\n- ${rowText}`;
    }

    return groupText || `- ${rowText}`;
  }

  // =======================
  // NORMALIZE TEXT (TRÁNH AUDIT DƯ)
  // =======================
  private normalizeText(text: string): string {
    return text.replaceAll(/\s+/g, ' ').trim();
  }

  // =======================
  // MAIN AUDIT LOGIC
  // =======================
  private auditInterestHistoryRows(): void {
    if (this.isView) return;

    const { groups, baseGroups } = this.historyState.snapshot;
    if (!groups && !baseGroups) return;

    const baseRowMap = this.buildBaseRowMap(baseGroups);

    this.auditAddAndUpdate(groups, baseRowMap);
    this.auditDelete(baseRowMap);
  }

  private buildBaseRowMap(baseGroups?: any[]): Map<string, { group: any; row: any }> {
    const map = new Map<string, { group: any; row: any }>();

    for (const g of baseGroups ?? []) {
      for (const r of g.historyDetails ?? []) {
        if (r.__rowId) {
          map.set(r.__rowId, { group: g, row: r });
        }
      }
    }

    return map;
  }

  private auditAddAndUpdate(
    groups: any[] | undefined,
    baseRowMap: Map<string, { group: any; row: any }>
  ): void {
    for (const g of groups ?? []) {
      for (const r of g.historyDetails ?? []) {
        if (!r.__rowId) continue;

        const base = baseRowMap.get(r.__rowId);

        if (base) {
          this.auditUpdate(base.group, base.row, g, r);
          baseRowMap.delete(r.__rowId);
        } else {
          this.auditAdd(g, r);
        }
      }
    }
  }

  private auditAdd(group: any, row: any): void {
    const newText = this.buildGroupRowText(group, row);
    if (!newText) return;

    this.audit.add({
      scope: 'TABLE',
      key: `ROW_${row.__rowId}`,
      field: 'interestHistoryRow',
      label: 'Lịch sử lãi suất',
      oldValue: '',
      newValue: newText,
      changedAt: new Date().toISOString(),
      type: 'Thêm thông tin'
    });
  }

  private auditUpdate(
    baseGroup: any,
    baseRow: any,
    currentGroup: any,
    currentRow: any
  ): void {
    const oldText = this.buildGroupRowText(baseGroup, baseRow);
    const newText = this.buildGroupRowText(currentGroup, currentRow);

    if (this.normalizeText(oldText) === this.normalizeText(newText)) return;

    this.audit.add({
      scope: 'TABLE',
      key: `ROW_${currentRow.__rowId}`,
      field: 'interestHistoryRow',
      label: 'Lịch sử lãi suất',
      oldValue: oldText,
      newValue: newText,
      changedAt: new Date().toISOString(),
      type: 'Chỉnh sửa thông tin'
    });
  }

  private auditDelete(
    baseRowMap: Map<string, { group: any; row: any }>
  ): void {
    for (const [rowId, { group, row }] of baseRowMap.entries()) {
      const oldText = this.buildGroupRowText(group, row);
      if (!oldText) continue;

      this.audit.add({
        scope: 'TABLE',
        key: `ROW_${rowId}`,
        field: 'interestHistoryRow',
        label: 'Lịch sử lãi suất',
        oldValue: oldText,
        newValue: '',
        changedAt: new Date().toISOString(),
        type: 'Xóa thông tin'
      });
    }
  }


  private auditDeleteAllInterestHistory(): void {
    const { baseGroups } = this.historyState.snapshot;

    if (!baseGroups?.length) return;

    for (const g of baseGroups ?? []) {
      for (const r of g.historyDetails ?? []) {
        const oldText = this.buildGroupRowText(g, r);

        if (!oldText) continue;

        this.audit.add({
          scope: 'TABLE',
          key: `ROW_${r.__rowId}`,
          field: 'interestHistoryRow',
          label: 'Lịch sử lãi suất',
          oldValue: oldText,
          newValue: '',
          changedAt: new Date().toISOString(),
          type: 'Xóa thông tin'
        });
      }
    }

  }

}
