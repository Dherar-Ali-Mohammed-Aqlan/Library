class Library {
    constructor() {
        this.books = JSON.parse(localStorage.getItem('libraryBooks')) || [];
        this.borrowed = JSON.parse(localStorage.getItem('libraryBorrowed')) || [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderBooks();
        this.renderDashboard();
        this.renderBorrowed();
    }

    save() {
        localStorage.setItem('libraryBooks', JSON.stringify(this.books));
        localStorage.setItem('libraryBorrowed', JSON.stringify(this.borrowed));
        this.renderDashboard();
    }

    addBook(book) {
        this.books.push(book);
        this.save();
        this.renderBooks();
        this.logActivity(`Added new book: ${book.title}`);
    }

    updateBook(updatedBook) {
        const index = this.books.findIndex(b => b.id === updatedBook.id);
        if (index !== -1) {
            this.books[index] = updatedBook;
            this.save();
            this.renderBooks();
            this.logActivity(`Updated book: ${updatedBook.title}`);
        }
    }

    deleteBook(id) {
        if (confirm('Are you sure you want to delete this book?')) {
            const book = this.books.find(b => b.id === id);
            this.books = this.books.filter(b => b.id !== id);
            this.save();
            this.renderBooks();
            if (book) this.logActivity(`Deleted book: ${book.title}`);
        }
    }

    borrowBook(bookId, borrowerName) {
        const book = this.books.find(b => b.id === bookId);
        if (book && book.status === 'Available') {
            book.status = 'Borrowed';
            const borrowRecord = {
                id: Date.now().toString(),
                bookId: book.id,
                bookTitle: book.title,
                borrower: borrowerName,
                dateBorrowed: new Date().toLocaleDateString(),
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(), // 7 days
                status: 'Active'
            };
            this.borrowed.push(borrowRecord);
            this.save();
            this.renderBooks();
            this.renderBorrowed();
            this.logActivity(`Book borrowed: ${book.title} by ${borrowerName}`);
        }
    }

    returnBook(borrowId) {
        const record = this.borrowed.find(r => r.id === borrowId);
        if (record) {
            record.status = 'Returned';
            const book = this.books.find(b => b.id === record.bookId);
            if (book) book.status = 'Available';
            this.save();
            this.renderBooks();
            this.renderBorrowed();
            this.logActivity(`Book returned: ${record.bookTitle}`);
        }
    }

    logActivity(message) {
        const log = document.getElementById('activityLog');
        const li = document.createElement('li');
        li.innerHTML = `<span>${message}</span> <span style="color:var(--text-muted); font-size:0.8em">${new Date().toLocaleTimeString()}</span>`;
        log.prepend(li);
        if (log.children.length > 5) log.lastElementChild.remove();
    }

    renderBooks(filterCategory = 'all', searchTerm = '') {
        const grid = document.getElementById('booksGrid');
        grid.innerHTML = '';

        let filtered = this.books;

        if (filterCategory !== 'all') {
            filtered = filtered.filter(b => b.category === filterCategory);
        }

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(b =>
                b.title.toLowerCase().includes(term) ||
                b.author.toLowerCase().includes(term) ||
                b.isbn.includes(term)
            );
        }

        filtered.forEach(book => {
            const card = document.createElement('div');
            card.className = 'book-card';
            card.innerHTML = `
                <div class="book-cover">
                    ${book.coverUrl ? `<img src="${book.coverUrl}" alt="${book.title}">` : `<i class="fa-solid fa-book placeholder"></i>`}
                </div>
                <div class="book-info">
                    <h3>${book.title}</h3>
                    <p>${book.author}</p>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                        <span style="font-size:0.8em; background:rgba(255,255,255,0.1); padding:2px 8px; border-radius:4px;">${book.category}</span>
                        <span style="font-size:0.8em; color:${book.status === 'Available' ? 'var(--success)' : 'var(--warning)'}">${book.status}</span>
                    </div>
                    <div class="book-actions">
                        ${book.status === 'Available' ?
                    `<button onclick="library.promptBorrow('${book.id}')" class="btn-sm btn-borrow">Borrow</button>` :
                    `<button disabled class="btn-sm" style="opacity:0.5; cursor:not-allowed;">Borrowed</button>`
                }
                        <button onclick="library.editBook('${book.id}')" class="btn-sm" style="background:rgba(255,255,255,0.1); color:white;"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="library.deleteBook('${book.id}')" class="btn-sm btn-delete"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    renderBorrowed() {
        const tbody = document.getElementById('borrowedTableBody');
        tbody.innerHTML = '';

        this.borrowed.forEach(record => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${record.bookTitle}</td>
                <td>${record.borrower}</td>
                <td>${record.dateBorrowed}</td>
                <td>${record.dueDate}</td>
                <td><span class="status-badge ${record.status === 'Active' ? 'status-borrowed' : 'status-returned'}">${record.status}</span></td>
                <td>
                    ${record.status === 'Active' ?
                    `<button onclick="library.returnBook('${record.id}')" class="btn-sm" style="background:var(--success); color:white;">Return</button>` :
                    '-'
                }
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    renderDashboard() {
        document.getElementById('totalBooksCount').innerText = this.books.length;
        document.getElementById('availableBooksCount').innerText = this.books.filter(b => b.status === 'Available').length;
        document.getElementById('borrowedBooksCount').innerText = this.books.filter(b => b.status === 'Borrowed').length;
    }

    promptBorrow(bookId) {
        const borrower = prompt("Enter borrower name:");
        if (borrower) {
            this.borrowBook(bookId, borrower);
        }
    }

    editBook(id) {
        const book = this.books.find(b => b.id === id);
        if (book) {
            document.getElementById('bookId').value = book.id;
            document.getElementById('title').value = book.title;
            document.getElementById('author').value = book.author;
            document.getElementById('isbn').value = book.isbn;
            document.getElementById('category').value = book.category;
            document.getElementById('coverUrl').value = book.coverUrl || '';
            document.getElementById('modalTitle').innerText = 'Edit Book';
            document.getElementById('bookModal').style.display = 'flex';
        }
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.sidebar nav li').forEach(item => {
            item.addEventListener('click', () => {
                document.querySelectorAll('.sidebar nav li').forEach(li => li.classList.remove('active'));
                item.classList.add('active');

                const tab = item.dataset.tab;
                document.querySelectorAll('.view').forEach(view => view.classList.remove('active-view'));
                document.getElementById(tab).classList.add('active-view');
            });
        });

        // Modal
        const modal = document.getElementById('bookModal');
        const addBtn = document.getElementById('addBookBtn');
        const closeBtn = document.querySelector('.close-modal');

        addBtn.onclick = () => {
            document.getElementById('bookForm').reset();
            document.getElementById('bookId').value = '';
            document.getElementById('modalTitle').innerText = 'Add New Book';
            modal.style.display = 'flex';
        };
        closeBtn.onclick = () => modal.style.display = 'none';
        window.onclick = (e) => {
            if (e.target == modal) modal.style.display = 'none';
        }

        // Add/Edit Book Form
        document.getElementById('bookForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const bookId = document.getElementById('bookId').value;

            const bookData = {
                id: bookId || Date.now().toString(),
                title: document.getElementById('title').value,
                author: document.getElementById('author').value,
                isbn: document.getElementById('isbn').value,
                category: document.getElementById('category').value,
                coverUrl: document.getElementById('coverUrl').value,
                status: 'Available' // Default status, might need to preserve if editing
            };

            if (bookId) {
                // Preserve status if editing
                const existingBook = this.books.find(b => b.id === bookId);
                if (existingBook) {
                    bookData.status = existingBook.status;
                }
                this.updateBook(bookData);
            } else {
                this.addBook(bookData);
            }

            modal.style.display = 'none';
            e.target.reset();
        });

        // Search & Filter
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.renderBooks(document.getElementById('categoryFilter').value, e.target.value);
        });

        document.getElementById('categoryFilter').addEventListener('change', (e) => {
            this.renderBooks(e.target.value, document.getElementById('searchInput').value);
        });
    }
}

const library = new Library();
