import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserBelongRoleComponent } from './user-belong-role.component';

describe('UserBelongRoleComponent', () => {
  let component: UserBelongRoleComponent;
  let fixture: ComponentFixture<UserBelongRoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserBelongRoleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UserBelongRoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
