import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookIssue } from '../../../models/book-issue.model';
import { IssueService } from '../../../services/issue.service';

@Component({
  selector: 'app-my-books',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './my-books.html',
  styleUrl: './my-books.css',
})
export class MyBooks implements OnInit {
  issues: BookIssue[] = [];
  loading = false;
  errorMessage = '';
  currentPage = 1;
  readonly pageSize = 7;

  constructor(
    private issueService: IssueService,
    private changeDetectorRef: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.loadMyBooks();
  }

  loadMyBooks(): void {
    this.loading = true;
    this.errorMessage = '';

    this.issueService.getStudentMyIssues().subscribe({
      next: (data) => {
        this.issues = data;
        this.currentPage = Math.min(this.currentPage, this.totalPages);
        this.loading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (err) => {
        this.errorMessage = 'Unable to load your issued books. Please try again.';
        this.loading = false;
        console.error(err);
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  issuedCount(): number {
    return this.issues.filter((i) => i.status === 'ISSUED').length;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.issues.length / this.pageSize));
  }

  get paginatedIssues(): BookIssue[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.issues.slice(startIndex, startIndex + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get startItemIndex(): number {
    if (this.issues.length === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItemIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.issues.length);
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
