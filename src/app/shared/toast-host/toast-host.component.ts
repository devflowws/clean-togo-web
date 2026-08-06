import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { Toast, ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast-host',
  templateUrl: './toast-host.component.html',
  styleUrls: ['./toast-host.component.scss'],
})
export class ToastHostComponent {
  toasts$: Observable<Toast[]>;

  constructor(private readonly service: ToastService) {
    this.toasts$ = this.service.toasts$();
  }

  dismiss(id: number) {
    this.service.dismiss(id);
  }

  /**
   * Trace SVG de l'icone, selon le type de notification.
   * Les icones sont dessinees plutot que rendues avec des caracteres
   * pictographiques : rendu identique sur tous les systemes et coherent
   * avec le reste de l'interface.
   */
  trace(type: Toast['type']): string {
    switch (type) {
      case 'success':
        return 'M4.5 8.5l2.5 2.5 4.5-5.5';   // coche
      case 'danger':
      case 'warning':
        return 'M8 4.5v4.5M8 11.5v0.01';     // point d'exclamation
      default:
        return 'M8 7.5v4M8 4.5v0.01';        // information
    }
  }
}
