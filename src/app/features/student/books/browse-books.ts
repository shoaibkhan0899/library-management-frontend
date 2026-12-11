import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { toast } from 'ngx-sonner';

import { Book } from '../../../models/book.model';
import { BookService } from '../../../services/book.service';

@Component({
  selector: 'app-student-books',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './browse-books.html',
  styleUrl: './browse-books.css',
})
export class StudentBooks implements OnInit, OnDestroy {
  readonly fallbackImageUrl = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="320"><rect width="240" height="320" fill="#e7ede8"/><text x="120" y="160" text-anchor="middle" fill="#68746d" font-family="Arial" font-size="18">No cover</text></svg>'
  );

  readonly searchControl = new FormControl('', { nonNullable: true });

  books: Book[] = [];
  loading = false;
  errorMessage = '';
  requestSuccessMessage = '';
  requestErrorMessage = '';
  requestingBookId: number | null = null;
  currentPage = 1;
  readonly pageSize = 4;
  private searchSubscription?: Subscription;

  constructor(
    private bookService: BookService,
    private changeDetectorRef: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.searchSubscription = this.searchControl.valueChanges.subscribe(() => {
      this.currentPage = 1;
    });
    this.loadBooks();
  }

  ngOnDestroy(): void {
    this.searchSubscription?.unsubscribe();
  }

  get filteredBooks(): Book[] {
    const searchTerm = this.searchControl.value.trim().toLowerCase();

    if (!searchTerm) {
      return this.books;
    }

    return this.books.filter((book) =>
      book.title.toLowerCase().includes(searchTerm)
      || book.author.toLowerCase().includes(searchTerm)
      || book.isbn.toLowerCase().includes(searchTerm)
    );
  }

  loadBooks(): void {
    this.loading = true;
    this.errorMessage = '';

    this.bookService.getStudentBooks().subscribe({
      next: (response) => {
        this.books = response;
        this.currentPage = Math.min(this.currentPage, this.totalPages);
        this.loading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error) => {
        this.errorMessage = 'Unable to load books. Please try again.';
        this.loading = false;
        this.changeDetectorRef.markForCheck();
        console.error(error);
      },
    });
  }

  clearSearch(): void {
    this.searchControl.setValue('');
    this.currentPage = 1;
  }

  requestBook(book: Book): void {
    if (book.id === undefined || book.quantity <= 0 || this.requestingBookId !== null) {
      return;
    }

    this.requestingBookId = book.id;
    this.requestSuccessMessage = '';
    this.requestErrorMessage = '';

    this.bookService.requestStudentBook({ bookId: book.id, quantity: 1 }).subscribe({
      next: () => {
        this.requestSuccessMessage = `Your request for "${book.title}" was submitted.`;
        toast.success(this.requestSuccessMessage);
        this.requestingBookId = null;
        this.changeDetectorRef.markForCheck();
      },
      error: (error) => {
        this.requestErrorMessage = `Unable to request "${book.title}". Please try again.`;
        toast.error(this.requestErrorMessage);
        this.requestingBookId = null;
        console.error(error);
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;

    if (image.src !== this.fallbackImageUrl) {
      image.src = this.fallbackImageUrl;
    }
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredBooks.length / this.pageSize));
  }

  get paginatedBooks(): Book[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.filteredBooks.slice(startIndex, startIndex + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get startItemIndex(): number {
    if (this.filteredBooks.length === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItemIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredBooks.length);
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