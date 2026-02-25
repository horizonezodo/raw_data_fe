import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RoleMappingToGroupComponent } from './role-mapping-to-group.component';

describe('RoleMappingComponent', () => {
  let component: RoleMappingToGroupComponent;
  let fixture: ComponentFixture<RoleMappingToGroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RoleMappingToGroupComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RoleMappingToGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
