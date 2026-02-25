import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClientRoleManagementComponent } from './client-role-management.component';

describe('RoleManagementComponent', () => {
  let component: ClientRoleManagementComponent;
  let fixture: ComponentFixture<ClientRoleManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClientRoleManagementComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientRoleManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
