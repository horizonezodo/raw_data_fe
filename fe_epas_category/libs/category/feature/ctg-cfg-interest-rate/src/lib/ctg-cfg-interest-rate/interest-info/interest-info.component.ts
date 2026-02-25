import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import {
  CtgCfgInterestRateDtlModel,
  CtgCfgInterestRateDtlService,
  CtgCfgInterestRateModel,
} from 'category-data-access';
import {
  ActionTbbeConfig,
  ColumnsTbbeConfig,
  CustomTbBeComponent,
  SearchChangedEvent,
  TbbeConfig,
} from 'custom-tb-be';
import { Action, ToastService } from '@mfe/service-common';
import { ReplaySubject, takeUntil } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { MODAL_SIZE } from 'regex';
import { ConfirmDialogComponent } from 'confirm-dialog';

@Component({
  selector: 'lib-interest-info',
  templateUrl: './interest-info.component.html',
  styleUrls: ['./interest-info.component.scss'],
})
export class InterestInfoComponent implements OnInit, OnDestroy,OnChanges {
  @ViewChild(CustomTbBeComponent) child!: CustomTbBeComponent;
  @Input() interestCode: string;
  @Input() isEdit:boolean;
  @Input() isView:boolean;
  @Input() isAdd:boolean;
  @Input() isByBalance:boolean;
  interestRate:CtgCfgInterestRateModel;
  @Output() dataReady = new EventEmitter<any>();
  isAddRow:boolean;
  currentPage: number = 0;
  totalItems: number = 0;
  isLoading = false;

  pageSizes = [5, 10, 25, 100];

  pageIndex: number = 0;
  pageSize: number = 10;
  searchTerm: string = '';
  totalElements: number = 1;

  ctgCfgInterestRateDtl: CtgCfgInterestRateDtlModel[] = [{}];

  tbConfig: TbbeConfig = {
    sort: false,
    downloadExcel: false,
    paginator: true,
    viewColumn: false,
    search: true,
    stt: true,
    emitOnSortChange: false,
    selectedOne: false,
  };

  columns: ColumnsTbbeConfig[] = [
    {
      key: 'id',
      label: '',
      type: 'input',
      width: '0px',
      typeInput: 'number',
    },

    {
      key: 'interestRate',
      label: 'Lãi suất',
      type: 'input',
      width: '50px',
      typeInput: 'number',
    },
    {
      key: 'negotiatedRate',
      label: 'Lãi suất thỏa thuận',
      type: 'input',
      typeInput: 'number',
        width: '70px',
    },
    {
      key: 'previousRate',
      label: 'Lãi suất liền kề',
      type: 'input',
      width: '50px',
      typeInput: 'number',
    },
    {
      key: 'effectiveDate',
      label: 'Ngày áp dụng',
      type: 'input',
      width: '110px',
      typeInput: 'date',
    },
    {
      key: 'amountFrom',
      label: 'Số dư từ',
      type: 'input',
      width: '95px',
      typeInput: 'number',
    },
    {
      key: 'amountTo',
      label: 'Số dư đến',
      width: '95px',
      type: 'input',
      typeInput: 'number',
    },
    {
      key: 'docNo',
      label: 'Số văn bản quy định',
       width: '80px',
      type: 'input',
      typeInput:'text'
    },
    {
      key: 'docEffectiveDate',
      label: 'Ngày hiệu lực văn bản',
      width: '110px',
      type: 'input',
      typeInput: 'date',
    },
  ];

  // getNewColumns(){
  //   this.columns=[
  //     {
  //     key: 'interestRateFormat',
  //     label: 'Lãi suất',
    
  //     width: '50px',
     
  //   },
  //   {
  //     key: 'negotiatedRateFormat',
  //     label: 'Lãi suất thỏa thuận',
    
     
  //   },
  //   {
  //     key: 'previousRateFormat',
  //     label: 'Lãi suất liền kề',
    
  //     width: '60px',
     
  //   },
  //   {
  //     key: 'effectiveDate',
  //     label: 'Ngày áp dụng',
  //     type:'date',
  //     width: '110px',
    
  //   },
  //   {
  //     key: 'amountFrom',
  //     label: 'Số dư từ',
    
