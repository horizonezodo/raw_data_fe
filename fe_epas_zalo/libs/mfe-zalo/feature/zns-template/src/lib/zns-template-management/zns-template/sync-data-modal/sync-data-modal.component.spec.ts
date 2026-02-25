import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SyncDataModalComponent } from './sync-data-modal.component';

describe('SyncDataModalComponent', () => {
  let component: SyncDataModalComponent;
  let fixture: ComponentFixture<SyncDataModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SyncDataModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SyncDataModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
