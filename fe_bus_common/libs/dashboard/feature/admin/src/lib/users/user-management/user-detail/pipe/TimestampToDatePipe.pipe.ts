import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timestampToDatePipe',
  standalone: true,
})
export class TimestampToDatePipe implements PipeTransform {

  transform(value: number, format: string = 'MM/dd/yyyy, hh:mm:ss a'): string | null {
    if (!value) return null;
    const date = new Date(value);
    return new Intl.DateTimeFormat('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }).format(date);
  }
}
