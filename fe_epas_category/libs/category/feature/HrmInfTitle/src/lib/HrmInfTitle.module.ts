import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TbBeComponent } from 'tb-be';
import { TitleFlexComponent } from 'title-flex';
import { BtnComponent } from 'btn';
import { MatExpansionModule } from '@angular/material/expansion';
import { ReactiveFormsModule } from '@angular/forms';
import { HrmInfTitleComponent } from './HrmInfTitle/HrmInfTitle.component';
import { HrmInfTitleRouter } from './lib.router';
import { HrmInfTitleDetailComponent } from './HrmInfTitle/HrmInfTitleDetail/HrmInfTitleDetail.component';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(HrmInfTitleRouter),
    TbBeComponent,
    TitleFlexComponent,
    BtnComponent,
    MatExpansionModule,
    ReactiveFormsModule,
  ],
  declarations: [HrmInfTitleComponent, HrmInfTitleDetailComponent],
  exports: [],
})
export class HrmInfTitleModule {}
