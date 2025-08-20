
const formatted_date = (date: Date | null) => {
    if (!date) return null;
    const formatter = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false // Use 24-hour format
    });
    return formatter.format(date);
};

export class User  {
    constructor(public name: string, public email?: string) {
        this.name = name;
        this.email = email || '';
    }
}

export class Book {
    status: 'available' | 'borrowed';
    borrowed_date: Date | null;
    expected_return_date: Date | null;
    return_date: Date | null;
    borrowed_by: User | null;
    constructor(public title: string, public author: string) {
        this.title = title;
        this.author = author;
        this.status = 'available';
        this.borrowed_date = null;
        this.expected_return_date = null;
        this.return_date = null;
        this.borrowed_by = null;
    }

    borrowed(borrowed_by?: User) {
        if (this.status === 'borrowed') {
            throw new Error('Book is already borrowed');
        }
        this.status = 'borrowed';
        this.borrowed_by = borrowed_by || null;
        this.borrowed_date = new Date() || null;
        this.expected_return_date = new Date(this.borrowed_date.getTime() + 21 * 24 * 60 * 60 * 1000);
        return this.expected_return_date;
    }

    penaltyCalculator() {
        if (!this.expected_return_date || !this.return_date) return 0;
        if (this.expected_return_date && this.return_date > this.expected_return_date) {
            const late_by_days = Math.ceil((this.return_date.getTime() - this.expected_return_date.getTime()) / (1000 * 3600 * 24));
            return late_by_days * 1;
        }
        return 0;
    }

    returnBook() {
        this.status = 'available';
        this.return_date = new Date();
        const penalty = this.penaltyCalculator();
        if (penalty) {
            console.log(`Book is returned late. Late Penalty to be paid: $${penalty}`);
        }
    }
}

export class Library {
    private books: { [key: string]: Book } = {};
    private users: { [key: string]: User } = {};
    constructor() {
        this.books = {};
    }
    addBook(book: Book) {
        if (this.books[book.title]) {
            return;
        }
        this.books[book.title] = book;
    }

    fetchBooks(status?: 'available' | 'borrowed') {
       return Object.values(this.books).filter(book => {
           if (status) {
               return book.status === status;
           }
           return true;
       }).map(book => ({
           title: book.title,
           author: book.author,
           status: book.status,
           borrowed_by: book.borrowed_by ? book.borrowed_by.name : null,
           borrowed_date: formatted_date(book.borrowed_date),
           expected_return_date: formatted_date(book.expected_return_date),
           return_date: formatted_date(book.return_date)
       }));
    }

    borrowBook(title: string, user_name: string) {
        const book = this.books[title];
        const user = this.users[user_name] || new User(user_name);
        if (book && book.status === 'available') {
            const return_date = book.borrowed(user);
            console.log(`Book borrowed by ${user.name}. Expected return date: ${formatted_date(return_date)}`);
            return true;
        } else {
            console.log(`Book is not available for borrowing.`);
        }
        return false;
    }
}