import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-nx-welcome',
  template: `
    <h2>test3</h2>
    <a href="http://localhost:4200/category">ABC</a><br>
    <a routerLink="/category">Category</a>
  `,
  styles: [],
  // encapsulation: ViewEncapsulation.None,
})
export class NxWelcomeComponent {}
