import { Component, inject, Input, OnInit } from '@angular/core';
import { BtnComponent, MODAL_SIZE, TitleFlexComponent, ToastService } from '@epas/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { NumberFormatDirective } from '@/components/interest-process/shared/directive/number-format-directive.directive';
import { MatExpansionModule } from '@angular/material/expansion';
import { ChooseConstructComponent } from '@/components/disbursement/share/ui/popup/choose-construct/choose-construct.component';

@Component({
  selector: 'app-list-construct',
  imports: [
    TitleFlexComponent,
    BtnComponent,
    CommonModule,
    FormsModule,
    NumberFormatDirective,
    MatExpansionModule
  ],
  templateUrl: './list-construct.component.html',
  styleUrl: './list-construct.component.scss',
})
export class ListConstructComponent implements OnInit {

  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);

  @Input() isApprove: boolean = false;
  @Input() isResult: boolean = false;
  @Input() formBasicInfo!: FormGroup;

  title: string = 'Danh sách hợp đồng';
  subtitle: string = '';

  mockData = [
    {
      projectCode: 'DA2601130100001',
      projectName: 'Phương án trồng cây Mận hoa mơ',
      area: 'Khu vực: Thôn 01 - Bình An',
      totalLaiPhaiThu: 6800000,
      totalGocPhaiThu: 0,
      isExpanded: true,
      items: [
        {
          id: 1,
          hdtd: 'HDTD01.00001',
          customerName: 'Vũ Khương Duy',
          cccd: '035087003791',
          duno: '100.000.000',
          laiSuat: '7,5',
          laiPhaiThuLuyKe: 0,
          tuNgay: '2025-01-01',
          denNgay: '2025-06-30',
          soLaiPhaiThu: 1500000,
          soLaiThuaThieu: 0,
          soGocPhaiThu: 0,
          checked: false
        },
        {
          id: 2,
          hdtd: 'HDTD01.00002',
          customerName: 'Hoàng Thị Tươi',
          cccd: '035087003793',
          duno: '100.000.000',
          laiSuat: '7,5',
          laiPhaiThuLuyKe: 0,
          tuNgay: '2025-01-01',
          denNgay: '2025-06-30',
          soLaiPhaiThu: 1500000,
          soLaiThuaThieu: 0,
          soGocPhaiThu: 0,
          checked: false
        },
        {
          id: 3,
          hdtd: 'HDTD03.00001',
          customerName: 'Nguyễn Đức Hải',
          cccd: '035087003795',
          duno: '100.000.000',
          laiSuat: '7,5',
          laiPhaiThuLuyKe: 0,
          tuNgay: '2025-01-01',
          denNgay: '2025-06-30',
          soLaiPhaiThu: 1500000,
          soLaiThuaThieu: 0,
          soGocPhaiThu: 0,
          checked: false
        },
      ],
    },
    {
      projectCode: 'DA2601130100002',
      projectName: 'Phương án trồng cây Mận hoa mơ',
      area: 'Khu vực: Thôn 01 - Bình An',
      totalLaiPhaiThu: 5520000,
      totalGocPhaiThu: 0,
      isExpanded: true,
      items: [
        {
          id: 4,
          hdtd: 'HDTD01.00004',
          customerName: 'Trần Minh Hiếu',
          cccd: '035087003796',
          duno: '80.000.000',
          laiSuat: '7,5',
          laiPhaiThuLuyKe: 0,
          tuNgay: '2025-01-01',
          denNgay: '2025-06-30',
          soLaiPhaiThu: 1200000,
          soLaiThuaThieu: 0,
          soGocPhaiThu: 0,
          checked: false
        },
        {
          id: 5,
          hdtd: 'HDTD01.00005',
          customerName: 'Bùi Minh Hải',
          cccd: '035087003799',
          duno: '80.000.000',
          laiSuat: '7,5',
          laiPhaiThuLuyKe: 0,
          tuNgay: '2025-01-01',
          denNgay: '2025-06-30',
          soLaiPhaiThu: 1700000,
          soLaiThuaThieu: 1000,
          soGocPhaiThu: 0,
          checked: false
        },
        {
          id: 6,
          hdtd: 'HDTD03.00006',
          customerName: 'Trần Hải Anh',
          cccd: '035087003792',
          duno: '80.000.000',
          laiSuat: '7,5',
          laiPhaiThuLuyKe: 0,
          tuNgay: '2025-01-01',
          denNgay: '2025-06-30',
          soLaiPhaiThu: 1200000,
          soLaiThuaThieu: 0,
          soGocPhaiThu: 0,
          checked: false
        },
      ],
    },
  ];

  ngOnInit(): void {
    this.patchFormTotals();
  }

  openModal() {
    const dialogRef = this.dialog.open(ChooseConstructComponent, {
      ...MODAL_SIZE.FULL_SCREEN,
      data: { filterData: this.buildFilterDataAll(), type: 'principal' }
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.addProjects(res);
        }
      },
    });
  }

  toggleGroup(group: any) {
    group.isExpanded = !group.isExpanded;
  }

  addProjects(res: any) {
    const newGroups = Array.isArray(res) ? res : [res];

    for (const groupRes of newGroups) {
      const projectCode = groupRes.projectCode || `DA-NEW-${Date.now()}`;

      let existGroup = this.mockData.find(g => g.projectCode === projectCode);

      if (!existGroup) {
        existGroup = {
          projectCode,
          projectName: groupRes.projectName || 'Phương án mới',
          area: groupRes.area || 'Khu vực mới',
          totalLaiPhaiThu: 0,
          totalGocPhaiThu: 0,
          isExpanded: true,
          items: []
        };
        this.mockData.push(existGroup);
      }

      const hdtdSet = new Set(existGroup.items.map((i: any) => i.hdtd));

      for (const item of (groupRes.items || [])) {
        if (!hdtdSet.has(item.hdtd)) {
          existGroup.items.push({
            ...item,
            soLaiPhaiThu: item.soLaiPhaiThu || 0,
            soGocPhaiThu: item.soGocPhaiThu || 0,
            checked: item.checked ?? false
          });

          hdtdSet.add(item.hdtd);
        }
      }

      existGroup.totalLaiPhaiThu = this.getGroupTotalLai(existGroup);
      existGroup.totalGocPhaiThu = this.getGroupTotalGoc(existGroup);
      this.patchFormTotals();
    }

    console.log('✅ mockData after merge:', this.mockData);
  }


  buildFilterDataAll() {
    return this.mockData.map(group => ({
      projectCode: group.projectCode,
      hdtds: group.items.map(item => item.hdtd)
    }));
  }

  delete() {
    const newGroups = [];

    for (const group of this.mockData) {
      const newItems = [];

      for (const item of group.items) {
        if (!item.checked) {
          newItems.push(item);
        }
      }

      if (newItems.length > 0) {
        newGroups.push({
          ...group,
          items: newItems,
          totalLaiPhaiThu: newItems.reduce(
            (sum: number, i: any) => sum + (i.soLaiPhaiThu || 0),
            0
          ),
          totalGocPhaiThu: newItems.reduce(
            (sum: number, i: any) => sum + (i.soGocPhaiThu || 0),
            0
          ),
        });
      }
    }

    this.mockData = newGroups;
    this.patchFormTotals();
  }

  getGroupTotalLai(group: any): number {
    return group.items.reduce((sum: number, item: any) => sum + Number(item.soLaiPhaiThu || 0), 0);
  }

  getGroupTotalGoc(group: any): number {
    return group.items.reduce((sum: number, item: any) => sum + Number(item.soGocPhaiThu || 0), 0);
  }

  updateGroupTotals(group: any) {
    group.totalLaiPhaiThu = this.getGroupTotalLai(group);
    group.totalGocPhaiThu = this.getGroupTotalGoc(group);
    this.patchFormTotals();
  }

  patchFormTotals() {
    if (!this.formBasicInfo) return;
    const totalLai = this.mockData.reduce((sum, g) => sum + (g.totalLaiPhaiThu || 0), 0);
    const totalGoc = this.mockData.reduce((sum, g) => sum + (g.totalGocPhaiThu || 0), 0);
    const totalAmount = totalLai + totalGoc;
    this.formBasicInfo.patchValue({
      transactionAmount: totalAmount,
      initialAmount: totalGoc,
      disbursementAmount: totalLai
    });
  }
}
