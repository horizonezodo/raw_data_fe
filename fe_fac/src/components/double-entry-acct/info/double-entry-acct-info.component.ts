import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BtnComponent } from '@epas/core';

@Component({
  selector: 'app-double-entry-acct-info',
  imports: [CommonModule, BtnComponent],
  templateUrl: './double-entry-acct-info.component.html',
})
export class DoubleEntryAcctInfoComponent {
  private readonly router = inject(Router);


  onAdd(): void {

    this.router.navigate(['double-entry-acct/init']);
  }
}
