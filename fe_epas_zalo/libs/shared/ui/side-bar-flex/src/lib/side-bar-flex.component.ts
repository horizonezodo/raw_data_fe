import {Component, ViewEncapsulation} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'lib-side-bar-flex',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './side-bar-flex.component.html',
  styleUrls: ['./side-bar-flex.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SideBarFlexComponent {}
