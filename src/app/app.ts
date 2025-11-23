import { ChangeDetectorRef, Component, computed, ElementRef, EnvironmentInjector, inject, runInInjectionContext, signal, ViewChild, WritableSignal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import Peer from 'peerjs';
import { FileSharing } from "./features/components/file-sharing/file-sharing";
import { Session } from "./features/components/session/session";
import { P2pService } from './core/services/p2p.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FileSharing, Session],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  // ---------------- Signals ---------------- //
  peerId = signal<string | null>(null);
  connection = signal<any>(null);
  receivedFiles = signal<{ name: string; url: string }[]>([]);
  // status = signal<'idle' | 'hosting' | 'joining' | 'connected'>('connected');
  private p2pService = inject(P2pService);
  status = computed(() => this.p2pService.status());

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  // ---------------- Internals ---------------- //
  private peer: Peer | null = null;
  private env = inject(EnvironmentInjector);
  private cdr = inject(ChangeDetectorRef);

  ngOnDestroy(): void {
    this.destroyPeer();
  }

  // ==============================
  // CREATE SESSION
  // ==============================
  createSession() {
    // this.status.set('hosting');
    this.cdr.markForCheck();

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
        // this.status.set('idle');
      });
    });
  }

  // ==============================
  // JOIN SESSION
  // ==============================
  joinSession(peerId: string) {
    if (!peerId.trim()) return;

    // this.status.set('joining');
    this.cdr.markForCheck();

    this.peer = new Peer({ debug: 2 });

    this.peer.on('open', () => {
      const conn = this.peer!.connect(peerId);
      this.run(() => this.handleConnection(conn));
    });

    this.peer.on('error', (err) => {
      this.run(() => {
        alert('Failed to connect: ' + err.message);
        // this.status.set('idle');
      });
    });
  }

  // ==============================
  // HANDLE CONNECTION
  // ==============================
  private handleConnection(conn: any) {
    this.connection.set(conn);
    // this.status.set('connected');
    this.cdr.markForCheck();

    conn.on('data', (payload: any) => {
      this.run(() => {
        if (!payload?.name || !payload?.data) return;

        const blob = new Blob([payload.data], {
          type: payload.type || 'application/octet-stream'
        });

        const url = URL.createObjectURL(blob);

        this.receivedFiles.update((list) => [
          ...list,
          { name: payload.name, url }
        ]);
      });
    });

    conn.on('error', () => {
      this.run(() => {
        alert('Connection error');
        // this.status.set('idle');
      });
    });

    conn.on('close', () => {
      this.run(() => {
        // this.status.set('idle');
      });
    });
  }

  // ==============================
  // SEND FILE
  // ==============================
  sendFile() {
    const file = this.fileInput.nativeElement.files?.[0];
    if (!file || !this.connection()) return alert('No file selected');

    const reader = new FileReader();

    reader.onload = () => {
      this.connection()?.send({
        name: file.name,
        type: file.type,
        data: reader.result
      });

      this.fileInput.nativeElement.value = '';
    };

    reader.readAsArrayBuffer(file);
  }

  // ==============================
  // DOWNLOAD RECEIVED FILE
  // ==============================
  downloadFile(url: string, filename: string) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  }

  // ==============================
  // CLEANUP / RESET
  // ==============================
  destroyPeer() {
    try {
      this.peer?.destroy();
    } catch { }
    this.peer = null;

    this.connection.set(null);
    this.peerId.set(null);
    // this.status.set('idle');

    // revoke object URLs
    this.receivedFiles().forEach((f) => URL.revokeObjectURL(f.url));
  }

  reset() {
    this.destroyPeer();
    this.receivedFiles.set([]);
  }

  // ==============================
  // 🔥 Helper: Re-enter Angular Reactivity
  // ==============================
  private run(fn: () => void) {
    runInInjectionContext(this.env, () => {
      fn();
      this.cdr.markForCheck();
    });
  }
}
