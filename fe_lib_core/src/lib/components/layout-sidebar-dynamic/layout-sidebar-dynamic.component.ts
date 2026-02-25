import {
  Component,
  EventEmitter,
  HostBinding,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from "@angular/core";
import { CommonModule } from "@angular/common";
import { MatIconModule } from "@angular/material/icon";

@Component({
  selector: "lib-layout-sidebar-dynamic",
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: "./layout-sidebar-dynamic.component.html",
  styleUrls: ["./layout-sidebar-dynamic.component.scss"],
})
export class LayoutSidebarDynamicComponent implements OnChanges {
  @Input() isSidebarOpen = true;
  @Input() isIconBack = true;
  @Input() className = "";
  @Output() sidebarToggle = new EventEmitter<boolean>();

  @HostBinding("class")
  hostClass = "";

  ngOnChanges(changes: SimpleChanges) {
    if (changes["className"]) {
      this.hostClass = this.className || "";
    }
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
    this.sidebarToggle.emit(this.isSidebarOpen);
  }
}
