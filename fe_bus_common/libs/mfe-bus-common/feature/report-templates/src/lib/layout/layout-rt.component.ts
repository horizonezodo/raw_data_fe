import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { ReportService } from 'data-access';
import { MenuTreeSelection, MenuTreeSelectNode } from 'menu-tree-select';

@Component({
  selector: 'lib-layout-rt',
  templateUrl: './layout-rt.component.html',
  styleUrls: ['./layout-rt.component.scss'],
})
export class LayoutRtComponent implements OnInit {
  constructor(
    private reportService: ReportService,
    private cdr: ChangeDetectorRef
  ) {}
  title: string = 'Danh sách báo cáo';
  subtitle: string = '';
  isSidebarOpen: boolean = true;
  reportType: string = '';
  groupCode: string = '';
  nodes: MenuTreeSelectNode[] = []; // Khởi tạo danh sách node
  checkedMap: { [key: string]: boolean } = {};

  menuTreeData: MenuTreeSelectNode[];
  menuTreeSelectionData: any;

  ngOnInit(): void {
    this.loadMenuData();
  }

  onCheckChange() {
    // Xử lý logic khi có sự thay đổi
  }
  onReloadMenu(): void {
    this.loadMenuData();
  }

  loadMenuData() {
    this.reportService.getMenuReport().subscribe({
      next: (res) => {
        this.menuTreeData = res.map((item: any) => ({
          name: item.commonName,
          code: item.commonCode,
          expanded: true,
          children: item.reportGroup.map((group: any) => ({
            expanded: true,
            name: group.reportGroupName,
            code: group.reportGroupCode,
            parentCode: item.commonCode,
            uniqueKey: `${item.commonCode}:${group.reportGroupCode}`,
          })),
          uniqueKey: item.commonCode,
        }));

        // Khởi tạo checkedMap với tất cả các uniqueKey được tích
        this.checkedMap = {};
        const setCheckedMap = (nodes: MenuTreeSelectNode[]) => {
          for (const node of nodes) {
            if (node.uniqueKey) {
              this.checkedMap[node.uniqueKey] = true;
            }
            if (node.children && node.children.length) {
              setCheckedMap(node.children);
            }
          }
        };
        setCheckedMap(this.menuTreeData);
        this.onSelectionChange();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching menu data:', err);
      },
    });
  }

  onSelectionChange() {
    const selected = this.getCheckedNodes(this.menuTreeData);
    this.menuTreeSelectionData = this.transformSelectedNodes(selected);
  }

  getCheckedNodes(nodes: MenuTreeSelectNode[]): MenuTreeSelectNode[] {
    const result: MenuTreeSelectNode[] = [];

    for (const node of nodes) {
      if (this.checkedMap[node.uniqueKey!]) {
        result.push(node);
      }
      if (node.children && node.children.length) {
        result.push(...this.getCheckedNodes(node.children));
      }
    }

    return result;
  }

  transformSelectedNodes(
    nodes: MenuTreeSelectNode[]
  ): { reportType: string; listGroupCode: string[] }[] {
    const result: { [key: string]: string[] } = {};

    for (const node of nodes) {
      const parts = node.uniqueKey.split(':');
      if (parts.length === 1) {
        // Đây là node cha (reportType)
        if (!result[node.code]) {
          result[node.code] = [];
        }
      } else if (parts.length === 2) {
        // Đây là node con (reportGroup)
        const parentCode = parts[0];
        if (!result[parentCode]) {
          result[parentCode] = [];
        }
        result[parentCode].push(node.code);
      }
    }

    return Object.entries(result).map(([reportType, listGroupCode]) => ({
      reportType,
      listGroupCode,
    }));
  }
}
