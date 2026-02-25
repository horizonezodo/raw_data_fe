import { TimestampToDatePipePipe } from './TimestampToDatePipe.pipe';

describe('TimestampToDatePipePipe', () => {
  it('create an instance', () => {
    const pipe = new TimestampToDatePipePipe();
    expect(pipe).toBeTruthy();
  });
});
