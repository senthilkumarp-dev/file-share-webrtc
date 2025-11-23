import { Component, computed, ElementRef, inject, linkedSignal, signal, viewChild, ViewChild } from '@angular/core';
import { P2pService } from '../../../core/services/p2p.service';
import { FileTransferService } from '../../../core/services/file-transfer.service';

@Component({
  selector: 'app-file-sharing',
  imports: [],
  templateUrl: './file-sharing.html',
  styleUrl: './file-sharing.scss',
})
export class FileSharing {
  private p2pService = inject(P2pService);
  private fileTransferService = inject(FileTransferService);
  receivedFiles = computed(() => this.fileTransferService.receivedFiles());
  isFileSelected = signal(false);
  fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  fallbackImage = 'https://png.pngtree.com/element_our/20190528/ourmid/pngtree-file-icon-image_1128287.jpg';
  selectedFile = signal<File | null>(null);
  filePreview = computed(() => {
    const file = this.selectedFile();
    if (!file) return null;

    return {
      url: URL.createObjectURL(file),
      name: file.name,
      size: this.formatFileSize(file.size),
    };
  });
  // Helper function (outside the class or inside)
  formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
  onFileChange() {
    const file = this.fileInput()?.nativeElement.files?.[0] || null;
    this.selectedFile.set(file);
  }
  // @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  // ==============================
  // SEND FILE
  // ==============================
  sendFile() {
    const file = this.fileInput()?.nativeElement?.files?.[0];
    if (!file) return alert('No file selected');
    // this.isFileSelected.set(true);
    const reader = new FileReader();

    reader.onload = () => {
      this.p2pService.send({
        name: file.name,
        type: file.type,
        data: reader.result
      });
      this.fileInput()!.nativeElement.value = '';
      // this.isFileSelected.set(false);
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
  onImageError(event: Event) {
    (event.target as HTMLImageElement).src = this.fallbackImage;
  }
}
