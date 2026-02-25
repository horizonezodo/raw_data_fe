import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CapabilityConfigComponent } from './capability-config.component';

describe('CapabilityConfigComponent', () => {
  let component: CapabilityConfigComponent;
  let fixture: ComponentFixture<CapabilityConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CapabilityConfigComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CapabilityConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
