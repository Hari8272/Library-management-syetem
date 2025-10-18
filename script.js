// Global variables
let books = [];
let currentBookId = null;
let currentEditBookId = null;

// Load books from localStorage on page load
window.addEventListener('DOMContentLoaded', () => {
    loadBooksFromStorage();
    renderBooks();
    updateStats();
    setDefaultDate();
});

// Set today's date as default for issue date
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('issueDate').value = today;
}

// Load books from localStorage
function loadBooksFromStorage() {
    const storedBooks = localStorage.getItem('libraryBooks');
    if (storedBooks) {
        books = JSON.parse(storedBooks);
    }
}

// Save books to localStorage
function saveBooksToStorage() {
    localStorage.setItem('libraryBooks', JSON.stringify(books));
}

// Show toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Clear form
function clearForm() {
    document.getElementById('addBookForm').reset();
    showToast('Form cleared', 'info');
}

// Add book form submission
document.getElementById('addBookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const bookId = document.getElementById('bookId').value.trim();
    const bookName = document.getElementById('bookName').value.trim();
    const author = document.getElementById('author').value.trim();
    const category = document.getElementById('category').value;

    // Validation: Check if book ID already exists
    if (books.some(book => book.id.toLowerCase() === bookId.toLowerCase())) {
        showToast('Book ID already exists! Please use a unique ID.', 'error');
        return;
    }

    // Validation: Check for empty fields
    if (!bookId || !bookName || !author || !category) {
        showToast('Please fill all required fields!', 'error');
        return;
    }

    const newBook = {
        id: bookId,
        name: bookName,
        author: author,
        category: category,
        status: 'Available',
        issuedTo: '',
        rollNo: '',
        issueDate: '',
        addedDate: new Date().toLocaleDateString()
    };

    books.push(newBook);
    saveBooksToStorage();
    renderBooks();
    updateStats();
    
    // Reset form
    document.getElementById('addBookForm').reset();
    showToast(`Book "${bookName}" added successfully!`, 'success');
});

// Search functionality
document.getElementById('searchInput').addEventListener('input', (e) => {
    applyFilters();
});

// Category filter
document.getElementById('categoryFilter').addEventListener('change', () => {
    applyFilters();
});

// Status filter
document.getElementById('statusFilter').addEventListener('change', () => {
    applyFilters();
});

// Sort functionality
document.getElementById('sortSelect').addEventListener('change', (e) => {
    const sortValue = e.target.value;
    if (sortValue) {
        applySorting(sortValue);
    } else {
        renderBooks();
    }
});

// Apply all filters
function applyFilters() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const categoryFilter = document.getElementById('categoryFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;

    let filteredBooks = books.filter(book => {
        const matchesSearch = book.name.toLowerCase().includes(searchTerm) || 
                            book.author.toLowerCase().includes(searchTerm) ||
                            book.id.toLowerCase().includes(searchTerm);
        const matchesCategory = !categoryFilter || book.category === categoryFilter;
        const matchesStatus = !statusFilter || book.status === statusFilter;
        
        return matchesSearch && matchesCategory && matchesStatus;
    });

    renderBooks(filteredBooks);
}

// Clear all filters
function clearAllFilters() {
    document.getElementById('searchInput').value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('statusFilter').value = '';
    document.getElementById('sortSelect').value = '';
    renderBooks();
    showToast('Filters cleared', 'info');
}

// Apply sorting
function applySorting(sortValue) {
    const [field, order] = sortValue.split('-');
    let sortedBooks = [...books];

    sortedBooks.sort((a, b) => {
        let valueA, valueB;
        
        switch(field) {
            case 'id':
                valueA = a.id.toLowerCase();
                valueB = b.id.toLowerCase();
                break;
            case 'name':
                valueA = a.name.toLowerCase();
                valueB = b.name.toLowerCase();
                break;
            case 'author':
                valueA = a.author.toLowerCase();
                valueB = b.author.toLowerCase();
                break;
            case 'category':
                valueA = a.category.toLowerCase();
                valueB = b.category.toLowerCase();
                break;
            default:
                return 0;
        }
        
        if (order === 'asc') {
            return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
        } else {
            return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
        }
    });
    
    renderBooks(sortedBooks);
}

