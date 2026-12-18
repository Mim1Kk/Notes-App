const noteEditorDialog = document.getElementById('noteEditorDialog');
const expandedNoteDialog = document.getElementById('expandedNoteDialog');
const notePasswordDialog = document.getElementById('notePasswordDialog');

const titleInput = document.getElementById('noteTitleField');
const contentInput = document.getElementById('noteContent');
const noteForm = document.getElementById('noteForm');
const noteContainer = document.getElementById('notesContainer');
const sortSelect = document.getElementById('sort-select');

const stars = document.querySelectorAll('.star');
let importance_rating = 1;

stars.forEach((item, index) => {
    item.addEventListener('click', () => {
        importance_rating = index + 1;
        updateDiv();
    });
});

const updateDiv = () => {
    stars.forEach((item, index) => {
        if (index < importance_rating) item.classList.add('active');
        else item.classList.remove('active');
    });
};

const hiddenNoteCheckbox = document.getElementById('hiddenNoteCheckbox');
const notePasswordContainer = document.getElementById('notePasswordContainer');
const passwordInput = document.getElementById('notePasswordField');

hiddenNoteCheckbox.addEventListener('change', () => {
    if (hiddenNoteCheckbox.checked) {
        notePasswordContainer.style.display = 'block';
        passwordInput.focus();
    } else {
        notePasswordContainer.style.display = 'none';
        passwordInput.value = '';
    }
});

let notes = [];
let editingNoteID = null;

function saveNote(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();
    const isHidden = hiddenNoteCheckbox.checked;
    const password = passwordInput.value;

    if (isHidden && password.trim() === '') {
        alert('Please enter a password for your hidden note.');
        return;
    }

    if (editingNoteID) {
        const noteIndex = notes.findIndex(note => note.id === editingNoteID);

        if (noteIndex !== -1) {
            notes[noteIndex] = {
                ...notes[noteIndex],
                title: title,
                content: content,
                importance: importance_rating,
                password: isHidden ? password : '',
                isUnlocked: !isHidden
            };
        }
    } else {
        const today = new Date();
        const timestamp = today.toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });

        notes.unshift({
            id: generateID(),
            title: title,
            content: content,
            date: timestamp,
            importance: importance_rating,
            password: isHidden ? password : '',
            isUnlocked: !isHidden
        });
    }

    sortNotes();
    saveTasks();
    renderNotes();
    noteEditorDialog.close();
}

function saveTasks() {
    return localStorage.setItem('quickNotes', JSON.stringify(notes));
}

function deleteNote(noteId, event) {
    const noteCard = event.target.closest('.note-card');
    noteCard.classList.add('delete');

    setTimeout(() => {
        notes = notes.filter(note => note.id !== noteId);
        saveTasks();
        renderNotes();
    }, 400);
}

function generateID() {
    // find a better way to make an id
    return Date.now().toString();
}

function loadNotes() {
    const savedNotes = localStorage.getItem('quickNotes');
    return savedNotes ? JSON.parse(savedNotes) : [];
}

function sortNotes() {
    const sortcategory = sortSelect.value;

    notes.sort((i, j) => {
        if (sortcategory === 'default') {
            return Number(j.id) - Number(i.id);
        }
        if (sortcategory === 'date-desc') {
            return Number(i.id) - Number(j.id);
        }
        if (sortcategory === 'imp-high') {
            return Number(j.importance) - Number(i.importance);
        }
        if (sortcategory === 'imp-low') {
            return Number(i.importance) - Number(j.importance);
        }
    });
}

function renderNotes() {
    if (notes.length === 0) {
        noteContainer.innerHTML = `
            <div class="empty-state">
                <h2>Pretty empty in here 🦆</h2>
                <p>Make a new note by clicking on this button</p>
                <button type="button" class="add-note-btn" onclick="openNoteDialog()">Add a note!</button>
            </div>
        `;
        return;
    }

    noteContainer.innerHTML = notes.map(note => {
        if (note.isUnlocked || !note.password) {
            return `
                <div class="note-card" id="noteCard">
                    <div class="note-card-header"> 
                        <h3 class="note-title">${note.title}</h3>
                        <h4 class="note-importance">${'✦'.repeat(note.importance)}</h4>
                    </div>
                    <p class="note-content">${note.content}</p>
                    <div class="container-card-actions">
                        <h4 class="note-date" id="noteDate">${note.date}</h4>            
                        <button class="expand-btn" onclick="openExpandedDialog('${note.id}')" title="Expand Note">🔍</button>
                        <button class="edit-btn" onclick="openNoteDialog('${note.id}')" title="Edit Note">✏️</button>
                        <button class="delete-btn" onclick="deleteNote('${note.id}', event)" title="Delete Note">🗑️</button>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="note-card" id="noteCard">
                    <div class="note-card-header"> 
                        <h3 class="note-title">${note.title}🔒</h3>
                        <h4 class="note-importance">${'✦'.repeat(note.importance)}</h4>
                    </div>
                    <p class="note-content blurred">${note.content}</p>
                    <div class="container-card-actions">
                        <h4 class="note-date" id="noteDate">${note.date}</h4>            
                        <button class="expand-btn" onclick="openExpandedDialog('${note.id}')" title="Expand Note">🔍</button>
                        <button class="edit-btn" onclick="openNoteDialog('${note.id}')" title="Edit Note">✏️</button>
                        <button class="delete-btn" onclick="deleteNote('${note.id}', event)" title="Delete Note">🗑️</button>
                    </div>
                </div>
            `;
        }
    }).join('');
}

