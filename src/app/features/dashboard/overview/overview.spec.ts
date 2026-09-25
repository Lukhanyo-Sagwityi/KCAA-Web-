import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  provideHttpClient
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { Subject } from 'rxjs';

import { Overview } from './overview';
import { PanicAlertSignalRService } from '../../../core/services/panic-alert-signalr.service';
import { AuthService } from '../../../core/services/auth';

describe('Overview', () => {
  let component: Overview;
  let fixture: ComponentFixture<Overview>;
  let httpTestingController: HttpTestingController;

  const panicAlertCreatedSubject = new Subject<any>();
  const panicAlertDeletedSubject = new Subject<any>();

  const signalRServiceMock = {
    startConnection: vi.fn(),
    stopConnection: vi.fn(),

    panicAlertCreated$:
      panicAlertCreatedSubject.asObservable(),

    panicAlertDeleted$:
      panicAlertDeletedSubject.asObservable()
  };

  const authServiceMock = {
    getToken: vi.fn(() => 'test-jwt-token'),

    getCurrentUser: vi.fn(() => ({
      role: 'Officer'
    }))
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Overview],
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
      TestBed.createComponent(Overview);

    component = fixture.componentInstance;

    fixture.detectChanges();

    const panicAlertsRequest =
      httpTestingController.expectOne(
        'https://localhost:5001/api/PanicAlerts'
      );

    expect(
      panicAlertsRequest.request.method
    ).toBe('GET');

    panicAlertsRequest.flush([]);

    const hotspotsRequest =
      httpTestingController.expectOne(
        'https://localhost:5001/api/Hotspots'
      );

    expect(
      hotspotsRequest.request.method
    ).toBe('GET');

    hotspotsRequest.flush([]);

    const reportsRequest =
      httpTestingController.expectOne(
        'https://localhost:5001/api/DigitalReports'
      );

    expect(
      reportsRequest.request.method
    ).toBe('GET');

    reportsRequest.flush([]);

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