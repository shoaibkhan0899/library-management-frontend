
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toast } from 'ngx-sonner';

import { Book } from '../../../models/book.model';
import { BookService } from '../../../services/book.service';

@Component({
  selector: 'app-admin-books',
  templateUrl: './books.html',
  styleUrl: './books.css',
  imports: [ReactiveFormsModule],
})
export class AdminBooks implements OnInit {

  readonly fallbackImageUrl = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160"><rect width="120" height="160" fill="#e7ede8"/><text x="60" y="82" text-anchor="middle" fill="#68746d" font-family="Arial" font-size="14">No cover</text></svg>'
  );

  books: Book[] = [];

  loading = false;
  submitting = false;
  deletingBookId: number | null = null;

  errorMessage = '';
  successMessage = '';

  showAddForm = false;
  editingBookId: number | null = null;
  currentPage = 1;
  readonly pageSize = 5;

  addBookForm;

  constructor(
    private bookService: BookService,
    private changeDetectorRef: ChangeDetectorRef,
    private formBuilder: FormBuilder,
  ) {
    this.addBookForm = this.formBuilder.nonNullable.group({
      title: ['', Validators.required],
      author: ['', Validators.required],
      isbn: ['', Validators.required],
      category: ['', Validators.required],
      quantity: [1, [Validators.required, Validators.min(1)]],
      imageUrl: ['']
    });
  }

  ngOnInit(): void {
    this.loadBooks();
  }

  onImageError(event: Event): void {
    const image = event.target as HTMLImageElement;

    if (image.src !== this.fallbackImageUrl) {
      image.src = this.fallbackImageUrl;
    }
  }

  loadBooks(): void {
    this.loading = true;

    this.bookService.getAllBooks().subscribe({
      next: (response) => {
        this.books = response;
        this.currentPage = Math.min(this.currentPage, this.totalPages);
        this.loading = false;
        this.changeDetectorRef.markForCheck();
      },
      error: (error) => {
        this.errorMessage = 'Unable to load books.';
        toast.error(this.errorMessage);
        this.loading = false;
        this.changeDetectorRef.markForCheck();
        console.error(error);
      }
    });
  }

  openAddForm(): void {
    this.editingBookId = null;
    this.successMessage = '';
    this.errorMessage = '';

    this.addBookForm.reset({
      title: '',
      author: '',
      isbn: '',
      category: '',
      quantity: 1,
      imageUrl: ''
    });

    this.showAddForm = true;
  }

  openEditForm(book: Book): void {
    if (book.id === undefined) {
      this.errorMessage = 'This book cannot be edited because it has no ID.';
      toast.error(this.errorMessage);
      return;
    }

    this.editingBookId = book.id;
    this.successMessage = '';
    this.errorMessage = '';

    this.addBookForm.patchValue({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      quantity: book.quantity,
      imageUrl: book.imageUrl || ''
    });

    this.showAddForm = true;
  }

  deleteBook(book: Book): void {
    if (book.id === undefined || this.deletingBookId !== null) {
      return;
    }

    const confirmed = window.confirm(`Delete "${book.title}"? This action cannot be undone.`);
    if (!confirmed) {
      return;
    }

    this.deletingBookId = book.id;
    this.successMessage = '';
    this.errorMessage = '';

    this.bookService.deleteBook(book.id).subscribe({
      next: () => {
        this.successMessage = `"${book.title}" deleted successfully.`;
        toast.success(this.successMessage);
        this.deletingBookId = null;
        this.loadBooks();
        this.changeDetectorRef.markForCheck();
      },
      error: (error) => {
        this.errorMessage = `Unable to delete "${book.title}". Please try again.`;
        toast.error(this.errorMessage);
        this.deletingBookId = null;
        console.error(error);
        this.changeDetectorRef.markForCheck();
      },
    });
  }

  cancelAddForm(): void {
    this.showAddForm = false;
    this.editingBookId = null;

    this.addBookForm.reset({
      title: '',
      author: '',
      isbn: '',
      category: '',
      quantity: 1,
      imageUrl: ''
    });
  }

  addBook(): void {

    if (this.addBookForm.invalid) {
      this.addBookForm.markAllAsTouched();
      toast.error('Please fill in all required book fields.');
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const book: Book = this.addBookForm.getRawValue();

    if (this.editingBookId !== null) {

      const id = this.editingBookId;

      this.bookService.updateBook(id, book).subscribe({

        next: () => {
          this.successMessage = 'Book updated successfully!';
          toast.success(this.successMessage);
          this.submitting = false;

          this.cancelAddForm();
          this.loadBooks();

          this.changeDetectorRef.markForCheck();
        },

        error: (error) => {
          this.errorMessage = 'Unable to update book. Please try again.';
          toast.error(this.errorMessage);
          this.submitting = false;

          console.error(error);
          this.changeDetectorRef.markForCheck();
        }

      });

    } else {

      this.bookService.addBook(book).subscribe({

        next: () => {
          this.successMessage = 'Book added successfully!';
          toast.success(this.successMessage);
          this.submitting = false;

          this.cancelAddForm();
          this.loadBooks();

          this.changeDetectorRef.markForCheck();
        },

        error: (error) => {
          this.errorMessage = 'Unable to add book. Please try again.';
          toast.error(this.errorMessage);
          this.submitting = false;

          console.error(error);
          this.changeDetectorRef.markForCheck();
        }

      });

    }
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.books.length / this.pageSize));
  }

  get paginatedBooks(): Book[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.books.slice(startIndex, startIndex + this.pageSize);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  get startItemIndex(): number {
    if (this.books.length === 0) return 0;
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItemIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.books.length);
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
