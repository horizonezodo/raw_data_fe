import { Common } from '@/interfaces/common.interface';
import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { BtnComponent, FormFieldComponent } from '@epas/core';

@Component({
  selector: 'app-choose-construct',
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatCheckboxModule,
    FormFieldComponent,
    ReactiveFormsModule,
    BtnComponent,
    MatIconModule
  ],
  templateUrl: './choose-construct.component.html',
  styleUrl: './choose-construct.component.scss',
})
export class ChooseConstructComponent implements OnInit {
  [x: string]: any;
  Math = Math;
  // ====================== DI =================================
  private readonly fb = inject(FormBuilder);
  public dialogRef = inject(MatDialogRef<ChooseConstructComponent>);
  public data = inject(MAT_DIALOG_DATA);

  // ======================= Title & Subtitle ==================================
  title: string = '';
  subtitle: string = '';
  componentTitle: string = ''
  isView: boolean = false;
  type: string = '';
  isEdit: boolean = false;

  // ======================= Left Slide Bar Checkbox ( select ảnh hưởng đến table bên trong ) ==================================
  listArea: Common[] = [
    { commonCode: 'AREA01', commonName: 'Khu vực Miền Bắc' },
    { commonCode: 'AREA02', commonName: 'Khu vực Miền Trung' },
    { commonCode: 'AREA03', commonName: 'Khu vực Miền Nam' },
    { commonCode: 'AREA04', commonName: 'Khu vực Tây Nguyên' },
  ];
  listConstruct: Common[] = [
    { commonCode: 'CONST01', commonName: 'Phương án trồng trọt' },
    { commonCode: 'CONST02', commonName: 'Phương án chăn nuôi' },
    { commonCode: 'CONST03', commonName: 'Phương án kinh doanh' },
  ];

  listConscious: Common[] = [
    { commonCode: 'T1', commonName: 'Tỉnh 1' },
    { commonCode: 'T2', commonName: 'Tỉnh 2' },
    { commonCode: 'T3', commonName: 'Tỉnh 3' },
  ];

  listCommune: Common[] = [
    { commonCode: 'P1', commonName: 'Xã 1' },
    { commonCode: 'P2', commonName: 'Xã 2' },
    { commonCode: 'P3', commonName: 'Xã 3' },
  ];

  listSelectedArea: string[] = [];
  listSelectedConstructType: string[] = [];
  areaExpanded: boolean = true;
  constructExpanded: boolean = true;

  // ====================== Form Control =============================
  formSearch!: FormGroup;

  constructor() {
    const { type } = this.data;
    this.type = type;
  }

  initForm() {
    this.formSearch = this.fb.group({
      optionCode: [''],
      creditConstructCode: [''],
      identificationNumber: [''],
      consciousCode: [''],
      communeCode: [''],
    });
  }

  getControl(controlName: string): FormControl {
    return this.formSearch.get(controlName) as FormControl;
  }

  // ====================== Load Table Data =============================
  // ====================== Table Data & Logic =============================
  mockTableData: any[] = [];
  allData: any[] = [];

  keyword = '';

  pageSize = 5;
  pageIndex = 0;
  totalRecords = 0;
  totalPages = 0;

  ngOnInit() {
    this.initForm();
    this.generateMockData();
    this.loadTableData();
    if (this.type === "principal") {
      this.componentTitle = 'Chọn hợp đồng tín dụng'
      this.title = 'Thông tin tìm kiếm'
    } else {
      this.title = 'Danh sách phương án';
      this.componentTitle = 'Chọn phương án giải ngân'
    }
  }

  generateMockData() {
    this.allData = [
      {
        projectCode: 'DA2601130100001',
        projectName: 'Phương án trồng cây Mận hoa mơ',
        area: 'Thôn 01 - Bình An',
        totalInitAmount: 210000000,
        isExpanded: true,
        checked: false,
        items: [
          {
            id: 1,
            hdtd: 'HDTD01.00003',
            customerName: 'Lê Đình Vũ',
            cccd: '035087003797',
            phone: '0964340142',
            proposedAmount: 100000000,
            disbursedAmount: 0,
            checked: false
          },
          {
            id: 2,
            hdtd: 'HDTD01.00005',
            customerName: 'Phan Hoàng Anh',
            cccd: '035087003796',
            phone: '0979340665',
            proposedAmount: 100000000,
            disbursedAmount: 0,
            checked: false
          }
        ]
      },
      {
        projectCode: 'DA2601130100003',
        projectName: 'Phương án nuôi cá trắm đen',
        area: 'Thôn 01 - Bình An',
        totalInitAmount: 200000000,
        isExpanded: true,
        checked: false,
        items: [
          {
            id: 3,
            hdtd: 'HDTD01.00003',
            customerName: 'Trần Minh Hiếu',
            cccd: '035087003796',
            phone: '0964341112',
            proposedAmount: 80000000,
            disbursedAmount: 0,
            checked: false
          }
        ]
      }
    ];
  }


