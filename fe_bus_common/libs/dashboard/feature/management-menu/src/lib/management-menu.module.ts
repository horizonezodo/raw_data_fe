import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ManagementSidebarMenuComponent } from './management-sidebar-menu/management-sidebar-menu.component';
import { SidebarMenuDialogComponent } from './management-sidebar-menu/sidebar-menu-dialog/sidebar-menu-dialog.component';
import { SidebarMenuActionComponent } from './management-sidebar-menu/sidebar-menu-action/sidebar-menu-action.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { ButtonFlexComponent } from 'button-flex';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { ErrorsFlexComponent } from 'errors-flex';
import { CdkDrag, CdkDropList } from '@angular/cdk/drag-drop';
import { BtnComponent } from 'btn';
import { RouterModule } from '@angular/router';
import { menuRoutes } from './lib.routes';

import { TitleFlexComponent } from 'title-flex';
import { ManagementSubMenuComponent } from './management-sidebar-menu/management-sub-menu/management-sub-menu.component';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(menuRoutes),
    ReactiveFormsModule,
    MatInputModule,
    MatDialogModule,
    MatCheckboxModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    ButtonFlexComponent,
    BtnComponent,
    ErrorsFlexComponent,
    CdkDrag,
    CdkDropList,
    TitleFlexComponent,
  ],
  declarations: [
    ManagementSubMenuComponent,
    ManagementSidebarMenuComponent,
    SidebarMenuDialogComponent,
    SidebarMenuActionComponent,
  ],
  exports: [ManagementSidebarMenuComponent, SidebarMenuActionComponent],
})
export class ManagementMenuModule {}
