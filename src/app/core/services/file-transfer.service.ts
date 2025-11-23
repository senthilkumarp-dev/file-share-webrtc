import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class FileTransferService {
  receivedFiles = signal<{ name: string; url: string }[]>([]);


  updateReceivedFiles(payload: any) {
    if (!payload?.name || !payload?.data) return;

    const blob = new Blob([payload.data], {
      type: payload.type || 'application/octet-stream'
    });

    const url = URL.createObjectURL(blob);

    this.receivedFiles.update((list) => [
      ...list,
      { name: payload.name, url }
    ]);
  }
}
