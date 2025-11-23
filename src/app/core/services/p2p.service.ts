import { ChangeDetectorRef, EnvironmentInjector, inject, Injectable, runInInjectionContext, signal } from '@angular/core';
import Peer from 'peerjs';
import { FileTransferService } from './file-transfer.service';

@Injectable({
  providedIn: 'root',
})
export class P2pService {
  peerId = signal<string | null>(null);
  private connection = signal<any>(null);
  status = signal<'idle' | 'hosting' | 'joining' | 'connected'>('idle');
  private fileTransferService = inject(FileTransferService);

  // ---------------- Internals ---------------- //
  private peer: Peer | null = null;
  private env = inject(EnvironmentInjector);
  // private cdr = inject(ChangeDetectorRef);

  // ==============================
  // CREATE SESSION
  // ==============================
  createSession() {
    this.status.set('hosting');
    // this.cdr.markForCheck();

    this.peer = new Peer({ debug: 2 });

    this.peer.on('open', (id) => {
      this.run(() => {
        this.peerId.set(id);
      });
    });

    this.peer.on('connection', (conn) => {
      this.run(() => this.handleConnection(conn));
    });

    this.peer.on('error', (err) => {
      this.run(() => {
        alert('Peer error: ' + err.message);
        this.status.set('idle');
      });
    });
  }

  // ==============================
  // JOIN SESSION
  // ==============================
  joinSession(peerId: string) {
    if (!peerId.trim()) return;

    this.status.set('joining');
    // this.cdr.markForCheck();

    this.peer = new Peer({ debug: 2 });

    this.peer.on('open', () => {
      const conn = this.peer!.connect(peerId);
      this.run(() => this.handleConnection(conn));
    });

    this.peer.on('error', (err) => {
      this.run(() => {
        alert('Failed to connect: ' + err.message);
        this.status.set('idle');
      });
    });
  }

  // ==============================
  // HANDLE CONNECTION
  // ==============================
  private handleConnection(conn: any) {
    this.connection.set(conn);
    this.status.set('connected');
    // this.cdr.markForCheck();

    conn.on('data', (payload: any) => {
      this.run(() => {
        this.fileTransferService.updateReceivedFiles(payload);
      });
    });

    conn.on('error', () => {
      this.run(() => {
        alert('Connection error');
        this.status.set('idle');
      });
    });

    conn.on('close', () => {
      this.run(() => {
        this.status.set('idle');
      });
    });
  }

  public send(payload: any) {
    this.connection()?.send(payload);
  }

  // ==============================
  // 🔥 Helper: Re-enter Angular Reactivity
  // ==============================
  private run(fn: () => void) {
    runInInjectionContext(this.env, () => {
      fn();
      // this.cdr.markForCheck();
    });
  }
}
