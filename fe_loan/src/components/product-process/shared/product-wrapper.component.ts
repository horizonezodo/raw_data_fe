import { CommonModule, Location } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { MODAL_SIZE } from '@epas/core';
import { ProductProcessApprovalComponent } from '../register/approve/product-process-approval/product-process-approval.component';

@Component({
  selector: 'app-product-wrapper',
  imports: [CommonModule],
  template: '<div></div>',
})
export class ProductWrapperComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly location = inject(Location);
  private readonly dialog = inject(MatDialog);

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const taskId = params['taskId'];

      // Note: This wrapper component is deprecated. With the new nested route structure,
      // components are loaded directly by their routes instead of through this wrapper.
      // This component is kept for backwards compatibility if needed in the future.

      const dialogRef = this.dialog.open(ProductProcessApprovalComponent, {
        ...MODAL_SIZE.FULL_SCREEN,
        data: { taskId },
      });

      dialogRef.afterClosed().subscribe(() => {
        this.location.back();
      });
    });
  }
}


