import { Component, inject, Input } from '@angular/core';
import { BtnComponent, MODAL_SIZE, TitleFlexComponent, ToastService } from '@epas/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChooseConstructComponent } from '../../popup/choose-construct/choose-construct.component';
import { MatDialog } from '@angular/material/dialog';
import { NumberFormatDirective } from '@/components/interest-process/shared/directive/number-format-directive.directive';
import { MatExpansionModule } from '@angular/material/expansion';

@Component({
  selector: 'app-list-edit-construct',
  imports: [
    TitleFlexComponent,
    BtnComponent,
    CommonModule,
    FormsModule,
    NumberFormatDirective,
    MatExpansionModule
  ],
  templateUrl: './list-edit-construct.component.html',
  styleUrl: './list-edit-construct.component.scss',
})
export class ListEditConstructComponent {
  private readonly toastService = inject(ToastService);
  private readonly dialog = inject(MatDialog);

  @Input() isApprove: boolean = false;
  @Input() isResult: boolean = false;

  title: string = 'Danh sách hợp đồng tín dụng';
  subtitle: string = '';

  mockData = [
    {
      projectCode: 'DA2601130100001',
      projectName: 'Phương án trồng cây Mận hoa mơ',
      area: 'Khu vực: Thôn 01 - Bình An',
      totalInitAmount: 210000000,
      isExpanded: true,
      items: [
        {
          id: 1,
          customerName: 'Vũ Khương Duy',
          cccd: '035087003791',
          hdtd: 'HDTD01.00001',
          phone: '0964340142',
          proposedAmount: '150.000.000',
          disbursedAmount: 0,
          initAmount: 70000000,
          originalInitAmount: 70000000,
          checked: false
        },
        {
          id: 2,
          customerName: 'Hoàng Thị Tươi',
          cccd: '035087003793',
          hdtd: 'HDTD01.00002',
          phone: '0979340665',
          proposedAmount: '150.000.000',
          disbursedAmount: 0,
          initAmount: 70000000,
          originalInitAmount: 70000000,
          checked: false
        },
        {
          id: 3,
          customerName: 'Nguyễn Đức Hải',
          cccd: '035087003795',
          hdtd: 'HDTD03.00001',
          phone: '0964789963',
          proposedAmount: '150.000.000',
          disbursedAmount: 0,
          initAmount: 70000000,
          originalInitAmount: 70000000,
          checked: false
        },
      ],
    },
    {
      projectCode: 'DA2601130100002',
      projectName: 'Phương án trồng cây Mận hoa mơ',
      area: 'Khu vực: Thôn 01 - Bình An',
      totalInitAmount: 240000000,
      isExpanded: true,
      items: [
        {
          id: 4,
          customerName: 'Trần Minh Hiếu',
          cccd: '035087003796',
          hdtd: 'HDTD01.00004',
          phone: '0964341112',
          proposedAmount: '150.000.000',
          disbursedAmount: 0,
          initAmount: 80000000,
          originalInitAmount: 80000000,
          checked: false
        },
        {
          id: 5,
          customerName: 'Bùi Minh Hải',
          cccd: '035087003799',
          hdtd: 'HDTD01.00005',
          phone: '0987540125',
          proposedAmount: '150.000.000',
          disbursedAmount: 0,
          initAmount: 80000000,
          originalInitAmount: 80000000,
          checked: false
        },
        {
          id: 6,
          customerName: 'Trần Hải Anh',
          cccd: '035087003792',
          hdtd: 'HDTD03.00006',
          phone: '0978340965',
          proposedAmount: '150.000.000',
          disbursedAmount: 0,
          initAmount: 80000000,
          originalInitAmount: 80000000,
          checked: false
        },
      ],
    },
  ];

  openModal() {
    const dialogRef = this.dialog.open(ChooseConstructComponent, {
      ...MODAL_SIZE.FULL_SCREEN,
      data: { filterData: this.buildFilterDataAll() }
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
          totalInitAmount: 0,
          isExpanded: true,
          items: []
        };
        this.mockData.push(existGroup);
      }

      const hdtdSet = new Set(existGroup.items.map((i: any) => i.hdtd));

      for (const item of (groupRes.items || [])) {
        if (!hdtdSet.has(item.hdtd)) {
          const proposedAmount = item.proposedAmount || 0;

          existGroup.items.push({
            ...item,
            initAmount: proposedAmount,
            originalInitAmount: proposedAmount,
            checked: item.checked ?? false
          });

          hdtdSet.add(item.hdtd);
        }
      }

      existGroup.totalInitAmount = existGroup.items.reduce(
        (sum: number, i: any) => sum + (i.initAmount || 0),
        0
      );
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
        const totalInitAmount = newItems.reduce(
          (sum: number, i: any) => sum + (i.initAmount || 0),
          0
        );

        newGroups.push({
          ...group,
          items: newItems,
          totalInitAmount
        });
      }
    }

    this.mockData = newGroups;
  }

  getGroupTotal(group: any): string {
    const total = group.items.reduce(
      (sum: number, item: any) => sum + Number(item.initAmount || 0),
      0
    );

    return total.toLocaleString('vi-VN');
  }

  validateAmount(item: any) {
    if (item.initAmount < item.originalInitAmount) {
      this.toastService.showError('Số tiền khởi tạo giải ngân không được nhỏ hơn giá trị hiện có');
      item.initAmount = item.originalInitAmount;
    }
  }
}
