import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RemotesDynamicManagementComponent } from './remotes-dynamic-management.component';

describe('RemotesDynamicManagementComponent', () => {
  let component: RemotesDynamicManagementComponent;
  let fixture: ComponentFixture<RemotesDynamicManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RemotesDynamicManagementComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RemotesDynamicManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
