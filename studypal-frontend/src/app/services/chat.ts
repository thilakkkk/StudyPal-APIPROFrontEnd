import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = 'https://localhost:7138/api/chat';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  askQuestion(documentId: number, question: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/ask`, {
      documentId,
      question
    }, { headers: this.getHeaders() });
  }

  getChatHistory(): Observable<any> {
    return this.http.get(`${this.apiUrl}/history`, {
      headers: this.getHeaders()
    });
  }

  getHistoryByDocument(documentId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/history/${documentId}`, {
      headers: this.getHeaders()
    });
  }
}