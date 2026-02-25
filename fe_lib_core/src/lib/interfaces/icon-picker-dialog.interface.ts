export interface IconPickerDialogData {
  title?: string;
  selectedIcon?: string;
  searchPlaceholder?: string;
  confirmText?: string;
  cancelText?: string;
}

export interface IconPickerDialogResult {
  icon: string;
}

export interface MaterialIcon {
  name: string;
  category?: string;
  tags?: string[];
}
