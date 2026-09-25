import { Injectable, NgZone } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PanicAlertSignalRService {

  private hubConnection?: signalR.HubConnection;

  private panicAlertCreatedSubject =
    new Subject<any>();

  private panicAlertStatusUpdatedSubject =
    new Subject<any>();

  private panicAlertDeletedSubject =
    new Subject<any>();

  panicAlertCreated$ =
    this.panicAlertCreatedSubject.asObservable();

  panicAlertStatusUpdated$ =
    this.panicAlertStatusUpdatedSubject.asObservable();

  panicAlertDeleted$ =
    this.panicAlertDeletedSubject.asObservable();

  constructor(
    private ngZone: NgZone
  ) {}

  startConnection(token: string): void {

    if (
      this.hubConnection?.state ===
        signalR.HubConnectionState.Connected ||
      this.hubConnection?.state ===
        signalR.HubConnectionState.Connecting
    ) {
      return;
    }

    this.hubConnection =
      new signalR.HubConnectionBuilder()
        .withUrl(
          'https://localhost:5001/hubs/panic-alerts',
          {
            accessTokenFactory: () => token
          }
        )
        .withAutomaticReconnect()
        .configureLogging(
          signalR.LogLevel.Information
        )
        .build();

    this.registerEvents();

    this.hubConnection
      .start()
      .then(() => {
        console.log(
          'Panic Alert SignalR connected.'
        );
      })
      .catch((error) => {
        console.error(
          'Panic Alert SignalR connection failed:',
          error
        );
      });
  }

  private registerEvents(): void {

    if (!this.hubConnection) {
      return;
    }

    this.hubConnection.on(
      'PanicAlertCreated',
      (alert: any) => {

        console.log(
          'SIGNALR: PanicAlertCreated received',
          alert
        );

        this.ngZone.run(() => {
          this.panicAlertCreatedSubject.next(
            alert
          );
        });
      }
    );

    this.hubConnection.on(
      'PanicAlertStatusUpdated',
      (update: any) => {

        console.log(
          'SIGNALR: PanicAlertStatusUpdated received',
          update
        );

        this.ngZone.run(() => {
          this.panicAlertStatusUpdatedSubject.next(
            update
          );
        });
      }
    );

    this.hubConnection.on(
      'PanicAlertDeleted',
      (data: any) => {

        console.log(
          'SIGNALR: PanicAlertDeleted received',
          data
        );

        this.ngZone.run(() => {
          this.panicAlertDeletedSubject.next(
            data
          );
        });
      }
    );
  }

  stopConnection(): void {

    if (!this.hubConnection) {
      return;
    }

    this.hubConnection
      .stop()
      .then(() => {
        console.log(
          'Panic Alert SignalR disconnected.'
        );
      })
      .catch((error) => {
        console.error(
          'Error disconnecting Panic Alert SignalR:',
          error
        );
      });
  }
}