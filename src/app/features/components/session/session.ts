import { Component, computed, inject, input, signal } from '@angular/core';
import { P2pService } from '../../../core/services/p2p.service';

@Component({
  selector: 'app-session',
  imports: [],
  templateUrl: './session.html',
  styleUrl: './session.scss',
})
export class Session {
  private p2pService = inject(P2pService);
  status = computed(() => this.p2pService.status());
}
