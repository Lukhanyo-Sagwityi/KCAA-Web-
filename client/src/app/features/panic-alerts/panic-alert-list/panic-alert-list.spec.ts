import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  provideHttpClient
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { Subject } from 'rxjs';

import { PanicAlertList } from './panic-alert-list';
import { PanicAlertSignalRService } from '../../../core/services/panic-alert-signalr.service';
import { AuthService } from '../../../core/services/auth';

describe('PanicAlertList', () => {
  let component: PanicAlertList;
  let fixture: ComponentFixture<PanicAlertList>;
  let httpTestingController: HttpTestingController;

  const panicAlertCreatedSubject = new Subject<any>();
  const panicAlertStatusUpdatedSubject = new Subject<any>();
  const panicAlertDeletedSubject = new Subject<any>();

  const signalRServiceMock = {
    startConnection: vi.fn(),
    stopConnection: vi.fn(),

    panicAlertCreated$:
      panicAlertCreatedSubject.asObservable(),

    panicAlertStatusUpdated$:
      panicAlertStatusUpdatedSubject.asObservable(),

    panicAlertDeleted$:
      panicAlertDeletedSubject.asObservable()
  };

  const authServiceMock = {
    getToken: vi.fn(() => 'test-jwt-token')
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PanicAlertList],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: PanicAlertSignalRService,
          useValue: signalRServiceMock
        },
        {
          provide: AuthService,
          useValue: authServiceMock
        }
      ]
    }).compileComponents();

    httpTestingController =
      TestBed.inject(HttpTestingController);

    fixture =
      TestBed.createComponent(PanicAlertList);

    component = fixture.componentInstance;

    fixture.detectChanges();

    const request =
      httpTestingController.expectOne(
        'https://localhost:5001/api/PanicAlerts'
      );

    expect(request.request.method).toBe('GET');

    request.flush([]);

    await fixture.whenStable();
  });

  afterEach(() => {
    httpTestingController.verify();

    vi.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});