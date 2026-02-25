import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { FilterByParentIdPipe } from './service';

@NgModule({
  imports: [CommonModule, MatDialogModule],

  declarations: [FilterByParentIdPipe],
  exports: [
    FilterByParentIdPipe
  ]
})
export class ServiceModule {}
