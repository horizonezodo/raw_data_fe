import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AreaComponent } from './area/area.component';
import { AreaDetailComponent } from './area-detail/area-detail.component';
import { ReactiveFormsModule } from '@angular/forms';
import { TbBeComponent } from 'tb-be';
import { TitleFlexComponent } from 'title-flex';
import { BtnComponent } from 'btn';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { RouterModule } from '@angular/router';
import { areaRoutes } from './lib.routes';
import { SideBarFlexComponent } from 'side-bar-flex';
import { MatIconModule } from '@angular/material/icon';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(areaRoutes),
    ReactiveFormsModule,
    TbBeComponent,
    TitleFlexComponent,
    BtnComponent,
    MatCheckboxModule,
    SideBarFlexComponent,
    MatIconModule,
  ],
  declarations: [AreaComponent, AreaDetailComponent],
})
export class AreaModule {}
