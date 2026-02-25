import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListJoinGroupComponent } from './list-join-group.component';

describe('ListRoleComponent', () => {
  let component: ListJoinGroupComponent;
  let fixture: ComponentFixture<ListJoinGroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListJoinGroupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListJoinGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
