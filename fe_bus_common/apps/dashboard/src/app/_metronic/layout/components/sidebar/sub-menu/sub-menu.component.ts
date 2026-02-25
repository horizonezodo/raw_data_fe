import { Component, Input } from '@angular/core';
import { MenuItem } from '@mfe/service-common';


@Component({
  selector: 'app-sub-menu',
  templateUrl: './sub-menu.component.html',
  styleUrls: ['./sub-menu.component.scss']
})
export class SubMenuComponent {
  @Input() item!: MenuItem;
  @Input() menuItems: MenuItem[] = [];

  filterByParentId(parentId: number | null): MenuItem[] {
    const newMenuItems = this.menuItems.filter(item => item.parentId === parentId);
    return newMenuItems.sort((a, b) => {
      return a.sortNumber - b.sortNumber;
    });
  }


  hasChildren(parentId: number): boolean {
    return this.menuItems.some(item => item.parentId === parentId);
  }
}
