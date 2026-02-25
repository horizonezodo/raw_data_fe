import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { MenuItem, ResponseData, SidebarMenuService } from '@mfe/service-common';
import { UserMenuService } from 'admin/data-access';

@Component({
  selector: 'app-sidebar-menu',
  templateUrl: './sidebar-menu.component.html',
  styleUrls: ['./sidebar-menu.component.scss']
})
export class SidebarMenuComponent implements OnInit {
  menu: MenuItem[] = [];

  constructor(private cdr: ChangeDetectorRef,
              private menuService: SidebarMenuService,
              private userMenuService: UserMenuService) {

  }

  ngOnInit(): void {
    this.getMenuItems();
    this.loadMenu();
  }


  getMenuItems(): void {
    this.userMenuService.getMenuByUser().subscribe((res: ResponseData<MenuItem[]>) => {
      this.menu = res.data;
      this.cdr.detectChanges();
    });
  }

  loadMenu() {
    this.menuService.currentState.subscribe((state) => {
      if(state) {
        this.getMenuItems();
      }
    })
  }
}