  //     width: '95px',
   
  //   },
  //   {
  //     key: 'amountTo',
  //     label: 'Số dư đến',
  //     width: '95px',
     
  //   },
  //   {
  //     key: 'docNo',
  //     label: 'Số văn bản quy định',
  //     width: '95px',
      
     
  //   },
  //   {
  //     key: 'docEffectiveDate',
  //     label: 'Ngày hiệu lực văn bản',
  //     width: '110px',
  //     type:'date'
  //   },
  //   ]
  // }

  actions: ActionTbbeConfig[] = [
    {
      type: 'add',
      onClick: (row: CtgCfgInterestRateDtlModel) => this.addRow(),
    },
    {
      type: 'delete',
      onClick: (row: CtgCfgInterestRateDtlModel) => this.openConfirmDelete(row),
    },
  ];

  private destroyed$: ReplaySubject<false> = new ReplaySubject(1);

  constructor(
    private dialog: MatDialog,
    private ctgCfgInterestRateDtlService: CtgCfgInterestRateDtlService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}


  getData() {
    this.isLoading = true;
    const params: any = {
     interestCode:this.interestCode,
      keyword: this.searchTerm,
      page: this.pageIndex,
      size: this.pageSize,
      sort: 'asc',
    };
    
    this.filter = this.searchTerm;
    this.ctgCfgInterestRateDtlService.getDetail(params).subscribe({
      next: (res) => {
        this.ctgCfgInterestRateDtl = res.data.content;
         this.denormalizeRates(this.ctgCfgInterestRateDtl)
        this.ctgCfgInterestRateDtl.forEach((item)=>{
          item.interestRateFormat=item.interestRate+'%';
          item.negotiatedRateFormat=item.negotiatedRate+'%';
          item.previousRateFormat=item.previousRate+'%';
         
          
        })
        

        if(this.ctgCfgInterestRateDtl.length===0){
          this.ctgCfgInterestRateDtl=[{}]
          
        }
         this.oldData=this.ctgCfgInterestRateDtl

       

        
        this.totalElements = res.data.totalElements;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        console.log(err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  getAll(){
    this.isLoading = true;
    const params: any = {
      interestCode:this.interestCode,
      keyword: this.searchTerm,
    };
    
    this.ctgCfgInterestRateDtlService.getAll(params).subscribe({
      next: (res) => {
        this.oldData=res.data;
      
        
         if(this.ctgCfgInterestRateDtl.length===0){
          this.ctgCfgInterestRateDtl=[{}]
           this.oldData=this.ctgCfgInterestRateDtl
        }
        this.denormalizeRates(this.oldData)
       
       
        
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.toastService.showError('Lỗi tải dữ liệu', 'Thất bại');
        console.log(err.message);
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  getReqInterestRateDtl() {
    this.oldData=this.ctgCfgInterestRateDtl
    this.normalizeRates(this.oldData)
    this.oldData.forEach((item) => {
      (item.interestCode = this.interestRate.interestCode),
        (item.orgCode = this.interestRate.orgCode),
        (item.isActive = this.interestRate.isActive);
    });

   
  }

  isCheck:boolean=false;
  createInterestRateDtl() {
    

   this.child.markAllTouched(); // tô đỏ các input trống
   this.child.checkUnique();
   if(!this.checkAmount(this.oldData)){
    this.toastService.showWarning('Số dư từ không được vượt quá số dư đến!', 'Cảnh báo');
    return; // chặn lưu
   }
   if(!this.checkUnique(this.oldData)){
    this.toastService.showWarning('Thông tin lãi suất đã tồn tại.', 'Cảnh báo');
    return; // chặn lưu
   }
  if (!this.child.isValid()) {
    this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
    return; // chặn lưu
  }
  this.isCheck=true;
   this.getReqInterestRateDtl();
  
    this.ctgCfgInterestRateDtlService
      .create(this.oldData)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          
          this.toastService.showSuccess('Tạo mới thành công', 'Success');

          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.toastService.showError('Lỗi tạo mới dữ liệu', 'Errors');
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  isUpdate:boolean=true;


    onUpdate() {
      this.child.markAllTouched(); 
      if (!this.child.isValid()) {
          this.toastService.showWarning('Vui lòng nhập đầy đủ thông tin bắt buộc!', 'Cảnh báo');
          return; // chặn lưu
        }
       this.child.checkUnique();
       this.child.checkAmount();
       if(!this.checkAmount(this.oldData)){
        this.child.isCheckAmount=false;
      this.toastService.showWarning('Số dư từ không được vượt quá số dư đến!', 'Cảnh báo');
      return; // chặn lưu
    }
    if(!this.child.check){
      this.toastService.showWarning('Thông tin lãi suất đã tồn tại.', 'Cảnh báo');
      return; // chặn lưu
    }
        
        
    this.isCheck=true;
    this.deleteId.forEach((item)=>{
      this.deleteById(item);
    })
    this.getReqInterestRateDtl();
      this.ctgCfgInterestRateDtlService
        .update(this.ctgCfgInterestRateDtl)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: (res: any) => {
            this.cdr.detectChanges();
            this.toastService.showSuccess('Sửa thành công', 'Success');
            return;
          },
          error: () => {
            this.isLoading = false;
            this.cdr.detectChanges();
            return;
          },
        });
  }

checkAmount(check: CtgCfgInterestRateDtlModel[]): boolean {
  
  return check.every(item => item.amountFrom <= item.amountTo);
}
checkUnique(data: CtgCfgInterestRateDtlModel[]): boolean {
  const seen = new Set<string>();

  for (const item of data) {
    // Nếu cả 3 trường đều có giá trị thì mới tạo key
    if (
      item.amountFrom != null &&
      item.amountTo != null &&
      item.effectiveDate != null &&
      item.effectiveDate !== undefined
    ) {
      const key = `${item.amountFrom}|${item.amountTo}|${item.effectiveDate}`;

      if (seen.has(key)) {
        return false; // phát hiện trùng
      }
      seen.add(key);
    }
  }

  return true; // không có dòng nào trùng
}



  deleteById(id:number){

     this.ctgCfgInterestRateDtlService
     .deleteById(id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (res: any) => {
          this.isLoading = false;
          this.cdr.detectChanges();
          
          this.getData();
          return;
        },
        error: () => {
          this.isLoading = false;
          this.cdr.detectChanges();
          return;
        },
      });
    
  }


  onSearchChanged(dataSearch: SearchChangedEvent): void {
    this.pageIndex = dataSearch.paginator.pageIndex;
    this.pageSize = dataSearch.paginator.pageSize;

    if(this.searchTerm!=dataSearch.searchTerm){
      this.searchTerm = dataSearch.searchTerm;
      this.getData();
    }
    
    
    if(this.isAdd||this.isEdit){
      this.ctgCfgInterestRateDtl=this.oldData.slice(Number(this.pageIndex) * Number(this.pageSize),Number(this.pageIndex) * Number(this.pageSize) + Number(this.pageSize))
      
    }
    else{
      this.getData();

    }
    
  }

  resetPage() {
    (this.currentPage = 0), (this.pageSize = 10);
  }

  filter: string;

  deleteId:number[]=[];

  openConfirmDelete(row: CtgCfgInterestRateDtlModel) {
   
    if(this.isEdit){
      if(row.id!=null){
        this.deleteId.push(row.id);
      }
        this.deleteData(row);     
    }
    else{
      this.deleteData(row);
    }

  }

  deleteData(row: CtgCfgInterestRateDtlModel) {

    // Xóa trong oldData
      if(this.totalElements>1){
        const index = this.oldData.findIndex((item) =>
      item.amountFrom === row.amountFrom &&
      item.amountTo === row.amountTo &&
      item.docNo === row.docNo &&
      item.effectiveDate === row.effectiveDate &&
      item.interestRate === row.interestRate &&
      item.negotiatedRate === row.negotiatedRate &&
      item.previousRate === row.previousRate
    );

    if (index !== -1) {
      this.oldData.splice(index, 1); // chỉ xóa 1 phần tử đầu tiên khớp
    }


    
    this.totalElements = this.oldData.length;
    // Xóa trong ctgCfgInterestRateDtl
    const index1 = this.ctgCfgInterestRateDtl.findIndex((item) =>
      item.amountFrom === row.amountFrom &&
      item.amountTo === row.amountTo &&
      item.docNo === row.docNo &&
      item.effectiveDate === row.effectiveDate &&
      item.interestRate === row.interestRate &&
      item.negotiatedRate === row.negotiatedRate &&
      item.previousRate === row.previousRate
    );

    if (index1 !== -1) {
      this.ctgCfgInterestRateDtl.splice(index1, 1); // chỉ xóa 1 phần tử đầu tiên khớp
    }

    


    this.totalElements = this.oldData.length;
    }
    if(this.isAdd||this.isEdit){
        this.ctgCfgInterestRateDtl=this.oldData.slice(Number(this.pageIndex) * Number(this.pageSize),Number(this.pageIndex) * Number(this.pageSize) + Number(this.pageSize))
        
      }

  }


  oldData: CtgCfgInterestRateDtlModel[] = this.ctgCfgInterestRateDtl;

  addRow() {
    // const newRow: CtgCfgInterestRateDtlModel = {};
    // this.ctgCfgInterestRateDtl = [...this.ctgCfgInterestRateDtl, newRow];
   
    // this.totalElements = this.ctgCfgInterestRateDtl.length;
       
    const newRow: CtgCfgInterestRateDtlModel = {};
    this.oldData = [...this.oldData, newRow];
    this.ctgCfgInterestRateDtl=this.oldData.slice(0,this.pageSize);

    
   
    this.totalElements = this.oldData.length;
  
    if (this.isAdd || this.isEdit) {
      const pageCount = Math.ceil(this.totalElements / this.pageSize); // tổng số trang
      this.pageIndex = pageCount - 1; // gán pageIndex về trang cuối
      const begin = this.pageIndex * this.pageSize; // index bắt đầu
      this.ctgCfgInterestRateDtl = this.oldData.slice(begin, this.totalElements);
    }

    this.isAddRow=true;

  }

  onDataSubmit(data: any[]): void {
    
    this.ctgCfgInterestRateDtl = data;
        
    this.oldData=this.ctgCfgInterestRateDtl;
  }

  // Chuyển string VN -> number
  convertVNStringToNumber(value: any): number | null {
    if (value === null || value === undefined) return null;
    const strValue = String(value).trim(); // đảm bảo là string
    const numberValue = parseFloat(strValue.replace(/\./g, '').replace(',', '.'));
    return isNaN(numberValue) ? null : numberValue;
  }

  // Ví dụ cập nhật toàn bộ object
  normalizeRates(rows: any[]) {
    rows.forEach(row => {
      row.interestRate = this.convertVNStringToNumber(row.interestRate);
      row.negotiatedRate = this.convertVNStringToNumber(row.negotiatedRate);
      row.previousRate = this.convertVNStringToNumber(row.previousRate);
      row.amountFrom = this.convertVNStringToNumber(row.amountFrom);
      row.amountTo = this.convertVNStringToNumber(row.amountTo);
    });
  }

  convertNumberToVNString(value: any): string | null {
    if (value === null || value === undefined || value === '') return null;
    const numValue = Number(value);
    if (isNaN(numValue)) return null;

    // format theo chuẩn VN
    return numValue.toLocaleString('vi-VN', { useGrouping: true, maximumFractionDigits: 20 });
  }

  denormalizeRates(rows: any[]) {
    rows.forEach(row => {
      row.interestRate   = this.convertNumberToVNString(row.interestRate);
      row.negotiatedRate = this.convertNumberToVNString(row.negotiatedRate);
      row.previousRate   = this.convertNumberToVNString(row.previousRate);
      row.amountFrom     = this.convertNumberToVNString(row.amountFrom);
      row.amountTo       = this.convertNumberToVNString(row.amountTo);
    });
  }


  ngOnInit(): void {
    // this.getData();
   
  }
  ngOnDestroy(): void {
    this.destroyed$.complete();
    this.destroyed$.unsubscribe();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['interestCode']?.currentValue) {
    if(this.isEdit){
      this.getData();
      this.getAll();
    }
    else if(this.isView){
      // this.getNewColumns();
      this.actions=[];
      this.getData();
    }
    }
  }
}
