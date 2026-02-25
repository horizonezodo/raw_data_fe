import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormClientRoleComponent } from './form-client-role.component';

describe('FormUserComponent', () => {
  let component: FormClientRoleComponent;
  let fixture: ComponentFixture<FormClientRoleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FormClientRoleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FormClientRoleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
