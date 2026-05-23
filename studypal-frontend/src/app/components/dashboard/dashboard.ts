import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DocumentService } from '../../services/document';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html'
})
export class DashboardComponent implements OnInit {
  documents: any[] = [];
  uploading = false;
  message = '';

  constructor(
    private documentService: DocumentService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadDocuments();
  }

  loadDocuments() {
    this.documentService.getDocuments().subscribe({
      next: (docs: any) => this.documents = docs,
      error: () => this.router.navigate(['/login'])
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.uploading = true;
    this.documentService.uploadDocument(file).subscribe({
      next: () => {
        this.message = 'Document uploaded successfully!';
        this.uploading = false;
        this.loadDocuments();
      },
      error: () => {
        this.message = 'Upload failed.';
        this.uploading = false;
      }
    });
  }

  openChat(docId: number) {
    this.router.navigate(['/chat', docId]);
  }

  deleteDocument(id: number) {
    this.documentService.deleteDocument(id).subscribe({
      next: () => this.loadDocuments(),
      error: () => this.message = 'Delete failed.'
    });
  }

  logout() {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}