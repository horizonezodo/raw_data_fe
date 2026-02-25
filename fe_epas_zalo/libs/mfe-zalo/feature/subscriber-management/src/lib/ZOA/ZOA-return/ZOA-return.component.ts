import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface ZOAReturnData {
  title: string;
  subTitle: string;
}

@Component({
  selector: 'lib-zoa-return',
  templateUrl: './ZOA-return.component.html',
  styleUrls: ['./ZOA-return.component.scss'],
})
export class ZOAReturnComponent implements OnInit {
  title = '';
  subTitle = '';

  constructor(
    private dialogRef: MatDialogRef<ZOAReturnComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ZOAReturnData
  ) {
    if (data) {
      this.title = data.title;
      this.subTitle = data.subTitle;
    }
  }

  ngOnInit(): void {
    console.log('Data received:', this.data);
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
