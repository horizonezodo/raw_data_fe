export interface MenuItem {
  menuId: string;
  parentId: string | null;
  menuName: string;
  sortNumber: number;
  icon: string;
  menuUrl: string;
  description: string;
}

export interface MenuTreeNode extends MenuItem {
  isChecked: boolean;
  children: MenuTreeNode[];
}
