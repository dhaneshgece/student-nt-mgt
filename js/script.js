// Notes Management System JavaScript

// Global variables
let notes = [];
let editingNoteId = null;

// DOM elements
const addNoteBtn = document.getElementById('addNoteBtn');
const noteForm = document.getElementById('noteForm');
const formTitle = document.getElementById('formTitle');
const saveNoteBtn = document.getElementById('saveNote');
const cancelNoteBtn = document.getElementById('cancelNote');
const searchInput = document.getElementById('searchInput');
const notesContainer = document.getElementById('notesContainer');
const noNotesMsg = document.getElementById('noNotes');

// Form inputs
const subjectInput = document.getElementById('subject');
const classInput = document.getElementById('className');
const titleInput = document.getElementById('noteTitle');
const contentInput = document.getElementById('noteContent');

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadNotesFromStorage();
    displayNotes();
    setupEventListeners();
});

// Set up all event listeners
function setupEventListeners() {
    addNoteBtn.addEventListener('click', showAddForm);
    saveNoteBtn.addEventListener('click', saveNote);
    cancelNoteBtn.addEventListener('click', hideForm);
    searchInput.addEventListener('input', handleSearch);
}

// Load notes from localStorage
function loadNotesFromStorage() {
    const savedNotes = localStorage.getItem('studentNotes');
    if (savedNotes) {
        notes = JSON.parse(savedNotes);
    }
}

// Save notes to localStorage
function saveNotesToStorage() {
    localStorage.setItem('studentNotes', JSON.stringify(notes));
}

// Show add note form
function showAddForm() {
    formTitle.textContent = 'Add New Note';
    clearForm();
    editingNoteId = null;
    noteForm.classList.remove('hidden');
    subjectInput.focus();
}

// Show edit note form
function showEditForm(noteId) {
    const note = notes.find(n => n.id === noteId);
    if (!note) return;

    formTitle.textContent = 'Edit Note';
    subjectInput.value = note.subject;
    classInput.value = note.className;
    titleInput.value = note.title;
    contentInput.value = note.content;
    editingNoteId = noteId;
    noteForm.classList.remove('hidden');
    subjectInput.focus();
}

// Hide form and clear inputs
function hideForm() {
    noteForm.classList.add('hidden');
    clearForm();
    editingNoteId = null;
}

// Clear all form inputs
function clearForm() {
    subjectInput.value = '';
    classInput.value = '';
    titleInput.value = '';
    contentInput.value = '';
}

// Save note (add new or update existing)
function saveNote() {
    // Get form values
    const subject = subjectInput.value.trim();
    const className = classInput.value.trim();
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    // Validate inputs
    if (!subject || !className || !title || !content) {
        alert('Please fill in all fields');
        return;
    }

    if (editingNoteId) {
        // Update existing note
        const noteIndex = notes.findIndex(n => n.id === editingNoteId);
        if (noteIndex !== -1) {
            notes[noteIndex] = {
                ...notes[noteIndex],
                subject,
                className,
                title,
                content,
                updatedAt: new Date().toISOString()
            };
        }
    } else {
        // Add new note
        const newNote = {
            id: Date.now().toString(),
            subject,
            className,
            title,
            content,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        notes.unshift(newNote);
    }

    // Save to localStorage and refresh display
    saveNotesToStorage();
    displayNotes();
    hideForm();
}

// Delete note
function deleteNote(noteId) {
    if (confirm('Are you sure you want to delete this note?')) {
        notes = notes.filter(note => note.id !== noteId);
        saveNotesToStorage();
        displayNotes();
    }
}

// Handle search functionality
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        displayNotes();
    } else {
        const filteredNotes = notes.filter(note => 
            note.subject.toLowerCase().includes(searchTerm) ||
            note.title.toLowerCase().includes(searchTerm)
        );
        displayNotes(filteredNotes);
    }
}

// Display notes in the container
function displayNotes(notesToShow = notes) {
    // Clear container
    notesContainer.innerHTML = '';

    // Show "no notes" message if empty
    if (notesToShow.length === 0) {
        const message = searchInput.value.trim() ? 
            'No notes found matching your search.' : 
            'No notes yet. Click "Add Note" to get started!';
        
        notesContainer.innerHTML = `
            <div class="no-notes">
                <p>${message}</p>
            </div>
        `;
        return;
    }

    // Create note cards
    notesToShow.forEach(note => {
        const noteCard = createNoteCard(note);
        notesContainer.appendChild(noteCard);
    });
}

// Create individual note card element
function createNoteCard(note) {
    const card = document.createElement('div');
    card.className = 'note-card';
    
    const formattedDate = formatDate(note.updatedAt || note.createdAt);
    
    card.innerHTML = `
        <div class="note-header">
            <div class="note-meta">
                <div class="note-subject">${escapeHtml(note.subject)}</div>
                <div class="note-class">${escapeHtml(note.className)}</div>
            </div>
            <div class="note-actions">
                <button class="btn-small btn-edit" onclick="showEditForm('${note.id}')">Edit</button>
                <button class="btn-small btn-delete" onclick="deleteNote('${note.id}')">Delete</button>
            </div>
        </div>
        <div class="note-title">${escapeHtml(note.title)}</div>
        <div class="note-content">${escapeHtml(note.content)}</div>
        <div class="note-date">${formattedDate}</div>
    `;
    
    return card;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}