import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PanicAlertList } from './panic-alert-list';

describe('PanicAlertList', () => {
  let component: PanicAlertList;
  let fixture: ComponentFixture<PanicAlertList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PanicAlertList],
    }).compileComponents();

    fixture = TestBed.createComponent(PanicAlertList);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
