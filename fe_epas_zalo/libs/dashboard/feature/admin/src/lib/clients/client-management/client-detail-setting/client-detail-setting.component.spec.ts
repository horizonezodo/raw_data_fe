import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClientDetailSettingComponent } from './client-detail-setting.component';

describe('GeneralSettingComponent', () => {
  let component: ClientDetailSettingComponent;
  let fixture: ComponentFixture<ClientDetailSettingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ClientDetailSettingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ClientDetailSettingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
