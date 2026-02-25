import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListUserInClientRoleComponent } from './list-user-in-client-role.component';

describe('ListUserInRoleComponent', () => {
  let component: ListUserInClientRoleComponent;
  let fixture: ComponentFixture<ListUserInClientRoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListUserInClientRoleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListUserInClientRoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
