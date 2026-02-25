export interface ComCfgMenuDTO {
  id: number,
  parentId: string,
  menuId: string,
  menuName: string,
  isChecked: boolean,
  subMenu: ComCfgMenuDTO[]
}

export interface MenuItem {
  menuId: string;
  parentId: string | null;
  menuName: string;
  sortNumber: number;
  icon: string;
  menuUrl: string;
  description: string;
  isChecked?: boolean;
}

export interface MenuTreeNode extends MenuItem {
  isChecked: boolean;
  children: MenuTreeNode[];
}
