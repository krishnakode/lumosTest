import { Book, Library, User } from '../src/library';

describe('Book', () => {
  let book: Book;
  let user: User;

  beforeEach(() => {
    book = new Book('The Hobbit', 'J.R.R. Tolkien');
    user = new User('Alice', 'alice@example.com');
  });

  test('should initialize with correct properties', () => {
    expect(book.title).toBe('The Hobbit');
    expect(book.author).toBe('J.R.R. Tolkien');
    expect(book.status).toBe('available');
    expect(book.borrowed_by).toBeNull();
    expect(book.borrowed_date).toBeNull();
    expect(book.expected_return_date).toBeNull();
    expect(book.return_date).toBeNull();
  });

  test('should allow borrowing if available', () => {
    const expectedReturn = book.borrowed(user);
    expect(book.status).toBe('borrowed');
    expect(book.borrowed_by).toBe(user);
    expect(book.borrowed_date).toBeInstanceOf(Date);
    expect(book.expected_return_date).toEqual(expectedReturn);
  });

  test('should throw error if already borrowed', () => {
    book.borrowed(user);
    expect(() => book.borrowed(user)).toThrow('Book is already borrowed');
  });

  test('should calculate penalty for late return', () => {
    book.borrowed(user);
    book.expected_return_date = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000); // 5 days ago
    book.return_date = new Date();
    expect(book.penaltyCalculator()).toBe(5);
  });

  test('should return 0 penalty if returned on time', () => {
    book.borrowed(user);
    book.expected_return_date = new Date();
    book.return_date = new Date();
    expect(book.penaltyCalculator()).toBe(0);
  });

  test('should update status and return_date on returnBook', () => {
    book.borrowed(user);
    book.returnBook();
    expect(book.status).toBe('available');
    expect(book.return_date).toBeInstanceOf(Date);
  });
});

describe('Library', () => {
  let library: Library;
  let book1: Book;
  let book2: Book;
  let user: User;

  beforeEach(() => {
    library = new Library();
    book1 = new Book('1984', 'George Orwell');
    book2 = new Book('Brave New World', 'Aldous Huxley');
    user = new User('Bob', 'bob@example.com');
    library.addBook(book1);
    library.addBook(book2);
  });

  test('should add books to the library', () => {
    expect(library.fetchBooks().length).toBe(2);
  });

  test('should not add duplicate books', () => {
    library.addBook(book1);
    expect(library.fetchBooks().length).toBe(2);
  });

  test('should fetch books by status', () => {
    book1.borrowed(user);
    const availableBooks = library.fetchBooks('available');
    const borrowedBooks = library.fetchBooks('borrowed');
    expect(availableBooks.length).toBe(1);
    expect(borrowedBooks.length).toBe(1);
    expect(borrowedBooks[0].title).toBe('1984');
  });

  test('should borrow a book if available', () => {
    const result = library.borrowBook('1984', 'Bob');
    expect(result).toBe(true);
    expect(book1.status).toBe('borrowed');
    expect(book1.borrowed_by?.name).toBe('Bob');
  });

  test('should not borrow a book if not available', () => {
    book1.borrowed(user);
    const result = library.borrowBook('1984', 'Bob');
    expect(result).toBe(false);
  });

  test('should return correct book details', () => {
    book1.borrowed(user);
    const details = library.fetchBooks();
    expect(details[0]).toHaveProperty('title');
    expect(details[0]).toHaveProperty('author');
    expect(details[0]).toHaveProperty('status');
    expect(details[0]).toHaveProperty('borrowed_by');
    expect(details[0]).toHaveProperty('borrowed_date');
    expect(details[0]).toHaveProperty('expected_return_date');
    expect(details[0]).toHaveProperty('return_date');
  });

  test('should handle borrowBook for non-existent book', () => {
    const result = library.borrowBook('Nonexistent', 'Bob');
    expect(result).toBe(false);
  });

  test('should handle fetchBooks with no status', () => {
    const books = library.fetchBooks();
    expect(Array.isArray(books)).toBe(true);
    expect(books.length).toBe(2);
  });
});