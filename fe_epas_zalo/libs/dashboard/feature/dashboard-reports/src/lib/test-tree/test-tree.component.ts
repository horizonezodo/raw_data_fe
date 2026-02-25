import { Component } from '@angular/core';
interface TreeNode {
  name: string;
  checked?: boolean;
  children?: TreeNode[];
}

interface FlatNode {
  name: string;
  level: number;
  expandable: boolean;
  checked: boolean;
}


@Component({
  selector: 'lib-test-tree',
  templateUrl: './test-tree.component.html',
  styleUrls: ['./test-tree.component.scss'],
})
export class TestTreeComponent {

  // menuData: TreeNode[] = [
  //   {
  //     name: 'Hoạt động cho vay',
  //     children: [
  //       { name: 'Báo cáo phát sinh cho vay' },
  //       { name: 'Báo cáo lịch sử giải ngân' },
  //       { name: 'Báo cáo nợ quá hạn' }
  //     ]
  //   },
  //   {
  //     name: 'Huy động tiền gửi',
  //     children: [
  //       { name: 'Báo cáo biến động tiền gửi' },
  //       { name: 'Báo cáo sản phẩm tiền gửi' }
  //     ]
  //   },
  //   {
  //     name: 'Giao dịch khách hàng',
  //     checked: true,
  //     children: [
  //       { name: 'Đăng ký khách hàng' },
  //       { name: 'Sửa thông tin khách hàng' }
  //     ]
  //   },
  //   {
  //     name: 'Giao dịch cho vay',
  //     checked: true,
  //     children: [
  //       { name: 'Đăng ký vay vốn' },
  //       { name: 'Hình thành khoản vay' }
  //     ]
  //   }
  // ];

  menuData = [
    {
      "reportGroupName": "Hoạt động cho vay",
      "reports": [
        {
          "id": 31,
          "reportCode": "RPT.001",
          "reportGroupCode": "RG.01",
          "reportCodeName": "Báo cáo phát sinh cho vay",
          "reportGroupName": "Hoạt động cho vay",
          "dataSourceType": "MSBI",
          "templateCode": null,
          "reportSource": "eFUND.PMIS.Dashboard.V03/PMIS-Dashboard-MML/PMIS-21-MML-CV-V03"
        },
        {
          "id": 32,
          "reportCode": "RPT.002",
          "reportGroupCode": "RG.01",
          "reportCodeName": "Báo cáo lịch sử giải ngân",
          "reportGroupName": "Hoạt động cho vay",
          "dataSourceType": "TABLEAU",
          "templateCode": null,
          "reportSource": null
        }
      ]
    }
  ]

  handleNodeClick(node: TreeNode) {
    console.log('Bạn click vào node:', node);
  }

  handleCheckboxChange(node: TreeNode) {
    console.log('Trạng thái checkbox thay đổi:', node.name, '->', node.checked);
  }

}
