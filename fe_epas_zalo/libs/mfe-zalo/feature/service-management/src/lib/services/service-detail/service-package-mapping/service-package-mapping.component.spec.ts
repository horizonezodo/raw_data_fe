import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ServicePackageMappingComponent } from './service-package-mapping.component';

describe('ServicePackageMappingComponent', () => {
  let component: ServicePackageMappingComponent;
  let fixture: ComponentFixture<ServicePackageMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ServicePackageMappingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ServicePackageMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
