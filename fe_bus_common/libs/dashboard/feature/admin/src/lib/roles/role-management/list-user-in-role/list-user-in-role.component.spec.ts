import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListUserInRoleComponent } from './list-user-in-role.component';

describe('ListUserInRoleComponent', () => {
  let component: ListUserInRoleComponent;
  let fixture: ComponentFixture<ListUserInRoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListUserInRoleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListUserInRoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
