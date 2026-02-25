import { TestBed } from '@angular/core/testing';

import { ProcessMonitorService } from './process-monitor.service';

describe('ProcessMonitorService', () => {
  let service: ProcessMonitorService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProcessMonitorService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
