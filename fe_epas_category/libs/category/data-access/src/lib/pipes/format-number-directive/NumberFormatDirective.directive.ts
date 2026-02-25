import { Directive, ElementRef, HostListener, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: '[libNumberFormatDirective]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberFormatDirective),
      multi: true,
    },
  ],
})
export class NumberFormatDirective implements ControlValueAccessor {
  private onChange = (_: any) => {};
  private onTouched = () => {};
  private rawValue = ''; // lưu giá trị chưa format chuẩn JS (dùng dấu . làm thập phân)

  constructor(private el: ElementRef<HTMLInputElement>) {}

  @HostListener('input')
  onInput(): void {
    const input = this.el.nativeElement;
    let inputVal = input.value;

    //console.log('[INPUT VALUE] Người dùng nhập:', inputVal);

    // Bước 1: Loại bỏ tất cả dấu chấm ('.') vì chúng là dấu phân cách hàng nghìn và sẽ được thêm lại khi hiển thị.
    inputVal = inputVal.replace(/\./g, '');

    // Bước 2: Xử lý dấu phẩy (',') làm dấu thập phân.
    // Tách chuỗi dựa trên dấu phẩy (',')
    const parts = inputVal.split(',');
    let integerPart = parts[0];
    let decimalPart = parts[1] || ''; // Lấy phần thập phân nếu có, hoặc rỗng

    // Loại bỏ mọi ký tự không phải số trong phần nguyên
    integerPart = integerPart.replace(/[^0-9]/g, '');

    // Loại bỏ mọi ký tự không phải số trong phần thập phân
    decimalPart = decimalPart.replace(/[^0-9]/g, '');

    // Xây dựng lại chuỗi 'sanitized' với dấu chấm '.' làm dấu thập phân
    // Đây là 'rawValue' chuẩn JS để sử dụng cho parseFloat
    let sanitized = integerPart;
    // Cập nhật logic tại đây: Nếu người dùng đã nhập dấu phẩy, kể cả khi phần thập phân rỗng,
    // chúng ta vẫn muốn thêm dấu chấm vào rawValue để báo hiệu đây là một số thập phân.
    if (parts.length > 1) { // Nếu có dấu phẩy ban đầu trong inputVal
      sanitized += '.';
    }
    sanitized += decimalPart; // Thêm phần thập phân (có thể rỗng)

    this.rawValue = sanitized;

    //console.log('[RAW VALUE] Sau khi sanitize:', this.rawValue);

    // Cập nhật FormControl với giá trị số hoặc null nếu không hợp lệ
    // parseFloat('123.') sẽ trả về 123
    // parseFloat('') sẽ trả về NaN
    const numericValue = parseFloat(this.rawValue);
    this.onChange(isNaN(numericValue) ? null : numericValue);
    //console.log('[FORM VALUE] Giá trị đẩy vào form:', numericValue);


    // Format hiển thị theo chuẩn Việt Nam (dấu chấm cho hàng nghìn, dấu phẩy cho thập phân)
    // Cập nhật input.value TRỰC TIẾP để giữ lại dấu phẩy nếu người dùng đang nhập
    let displayValue = this.formatNumberVi(this.rawValue);

    // Đặc biệt xử lý khi người dùng mới nhập dấu phẩy và chưa có số thập phân
    // Ví dụ: input '123,' -> rawValue '123.' -> formatNumberVi '123,'
    // Nhưng nếu input '123,4' -> rawValue '123.4' -> formatNumberVi '123,4'
    // Đảm bảo dấu phẩy vẫn hiện thị ngay cả khi decimalPart rỗng.
    // Nếu inputVal kết thúc bằng ',', và rawValue kết thúc bằng '.',
    // thì đảm bảo displayValue cũng kết thúc bằng ',' để UX tốt hơn.
    if (inputVal.endsWith(',') && !this.rawValue.endsWith('.')) {
        displayValue += ',';
    } else if (inputVal.endsWith(',') && this.rawValue.endsWith('.') && !displayValue.includes(',')) {
      // Trường hợp người dùng nhập '123,' thì displayValue sẽ là '123' (vì formatNumberVi sẽ bỏ dấu phẩy nếu decimalPart rỗng)
      // Cần đảm bảo nó hiển thị '123,'
      displayValue += ',';
    }


    // Đây là phần quan trọng để giữ lại dấu phẩy tạm thời trong input box
    // nếu người dùng đang ở giữa quá trình nhập phần thập phân.
    // Kiểm tra xem `inputVal` gốc có dấu phẩy và `decimalPart` là rỗng không.
    // Hoặc nếu `inputVal` gốc có dấu phẩy và kết thúc bằng dấu phẩy.
    // Ví dụ: người dùng nhập "123," => parts = ['123', ''] => integerPart = '123', decimalPart = ''
    // rawValue = "123."
    // formatted = "123" (vì formatNumberVi bỏ dấu phẩy nếu không có số thập phân)
    // Chúng ta muốn hiển thị "123,"
    if (inputVal.includes(',') && parts[1] === '') {
        input.value = this.formatNumberVi(integerPart) + ',';
    } else {
        input.value = displayValue;
    }


    //console.log('[DISPLAY] Giá trị hiển thị lên input:', input.value);
    //console.log('--------------------');
  }

