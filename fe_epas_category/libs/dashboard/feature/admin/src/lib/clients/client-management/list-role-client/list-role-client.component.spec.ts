import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListRoleClientComponent } from './list-role-client.component';

describe('ListRoleComponent', () => {
  let component: ListRoleClientComponent;
  let fixture: ComponentFixture<ListRoleClientComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ListRoleClientComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ListRoleClientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
