import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { toast } from 'ngx-sonner';
import { BookRequest } from '../../../models/book-request.model';
import { RequestService } from '../../../services/request.service';

@Component({
  selector: 'app-admin-book-requests',
  standalone: true,
  templateUrl: './book-requests.html',
  styleUrl: './book-requests.css',
})
export class AdminBookRequests implements OnInit {
  requests: BookRequest[] = [];
  loading = false;
  errorMessage = '';
  successMessage = '';
  actionInProgressId: number | null = null;
  currentPage = 1;
  readonly pageSize = 10;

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

    this.requestService.getAdminBookRequests().subscribe({
      next: (data) => {
        this.requests = data;
        this.currentPage = Math.min(this.currentPage, this.totalPages);
        this.loading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'Unable to load book requests. Please try again.';
        this.loading = false;
        console.error(err);
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  approve(request: BookRequest): void {
    if (this.actionInProgressId !== null) return;
    const confirmed = window.confirm(
      `Approve request for "${request.bookTitle}" by ${request.userName}?`,
    );
    if (!confirmed) return;

    this.actionInProgressId = request.id;
    this.successMessage = '';
    this.errorMessage = '';

    this.requestService.approveRequest(request.id).subscribe({
      next: () => {
        request.status = 'APPROVED';
        this.successMessage = `Request for "${request.bookTitle}" approved. Book has been issued.`;
        toast.success(this.successMessage);
        this.actionInProgressId = null;
        this.changeDetectorRef.markForCheck();
        this.loadRequests();
      },
      error: (err) => {
        toast.error(`Unable to approve request for "${request.bookTitle}". Please try again.`);
        this.actionInProgressId = null;
        console.error(err);
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  reject(request: BookRequest): void {
    if (this.actionInProgressId !== null) return;
    const confirmed = window.confirm(
      `Reject request for "${request.bookTitle}" by ${request.userName}?`,
    );
    if (!confirmed) return;

    this.actionInProgressId = request.id;
    this.successMessage = '';
    this.errorMessage = '';

    this.requestService.rejectRequest(request.id).subscribe({
      next: () => {
        request.status = 'REJECTED';
        this.successMessage = `Request for "${request.bookTitle}" has been rejected.`;
        toast.success(this.successMessage);
        this.actionInProgressId = null;
        this.changeDetectorRef.markForCheck();
        this.loadRequests();
      },
      error: (err) => {
        toast.error(`Unable to reject request for "${request.bookTitle}". Please try again.`);
        this.actionInProgressId = null;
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
