import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmailSenderConfigModalComponent } from './email-sender-config-modal.component';

describe('EmailSenderConfigModalComponent', () => {
  let component: EmailSenderConfigModalComponent;
  let fixture: ComponentFixture<EmailSenderConfigModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmailSenderConfigModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EmailSenderConfigModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
