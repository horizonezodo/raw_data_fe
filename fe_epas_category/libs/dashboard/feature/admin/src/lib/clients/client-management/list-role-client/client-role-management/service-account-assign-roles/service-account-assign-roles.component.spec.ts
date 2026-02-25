import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ServiceAccountAssignRolesComponent } from './service-account-assign-roles.component';

describe('AssignRolesComponent', () => {
  let component: ServiceAccountAssignRolesComponent;
  let fixture: ComponentFixture<ServiceAccountAssignRolesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ServiceAccountAssignRolesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ServiceAccountAssignRolesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
