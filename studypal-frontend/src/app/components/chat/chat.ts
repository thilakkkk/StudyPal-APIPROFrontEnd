import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html'
})
export class ChatComponent implements OnInit {
  documentId = 0;
  question = '';
  answer = '';
  history: any[] = [];
  loading = false;
  private apiUrl = 'https://localhost:7138/api/chat';

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  ngOnInit() {
    this.documentId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadHistory();
  }

  loadHistory() {
    this.http.get(
      `${this.apiUrl}/history/${this.documentId}`,
      { headers: this.getHeaders() }
    ).subscribe({
      next: (data: any) => this.history = data,
      error: () => {}
    });
  }

  askQuestion() {
    if (!this.question.trim()) return;
    this.loading = true;
    this.http.post(
      `${this.apiUrl}/ask`,
      { documentId: this.documentId, question: this.question },
      { headers: this.getHeaders() }
    ).subscribe({
      next: (res: any) => {
        this.answer = res.answer;
        this.history.unshift({
          question: this.question,
          answer: res.answer,
          askedAt: new Date()
        });
        this.question = '';
        this.loading = false;
      },
      error: () => {
        this.answer = 'Error getting answer.';
        this.loading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}