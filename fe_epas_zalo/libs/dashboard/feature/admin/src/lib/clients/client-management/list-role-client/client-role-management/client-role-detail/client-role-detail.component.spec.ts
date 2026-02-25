import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClientRoleDetailComponent } from './client-role-detail.component';

describe('RoleDetailComponent', () => {
  let component: ClientRoleDetailComponent;
  let fixture: ComponentFixture<ClientRoleDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClientRoleDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientRoleDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