const notePasswordCheck = document.getElementById('notePasswordCheck');
const passSubmitBtn = document.getElementById('pass-btn');

let lockedNoteID = null;
let nextAction = null;

function unlockNote(noteId, action) {
    lockedNoteID = noteId;
    nextAction = action;
    notePasswordCheck.value = '';
    notePasswordDialog.showModal();
    notePasswordCheck.focus();
}

function handlePasswordSubmission() {
    const noteToUnlock = notes.find(note => note.id === lockedNoteID);
    if (!noteToUnlock) return;

    const enteredPassword = notePasswordCheck.value.trim();
    if (enteredPassword === noteToUnlock.password) {
        notePasswordDialog.close();

        if (nextAction === 'expand') {
            document.getElementById('ex-Title').textContent = noteToUnlock.title;
            document.getElementById('ex-Content').textContent = noteToUnlock.content;
            document.getElementById('ex-Date').textContent = noteToUnlock.date;
            expandedNoteDialog.showModal();
        } else if (nextAction === 'edit') {
            showNoteEditor(lockedNoteID);
        }

        lockedNoteID = null;
        nextAction = null;
    } else if (enteredPassword !== null) {
        alert('Wrong password!');
        notePasswordCheck.focus();
    }
}

passSubmitBtn.addEventListener('click', handlePasswordSubmission);

notePasswordCheck.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        handlePasswordSubmission();
    }
});

function openExpandedDialog(noteId) {
    const noteToShow = notes.find(note => note.id === noteId);

    if (noteToShow.password) {
        unlockNote(noteToShow.id, 'expand');
    } else {
        document.getElementById('ex-Title').textContent = noteToShow.title;
        document.getElementById('ex-Content').textContent = noteToShow.content;
        document.getElementById('ex-Date').textContent = noteToShow.date;
        expandedNoteDialog.showModal();
    }
}

function openNoteDialog(noteId = null) {
    if (noteId) {
        const noteToEdit = notes.find(note => note.id === noteId);
        if (noteToEdit.password) {
            unlockNote(noteId, 'edit');
            return;
        }
    }
    showNoteEditor(noteId);
}

function showNoteEditor(noteId = null) {
    stars.forEach((item, index) => {
        item.classList.remove('active');
    });

    if (noteId) {
        const noteToEdit = notes.find(note => note.id === noteId);
        editingNoteID = noteId;
        document.getElementById('dialogTitle').textContent = 'Edit Note';
        titleInput.value = noteToEdit.title;
        contentInput.value = noteToEdit.content;

        for (let i = 0; i < noteToEdit.importance; i++) {
            stars[i].classList.add('active');
        }

        if (noteToEdit.password) {
            hiddenNoteCheckbox.checked = true;
            notePasswordContainer.style.display = 'block';
            passwordInput.value = noteToEdit.password;
        } else {
            hiddenNoteCheckbox.checked = false;
            notePasswordContainer.style.display = 'none';
            passwordInput.value = '';
        }
    } else {
        editingNoteID = null;
        document.getElementById('dialogTitle').textContent = 'New Note';
        titleInput.value = '';
        contentInput.value = '';
        stars[0].classList.add('active');
        hiddenNoteCheckbox.checked = false;
        notePasswordContainer.style.display = 'none';
        passwordInput.value = '';
    }

    noteEditorDialog.showModal();
    titleInput.focus();
}

function closeDialog(event) {
    const dialog = event.currentTarget.closest('dialog');
    dialog?.close();
}

const closeBtns = document.querySelectorAll('.close-btn');
closeBtns.forEach((btn) => {
    btn.addEventListener('click', closeDialog);
});

const cancelBtns = document.querySelectorAll('.cancel-btn');
cancelBtns.forEach((btn) => {
    btn.addEventListener('click', closeDialog);
});

document.addEventListener('DOMContentLoaded', function() {
    notes = loadNotes();
    sortNotes();
    renderNotes();

    sortSelect.addEventListener('change', function() {
        sortNotes();
        renderNotes();
    });

    noteForm.addEventListener('submit', saveNote);

    [noteEditorDialog, expandedNoteDialog, notePasswordDialog].forEach(dialog => {
        dialog.addEventListener('click', function(event) {
            if (event.target === dialog) {
                dialog.close();
            }
        });
    });
});

        