  @HostListener('blur')
  onBlur() {
    this.onTouched();
    // Khi blur, đảm bảo giá trị hiển thị là đã format hoàn chỉnh
    if (this.rawValue) {
      this.el.nativeElement.value = this.formatNumberVi(this.rawValue);
    } else {
      this.el.nativeElement.value = ''; // Xóa nếu rawValue rỗng
    }
  }

  @HostListener('focus')
  onFocus() {
    // Khi focus, hiển thị rawValue (chuẩn JS, dấu '.' làm thập phân)
    // Nhưng để dễ chỉnh sửa cho người dùng Việt, chuyển dấu '.' thành ','
    // và bỏ dấu chấm hàng nghìn tạm thời
    if (this.rawValue) {
      // rawValue không có dấu chấm hàng nghìn. Chỉ cần thay dấu '.' bằng ','
      this.el.nativeElement.value = this.rawValue.replace('.', ',');
    } else {
      this.el.nativeElement.value = '';
    }
  }

  writeValue(value: any): void {
    if (value === null || value === undefined || value === '') {
      this.rawValue = '';
      this.el.nativeElement.value = '';
    } else {
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        this.rawValue = numericValue.toString();
        // Khi viết giá trị vào, format ngay theo chuẩn VN để hiển thị
        this.el.nativeElement.value = this.formatNumberVi(this.rawValue);
      } else {
        this.rawValue = '';
        this.el.nativeElement.value = '';
      }
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }
  setDisabledState?(isDisabled: boolean): void {
    this.el.nativeElement.disabled = isDisabled;
  }

  private formatNumberVi(value: string): string {
    if (!value) return '';

    // Giá trị 'value' ở đây là 'rawValue' (dùng dấu . làm thập phân)
    // Nếu rawValue chỉ là số nguyên (ví dụ: '123' hoặc '123.')
    if (!value.includes('.')) {
      // Đảm bảo không có dấu chấm trong phần nguyên trước khi định dạng hàng nghìn
      let integerPartOnly = value.replace(/[^0-9]/g, '');
      return integerPartOnly.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    const parts = value.split('.');
    let integerPart = parts[0];
    const decimalPart = parts[1]; // Có thể là chuỗi rỗng nếu value kết thúc bằng '.'

    // Thêm dấu phân cách hàng nghìn bằng dấu . vào phần nguyên
    integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    // Nối phần nguyên với phần thập phân, dùng dấu , làm phân cách thập phân khi hiển thị
    // Chỉ thêm phần thập phân nếu nó tồn tại (không phải undefined và không phải rỗng)
    // Hoặc nếu giá trị ban đầu có dấu chấm (rawValue.includes('.')) nghĩa là người dùng đang nhập phần thập phân
    if (decimalPart !== undefined) { // Có nghĩa là rawValue có dấu '.'
      return `${integerPart},${decimalPart}`;
    } else {
      return integerPart;
    }
  }
}
