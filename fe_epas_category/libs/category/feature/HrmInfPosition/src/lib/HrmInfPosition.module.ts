import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TbBeComponent } from 'tb-be';
import { TitleFlexComponent } from 'title-flex';
import { BtnComponent } from 'btn';
import { MatExpansionModule } from '@angular/material/expansion';
import { ReactiveFormsModule } from '@angular/forms';
import { HrmInfPositionComponent } from './HrmInfPosition/HrmInfPosition.component';
import { HrmInfRouter } from './lib.router';
import { HrmInfPositionDetailComponent } from './HrmInfPosition/HrmInfPositionDetail/HrmInfPositionDetail.component';
@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(HrmInfRouter),
    TbBeComponent,
    TitleFlexComponent,
    BtnComponent,
    MatExpansionModule,
    ReactiveFormsModule,
  ],
  declarations: [HrmInfPositionComponent, HrmInfPositionDetailComponent],
  exports: [],
})
export class HrmInfPositionModule {}
