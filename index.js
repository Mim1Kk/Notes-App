const noteDialog = document.getElementById('noteDialog');
const noteDialog2 = document.getElementById('noteDialog2');
const titleInput = document.getElementById('noteTitleField');
const contentInput = document.getElementById('noteContent');
const noteForm = document.getElementById('noteForm');
const noteContainer = document.getElementById('notesContainer');




let notes = []
let editingNoteID = null




function saveNote(event){
    event.preventDefault()

    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if(editingNoteID){
        const noteIndex = notes.findIndex(note => note.id === editingNoteID);

        if (noteIndex !== -1) {
            notes[noteIndex] = {
                ...notes[noteIndex],
                title: title,
                content: content,
            };
        }
    } 
    else{
        const today = new Date();
        const timestamp = today.toLocaleString('en-US', {year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true});

        notes.unshift({
            id: generateID(),
            title: title,
            content: content,
            date: timestamp,
        });
    }



    saveNotes()
    renderNotes()
    noteDialog.close()
}


function saveNotes() {
    return localStorage.setItem('quickNotes', JSON.stringify(notes))
}

function deleteNote(noteId, event) {
    const noteCard = event.target.closest('.note-card');
  
    noteCard.classList.add('delete');

    setTimeout(() => {
        notes = notes.filter(note => note.id !== noteId);
        saveNotes();
        renderNotes();
    }, 400);
}


function generateID(){
    //find a better way to make an id
    return Date.now().toString()
}


function loadNotes() {
    const savedNotes = localStorage.getItem('quickNotes')
    return savedNotes ? JSON.parse(savedNotes) : []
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

    notesContainer.innerHTML = notes.map(note => `
        <div class = "note-card" id="noteCard"> 
            <h3 class="note-title">${note.title}</h3>
            <p class="note-content">${note.content}</p>
            <div class="note-card-actions">
                <h4 class = "note-date" id = "noteDate"> ${note.date}</h4>            
                <button class="expand-btn" onclick="openExpandedDialog('${note.id}')" title="Expand Note">🔍</button>
                <button class="edit-btn" onclick="openNoteDialog('${note.id}')" title="Edit Note">✏️</button>
                <button class="delete-btn" onclick="deleteNote('${note.id}', event)" title="Delete Note">🗑️</button>
            </div>
        </div>
    `).join('')

}


function openExpandedDialog(noteId){

    const noteToShow = notes.find(note => note.id === noteId)

    document.getElementById('ex-Title').textContent = noteToShow.title
    
    document.getElementById('ex-Content').textContent = noteToShow.content

    document.getElementById('ex-Date').textContent = noteToShow.date

    noteDialog2.showModal();
}


function openNoteDialog(noteId = null) {
    
    if(noteId){
        const noteToEdit = notes.find(note => note.id === noteId)
        editingNoteID = noteId
        document.getElementById('dialogTitle').textContent = 'Edit Note'
        titleInput.value = noteToEdit.title
        contentInput.value = noteToEdit.content
    }

    else{
        editingNoteID = null
        document.getElementById('dialogTitle').textContent = 'New Note'
        titleInput.value = ''
        contentInput.value = ''
    }
    
    
    noteDialog.showModal()
    titleInput.focus()
}

function closeDialog(event) {
  const dialog = event.currentTarget.closest("dialog");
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



document.addEventListener('DOMContentLoaded', function(){
    notes = loadNotes()
    renderNotes()
    
    noteForm.addEventListener('submit',saveNote);   

    [noteDialog, noteDialog2].forEach(dialog => {
        dialog.addEventListener('click', function (event) {
            if (event.target === dialog) {
                dialog.close();
            }
        });
    });
});