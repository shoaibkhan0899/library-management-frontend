import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookRequest } from '../../../models/book-request.model';
import { RequestService } from '../../../services/request.service';

@Component({
  selector: 'app-my-requests',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './my-requests.html',
  styleUrl: './my-requests.css',
})
export class MyRequests implements OnInit {
  requests: BookRequest[] = [];
  loading = false;
  errorMessage = '';
  currentPage = 1;
  readonly pageSize = 7;

  constructor(
    private requestService: RequestService,
    private changeDetectorRef: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadRequests();
  }

  loadRequests(): void {
    this.loading = true;
    this.errorMessage = '';

    this.requestService.getMyRequests().subscribe({
      next: (data) => {
        this.requests = data;
        this.currentPage = Math.min(this.currentPage, this.totalPages);
        this.loading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'Unable to load your book requests. Please try again.';
        this.loading = false;
        console.error(err);
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  pendingCount(): number {
    return this.requests.filter((r) => r.status === 'PENDING').length;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.requests.length / this.pageSize));
  }

  get paginatedRequests(): BookRequest[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.requests.slice(startIndex, startIndex + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get startItemIndex(): number {
    if (this.requests.length === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItemIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.requests.length);
  }

  goToPage(page: number): void {
    this.currentPage = Math.max(1, Math.min(page, this.totalPages));
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }
}