// Sort table by column
function sortTable(column) {
    let sortedBooks = [...books];
    
    sortedBooks.sort((a, b) => {
        let valueA, valueB;
        
        switch(column) {
            case 'id':
                valueA = a.id.toLowerCase();
                valueB = b.id.toLowerCase();
                break;
            case 'name':
                valueA = a.name.toLowerCase();
                valueB = b.name.toLowerCase();
                break;
            case 'author':
                valueA = a.author.toLowerCase();
                valueB = b.author.toLowerCase();
                break;
            case 'category':
                valueA = a.category.toLowerCase();
                valueB = b.category.toLowerCase();
                break;
            case 'status':
                valueA = a.status;
                valueB = b.status;
                break;
            default:
                return 0;
        }
        
        if (valueA < valueB) return -1;
        if (valueA > valueB) return 1;
        return 0;
    });
    
    renderBooks(sortedBooks);
    showToast(`Sorted by ${column}`, 'info');
}

// Render books in table
function renderBooks(bookList = books) {
    const tbody = document.getElementById('bookTableBody');
    
    if (bookList.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <div class="empty-icon">📚</div>
                    <h3>No books found</h3>
                    <p>Try adjusting your search or filter criteria</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = bookList.map(book => `
        <tr>
            <td><strong>${book.id}</strong></td>
            <td>${book.name}</td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>
                <span class="status-badge ${book.status === 'Available' ? 'status-available' : 'status-issued'}">
                    ${book.status}
                </span>
            </td>
            <td>${book.issuedTo ? `${book.issuedTo}<br><small>(${book.rollNo})</small>` : '-'}</td>
            <td>${book.issueDate || '-'}</td>
            <td>
                <div class="actions">
                    <button class="btn btn-info" onclick="viewBookDetails('${book.id}')" title="View Details">👁️ View</button>
                    ${book.status === 'Available' 
                        ? `<button class="btn btn-success" onclick="openIssueModal('${book.id}')" title="Issue Book">📤 Issue</button>`
                        : `<button class="btn btn-warning" onclick="returnBook('${book.id}')" title="Return Book">📥 Return</button>`
                    }
                    <button class="btn btn-edit" onclick="openEditModal('${book.id}')" title="Edit Book">✏️ Edit</button>
                    <button class="btn btn-danger" onclick="deleteBook('${book.id}')" title="Delete Book">🗑️ Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Update statistics
function updateStats() {
    document.getElementById('totalBooks').textContent = books.length;
    document.getElementById('availableBooks').textContent = books.filter(b => b.status === 'Available').length;
    document.getElementById('issuedBooks').textContent = books.filter(b => b.status === 'Issued').length;
}

// Open issue modal
function openIssueModal(bookId) {
    currentBookId = bookId;
    const book = books.find(b => b.id === bookId);
    
    if (book) {
        document.getElementById('issueBookName').textContent = `Issuing: "${book.name}" by ${book.author}`;
        document.getElementById('issueModal').classList.add('active');
        document.getElementById('studentName').value = '';
        document.getElementById('rollNo').value = '';
        setDefaultDate();
        document.getElementById('studentName').focus();
    }
}

// Close issue modal
function closeModal() {
    document.getElementById('issueModal').classList.remove('active');
    currentBookId = null;
}

// Confirm issue book
function confirmIssue() {
    const studentName = document.getElementById('studentName').value.trim();
    const rollNo = document.getElementById('rollNo').value.trim();
    const issueDate = document.getElementById('issueDate').value;

    if (!studentName || !rollNo || !issueDate) {
        showToast('Please fill all fields!', 'error');
        return;
    }

    const book = books.find(b => b.id === currentBookId);
    if (book) {
        book.status = 'Issued';
        book.issuedTo = studentName;
        book.rollNo = rollNo;
        book.issueDate = new Date(issueDate).toLocaleDateString();
        
        saveBooksToStorage();
        renderBooks();
        updateStats();
        closeModal();
        showToast(`Book "${book.name}" issued to ${studentName} successfully!`, 'success');
    }
}

// Return book
function returnBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (book) {
        if (confirm(`Return book "${book.name}" issued to ${book.issuedTo}?`)) {
            book.status = 'Available';
            book.issuedTo = '';
            book.rollNo = '';
            book.issueDate = '';
            
            saveBooksToStorage();
            renderBooks();
            updateStats();
            showToast(`Book "${book.name}" returned successfully!`, 'success');
        }
    }
}

// Open edit modal
function openEditModal(bookId) {
    currentEditBookId = bookId;
    const book = books.find(b => b.id === bookId);
    
    if (book) {
        document.getElementById('editBookId').value = book.id;
        document.getElementById('editBookName').value = book.name;
        document.getElementById('editAuthor').value = book.author;
        document.getElementById('editCategory').value = book.category;
        document.getElementById('editModal').classList.add('active');
        document.getElementById('editBookName').focus();
    }
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
    currentEditBookId = null;
}

// Confirm edit
function confirmEdit() {
    const bookName = document.getElementById('editBookName').value.trim();
    const author = document.getElementById('editAuthor').value.trim();
    const category = document.getElementById('editCategory').value;

    if (!bookName || !author || !category) {
        showToast('Please fill all fields!', 'error');
        return;
    }

    const book = books.find(b => b.id === currentEditBookId);
    if (book) {
        book.name = bookName;
        book.author = author;
        book.category = category;
        
        saveBooksToStorage();
        renderBooks();
        closeEditModal();
        showToast(`Book details updated successfully!`, 'success');
    }
}

// View book details
function viewBookDetails(bookId) {
    const book = books.find(b => b.id === bookId);
    
    if (book) {
        const detailsHTML = `
            <div class="detail-grid">
                <div class="detail-item">
                    <span class="detail-label">Book ID:</span>
                    <span class="detail-value">${book.id}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Book Name:</span>
                    <span class="detail-value">${book.name}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Author:</span>
                    <span class="detail-value">${book.author}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Category:</span>
                    <span class="detail-value">${book.category}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Status:</span>
                    <span class="detail-value">
                        <span class="status-badge ${book.status === 'Available' ? 'status-available' : 'status-issued'}">
                            ${book.status}
                        </span>
                    </span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Added Date:</span>
                    <span class="detail-value">${book.addedDate || 'N/A'}</span>
                </div>
                ${book.status === 'Issued' ? `
                    <div class="detail-item">
                        <span class="detail-label">Issued To:</span>
                        <span class="detail-value">${book.issuedTo}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Roll Number:</span>
                        <span class="detail-value">${book.rollNo}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Issue Date:</span>
                        <span class="detail-value">${book.issueDate}</span>
                    </div>
                ` : ''}
            </div>
        `;
        
        document.getElementById('bookDetails').innerHTML = detailsHTML;
        document.getElementById('viewModal').classList.add('active');
    }
}

// Close view modal
function closeViewModal() {
    document.getElementById('viewModal').classList.remove('active');
}

// Delete book
function deleteBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (book) {
        if (confirm(`Are you sure you want to delete "${book.name}"?\n\nThis action cannot be undone!`)) {
            books = books.filter(b => b.id !== bookId);
            saveBooksToStorage();
            renderBooks();
            updateStats();
            showToast(`Book "${book.name}" deleted successfully!`, 'success');
        }
    }
}

// Clear all books
function clearAllBooks() {
    if (books.length === 0) {
        showToast('No books to clear!', 'warning');
        return;
    }
    
    if (confirm(`⚠️ WARNING: This will delete ALL ${books.length} books!\n\nAre you absolutely sure?\n\nThis action cannot be undone!`)) {
        if (confirm('Final confirmation: Delete all books?')) {
            books = [];
            saveBooksToStorage();
            renderBooks();
            updateStats();
            showToast('All books have been cleared!', 'warning');
        }
    }
}

// Export data to JSON
function exportData() {
    if (books.length === 0) {
        showToast('No books to export!', 'warning');
        return;
    }
    
    const dataStr = JSON.stringify(books, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `library_books_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showToast('Data exported successfully!', 'success');
}

// Close modals when clicking outside
document.getElementById('issueModal').addEventListener('click', (e) => {
    if (e.target.id === 'issueModal') {
        closeModal();
    }
});

document.getElementById('editModal').addEventListener('click', (e) => {
    if (e.target.id === 'editModal') {
        closeEditModal();
    }
});

document.getElementById('viewModal').addEventListener('click', (e) => {
    if (e.target.id === 'viewModal') {
        closeViewModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape key to close modals
    if (e.key === 'Escape') {
        closeModal();
        closeEditModal();
        closeViewModal();
    }
    
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
});

// Auto-save reminder
setInterval(() => {
    if (books.length > 0) {
        saveBooksToStorage();
    }
}, 30000); // Auto-save every 30 seconds