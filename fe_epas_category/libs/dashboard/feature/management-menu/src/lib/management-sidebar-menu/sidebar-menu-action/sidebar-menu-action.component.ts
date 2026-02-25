import { Component, EventEmitter, Inject, Output } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { SidebarMenuDialogComponent } from '../sidebar-menu-dialog/sidebar-menu-dialog.component';
import { MenuItem, SidebarMenuService, ToastService } from '@mfe/service-common';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';

@Component({
  selector: 'app-sidebar-menu-action',
  templateUrl: './sidebar-menu-action.component.html',
  styleUrls: ['./sidebar-menu-action.component.scss'],
})
export class SidebarMenuActionComponent{
  @Output() loadMenu = new EventEmitter<boolean>()
  constructor(private menuService: SidebarMenuService,
              private toastService: ToastService,
              private dialog: MatDialog,
              @Inject(MAT_DIALOG_DATA) public data: MenuItem) {
  }




  deleteMenuItem(): void {
    this.menuService.deleteMenuItem(this.data?.menuId)
      .subscribe({
        next: () => {
          this.loadMenu.emit(true);
          this.menuService.changeMenuState(true);
          this.dialog.closeAll();
          this.toastService.showSuccess('Xóa thành công', 'Success');

        },
        error: () => {
          this.dialog.closeAll();
          this.toastService.showError('Xóa thất bại', 'Errors');
        }
      });
  }


  openConfirmDelete() {
    const sizeModal = MODAL_SIZE.XS;
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: sizeModal.width,
      height: sizeModal.height
    });
    dialogRef.afterClosed().subscribe({
      next: (res) => {
        if (res) {
          this.deleteMenuItem();
        }
      }
    });
  }



  openAddDialog(): void {
    const dialogRef = this.dialog.open(SidebarMenuDialogComponent, {
      width: '400px',
      data: {...this.data, action: "add"},

    });
    dialogRef.afterClosed().subscribe((res: boolean) => {
      this.dialog.closeAll();
      if (res) {
        this.loadMenu.emit(true)
      }
    });
  }

  openEditDialog(): void {
    const dialogRef = this.dialog.open(SidebarMenuDialogComponent, {
      width: '400px',
      data: this.data
    });
    dialogRef.afterClosed().subscribe((res: boolean) => {
      this.dialog.closeAll();
      if (res) {
        this.loadMenu.emit(true)
      }
    });
  }


}
