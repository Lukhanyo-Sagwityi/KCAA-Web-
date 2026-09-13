import { Component } from '@angular/core';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  imports: [],
  templateUrl: './toast.component.html'
})
export class ToastComponent {
  constructor(public toastService: ToastService) {}
}