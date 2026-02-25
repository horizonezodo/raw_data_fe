import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { ReportService } from 'admin/data-access';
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

  menuTreeData: MenuTreeSelectNode[];
  menuTreeSelectionData: any;

  ngOnInit(): void {
    this.loadMenuData();
  }

  onReloadMenu(): void {
    this.loadMenuData();
  }

  loadMenuData() {
    this.reportService.getMenuReport().subscribe({
      next: (res) => {
        this.menuTreeData = res.map((item: any) => ({
          parentName: item.commonName,
          parentCode: item.commonCode,
          children: item.reportGroup.map((group: any) => ({
            childName: group.reportGroupName,
            childCode: group.reportGroupCode,
          })),
        }));
        // console.log('menuTreeData', this.menuTreeData);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching menu data:', err);
      },
    });
  }

  onSelectionChange(e: MenuTreeSelection[]) {
    this.menuTreeSelectionData = e;
  }
}
