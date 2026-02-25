import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SystemParamComponent } from './system-param/system-param.component';
import { SystemParamDetailComponent } from './system-param/system-param-detail/system-param-detail.component';
import { ButtonFlexComponent } from 'button-flex';
import { MatPaginatorModule } from '@angular/material/paginator';
import { TableBeComponent } from 'table-be';
import { TitleFlexComponent } from 'title-flex';
import { BtnComponent } from 'btn';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { manageParamRoute } from './lib.route.js';
import { TableBeFlexComponent } from 'table-be-flex';
import { CustomPaginatorComponent } from './system-param/custom-paginator/custom-paginator.component';
import { MatIconModule } from '@angular/material/icon';

@NgModule({
  imports: [
    RouterModule.forChild(manageParamRoute),
    CommonModule,
    ButtonFlexComponent,
    MatIconModule,
    MatPaginatorModule,
    TitleFlexComponent,
    BtnComponent,
    ReactiveFormsModule,
    TableBeFlexComponent,
    CustomPaginatorComponent,
    TableBeComponent

  ],
  declarations: [SystemParamComponent, SystemParamDetailComponent],
})
export class ManageParamModule {}
