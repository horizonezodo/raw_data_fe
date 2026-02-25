export interface MenuTreeSelectNode {
  parentName: string; // Tên của nhóm cha
  parentCode: string; // Mã định danh duy nhất của nhóm cha
  children: {
    childName: string; // Tên của phần tử con
    childCode: string; // Mã định danh duy nhất của phần tử con
  }[]; // Danh sách các phần tử con
}

export interface MenuTreeSelection {
  parentCode: string;
  listChildCode: string[];
}