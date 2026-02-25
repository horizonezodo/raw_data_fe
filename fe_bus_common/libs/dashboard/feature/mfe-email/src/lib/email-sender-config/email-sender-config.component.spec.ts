import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmailSenderConfigComponent } from './email-sender-config.component';

describe('EmailSenderConfigComponent', () => {
  let component: EmailSenderConfigComponent;
  let fixture: ComponentFixture<EmailSenderConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmailSenderConfigComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EmailSenderConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
