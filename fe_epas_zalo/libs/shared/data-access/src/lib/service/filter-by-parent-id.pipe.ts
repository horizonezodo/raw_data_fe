import { Pipe, PipeTransform } from '@angular/core';
import { MenuItem } from './sidebar-menu.service';

@Pipe({
  name: 'filterByParentId'
})
export class FilterByParentIdPipe implements PipeTransform {
  transform(menuItems: MenuItem[], parentId: number | null): any[] {
    if (!menuItems) return [];
    const newMenuItems = menuItems.filter(item => item.parentId === parentId);
    return  newMenuItems.sort((a, b) => {
      return a.sortNumber - b.sortNumber
    });
  }
}
