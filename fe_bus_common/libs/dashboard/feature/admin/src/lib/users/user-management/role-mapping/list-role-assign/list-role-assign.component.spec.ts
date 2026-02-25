import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListRoleAssignComponent } from './list-role-assign.component';

describe('ListRoleComponent', () => {
  let component: ListRoleAssignComponent;
  let fixture: ComponentFixture<ListRoleAssignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListRoleAssignComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListRoleAssignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
