import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";
import { MatIconModule } from "@angular/material/icon";
import { MatTooltipModule } from "@angular/material/tooltip";

import {
  BtnVariant,
  BtnSize,
  BtnColor,
  BtnCustomType,
} from "../../interfaces/btn.interface";

@Component({
  selector: "lib-btn",
  standalone: true,
  imports: [CommonModule, MatIconModule, MatTooltipModule],
  templateUrl: "./btn.component.html",
  styleUrls: ["./btn.component.scss"],
})
export class BtnComponent {
  @Input() class = "";
  @Input() width = "";
  @Input() type: BtnVariant = "normal";
  @Input() size: BtnSize = "sm";
  @Input() color: BtnColor = "primary";
  @Input() tooltip?: string;
  @Input() icon?: string;
  @Input() customType?: BtnCustomType;
  @Input() bgColorHex?: string;
  @Input() colorTextHex?: string;
  @Input() disabled: boolean | string | null = null;
  @Input() loading = false;
  @Output() clicked = new EventEmitter<Event>();

  private readonly CUSTOM_TYPE_MAP: Record<
    Exclude<BtnCustomType, string>,
    { color: string; icon: string }
  > = {
    complete: { color: "#28a745", icon: "check" },
    cancel: { color: "#dc3545", icon: "close" },
    back: { color: "#ffc107", icon: "arrow_back" },
    loan: { color: "#007bff", icon: "description" },
    save: { color: "#17a2b8", icon: "save" },
    add: { color: "#007bff", icon: "add" },
    delete: { color: "#dc3545", icon: "delete" },
  };

  get isDisabled(): boolean {
    return this.loading || this.disabled === true || this.disabled === "";
  }

  get buttonClasses(): string[] {
    return [
      ...this.resolveBaseClasses(),
      ...this.resolveVariantClasses(),
      ...this.resolveSizeClasses(),
      ...this.resolveCustomClasses(),
    ];
  }

  get iconClasses(): Record<string, boolean> {
    return {
      "icon-sm": this.size === "sm",
      "icon-md": this.size === "md",
      "icon-lg": this.size === "lg",
    };
  }

  get resolvedIcon(): string {
    if (this.loading) return "hourglass_empty";
    if (this.icon) return this.icon;
    return this.customTypeIcon ?? "";
  }

  get customStyles(): Record<string, string> {
    const styles: Record<string, string> = {};
    const bgColor = this.resolveBackgroundColor();

    if (!bgColor) return styles;

    this.applyBackgroundStyles(styles, bgColor);
    this.applyTextStyles(styles, bgColor);

    return styles;
  }

  onClick(event: Event): void {
    if (!this.isDisabled) {
      this.clicked.emit(event);
    }
  }

  private isValidCustomType(
    type: BtnCustomType | undefined
  ): type is keyof typeof this.CUSTOM_TYPE_MAP {
    return type !== undefined && type in this.CUSTOM_TYPE_MAP;
  }

  private resolveBaseClasses(): string[] {
    return this.bgColorHex || this.customType
      ? ["btn-custom"]
      : [`btn-${this.color}`];
  }

  private resolveVariantClasses(): string[] {
    if (this.type === "light") return [`btn-light-${this.color}`];
    if (this.type === "outline") return [`btn-outline-${this.color}`];
    return [];
  }

  private resolveSizeClasses(): string[] {
    return [`btn-${this.size}`];
  }

  private resolveCustomClasses(): string[] {
    return this.class ? [this.class] : [];
  }

  private resolveBackgroundColor(): string | undefined {
    if (this.bgColorHex) return this.bgColorHex;
    if (this.isValidCustomType(this.customType)) {
      const config = this.CUSTOM_TYPE_MAP[this.customType] as {
        color: string;
        icon: string;
      };
      return config.color;
    }
    return undefined;
  }

  private get customTypeIcon(): string | undefined {
    if (!this.isValidCustomType(this.customType)) return undefined;
    const config = this.CUSTOM_TYPE_MAP[this.customType] as {
      color: string;
      icon: string;
    };
    return config.icon;
  }

  private applyBackgroundStyles(
    styles: Record<string, string>,
    bgColor: string
  ): void {
    styles["background-color"] =
      this.type === "outline" ? "transparent" : bgColor;

    styles["--hover-bg-color"] = this.adjustColor(
      bgColor,
      this.type === "light" ? 20 : -20
    );

    if (this.type === "outline") {
      styles["border"] = `1px solid ${bgColor}`;
    }
  }

  private applyTextStyles(
    styles: Record<string, string>,
    bgColor: string
  ): void {
    if (this.customType === "back") {
      styles["color"] = "#000";
      styles["--hover-text-color"] = "#333";
      return;
    }

    if (this.colorTextHex) {
      styles["color"] = this.colorTextHex;
      styles["--hover-text-color"] = this.adjustColor(
        this.colorTextHex,
        this.type === "light" ? -10 : 20
      );
      return;
    }

    if (this.type === "outline") {
      styles["color"] = bgColor;
      styles["--hover-text-color"] = "#ffffff";
    } else {
      styles["color"] = "#ffffff";
      styles["--hover-text-color"] = "#e0e0e0";
    }
  }

  private adjustColor(hex: string, amount: number): string {
    let color = hex.replace("#", "");
    const num = Number.parseInt(color, 16);

    const r = Math.min(255, Math.max(0, (num >> 16) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0xff) + amount));
    const b = Math.min(255, Math.max(0, (num & 0xff) + amount));

    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
  }
}
