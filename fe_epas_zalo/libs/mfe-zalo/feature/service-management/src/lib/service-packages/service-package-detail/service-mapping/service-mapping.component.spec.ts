import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ServiceMappingComponent } from './service-mapping.component';

describe('ServiceMappingComponent', () => {
  let component: ServiceMappingComponent;
  let fixture: ComponentFixture<ServiceMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ServiceMappingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ServiceMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
