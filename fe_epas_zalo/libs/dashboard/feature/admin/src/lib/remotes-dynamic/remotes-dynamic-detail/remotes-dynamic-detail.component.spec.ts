import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RemotesDynamicDetailComponent } from './remotes-dynamic-detail.component';

describe('RemotesDynamicDetailComponent', () => {
  let component: RemotesDynamicDetailComponent;
  let fixture: ComponentFixture<RemotesDynamicDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RemotesDynamicDetailComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RemotesDynamicDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