  onSearch() {
    this.pageIndex = 0;
    this.loadTableData();
  }

  loadTableData() {
    const keyword = this.keyword?.toLowerCase().trim() || '';

    // 1️⃣ Filter groups + items
    const filteredGroups = this.allData.map(group => {
      const matchGroup =
        !keyword ||
        group.projectCode.toLowerCase().includes(keyword) ||
        group.projectName.toLowerCase().includes(keyword) ||
        group.area.toLowerCase().includes(keyword);

      const filteredItems = group.items.filter((item: { hdtd: string; customerName: string; cccd: string; phone: string; }) => {
        const matchItem =
          !keyword ||
          item.hdtd.toLowerCase().includes(keyword) ||
          item.customerName.toLowerCase().includes(keyword) ||
          item.cccd.toLowerCase().includes(keyword) ||
          item.phone.toLowerCase().includes(keyword);

        return matchGroup || matchItem;
      });

      return {
        ...group,
        items: filteredItems,
        isExpanded: true
      };
    }).filter(group => group.items.length > 0);

    // 2️⃣ Flatten items
    const flatItems = filteredGroups.flatMap(group =>
      group.items.map((item: any) => ({ ...item, _group: group }))
    );

    this.totalRecords = filteredGroups.length;
    this.totalPages = Math.ceil(this.totalRecords / this.pageSize);

    // 3️⃣ Paging
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    const pageItems = flatItems.slice(start, end);

    // 4️⃣ Group lại để render
    const groupMap = new Map<string, any>();

    for (const item of pageItems) {
      const g = item._group;

      if (!groupMap.has(g.projectCode)) {
        groupMap.set(g.projectCode, { ...g, items: [] });
      }

      groupMap.get(g.projectCode)!.items.push(item);
    }


    this.mockTableData = Array.from(groupMap.values());
  }


  getGroupProposedTotal(group: any): number {
    if (!group.items) return 0;
    return group.items.reduce((sum: number, item: any) => sum + (item.proposedAmount || 0), 0);
  }

  toggleGroup(group: any) {
    group.isExpanded = !group.isExpanded;
  }

  onCheckGroup(group: any, checked: boolean) {
    group.checked = checked;
    if (group.items) {
      for (const item of group.items) {
        item.checked = checked;
      }

    }

    const originGroup = this.allData.find(g => g.projectCode === group.projectCode);
    if (originGroup) {
      originGroup.checked = checked;
      for (const item of originGroup.items) {
        item.checked = checked;
      }
    }
  }


  onCheckItem(item: any, group: any, checked: boolean) {
    item.checked = checked;
    const originGroup = this.allData.find(g => g.projectCode === group.projectCode);
    if (originGroup) {
      const originItem = originGroup.items.find((i: any) => i.id === item.id);
      if (originItem) {
        originItem.checked = checked;
      }

      originGroup.checked = originGroup.items.every((i: any) => i.checked);
    }

    group.checked = group.items.every((i: any) => i.checked);
  }


  isAllGroupItemsChecked(group: any): boolean {
    return group.items && group.items.length > 0 && group.items.every((i: any) => i.checked);
  }

  isPartiallyChecked(group: any): boolean {
    if (!group.items) return false;
    const checkedCount = group.items.filter((i: any) => i.checked).length;
    return checkedCount > 0 && checkedCount < group.items.length;
  }

  onPageSizeChange() {
    this.pageIndex = 0;
    this.loadTableData();
  }

  goFirstPage() {
    this.pageIndex = 0;
    this.loadTableData();
  }

  goPrevPage() {
    if (this.pageIndex > 0) {
      this.pageIndex--;
      this.loadTableData();
    }
  }

  goNextPage() {
    if (this.pageIndex < this.totalPages - 1) {
      this.pageIndex++;
      this.loadTableData();
    }
  }

  goLastPage() {
    this.pageIndex = this.totalPages - 1;
    this.loadTableData();
  }


  searchTable() {
    this.loadTableData();
  }

  onRefresh() {
    this.initForm();
    this.listSelectedArea = [];
    this.listSelectedConstructType = [];
    this.loadTableData();
  }

  closeModal() {
    this.dialogRef.close();
  }

  save() {
    this.dialogRef.close(this.getSelectedData());
  }

  getSelectedData() {
    const result: any[] = [];

    const toBoolean = (v: any) => v === true || v === 'true' || v === 1;

    for (const group of this.allData) {
      const isGroupChecked = toBoolean(group.checked);

      const selectedItems = [];

      for (const item of group.items || []) {
        if (toBoolean(item.checked)) {
          selectedItems.push(item);
        }
      }

      if (isGroupChecked || selectedItems.length > 0) {
        result.push({
          projectCode: group.projectCode,
          projectName: group.projectName,
          area: group.area,
          checked: isGroupChecked,
          items: isGroupChecked ? group.items : selectedItems
        });
      }
    }
    return result;
  }

}
