import { Component, HostListener } from '@angular/core';
import { Observable } from 'rxjs';
import { ConfirmationService } from '../../core/services/confirmation.service';

@Component({
  selector: 'app-confirmation',
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.scss'],
})
export class ConfirmationComponent {
  readonly demande$: Observable<any>;

  constructor(private readonly service: ConfirmationService) {
    this.demande$ = this.service.demandeCourante();
  }

  valider() { this.service.repondre(true); }
  annuler() { this.service.repondre(false); }

  /** Echap annule, comme dans tout dialogue systeme. */
  @HostListener('document:keydown.escape')
  surEchap() {
    this.annuler();
  }
}
