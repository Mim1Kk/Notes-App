let tasks = [];
let editingTaskID = null;
let importance_rating = 1;


const taskEditorDialog = document.getElementById('taskEditorDialog');
const taskTitleField = document.getElementById('taskTitleField');
const taskAdder = document.getElementById('taskAdder');
const taskForm = document.getElementById('taskForm');
const tasksContainerList = document.getElementById('tasksContainerList');
const sortSelect = document.getElementById('sort-select');


const stars = document.querySelectorAll('.star');
const updateDiv = () => {
    stars.forEach((item, index) => {
        item.classList.toggle('active', index < importance_rating);
    });
};

stars.forEach((item, index) => {
    item.addEventListener('click', () => {
        importance_rating = index + 1;
        updateDiv();
    });
});

function generateID() {
    // find a better way to make an id
    return Date.now().toString();
}

function ShowTaskEditor(taskID = null) {
    editingTaskID = taskID;

    if (taskID) {
        const taskToEdit = tasks.find(task => task.id === taskID);
        if (!taskToEdit) return;
        document.getElementById('dialogTitle').textContent = 'Edit Task';
        taskTitleField.value = taskToEdit.title;
        importance_rating = taskToEdit.importance || 1;
    } else {
        document.getElementById('dialogTitle').textContent = 'New Task';
        taskTitleField.value = '';
        importance_rating = 1;
    }

    updateDiv();
    taskEditorDialog.showModal();
    taskTitleField.focus();
}


function saveTask(event) {
    event.preventDefault();

    const title = taskTitleField.value.trim();
    if (title === '') return;

    if (editingTaskID) {
        const taskIndex = tasks.findIndex(task => task.id === editingTaskID);
        if (taskIndex !== -1) {
            tasks[taskIndex] = {
                ...tasks[taskIndex],
                title: title,
                importance: importance_rating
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

        tasks.unshift({
            id: generateID(),
            title: title,
            date: timestamp,
            importance: importance_rating,
            done: false
        });
    }

    editingTaskID = null;
    sortTasks();
    saveTasks();
    renderTasks();
    taskEditorDialog.close();
}

function saveTasks() {
    return localStorage.setItem('taskslist', JSON.stringify(tasks));
}

function toggleTask(taskId) {
    const task = tasks.find(task => task.id === taskId);
    if (!task) return;

    task.done = !task.done;
    saveTasks();
    renderTasks();
}

function sortTasks() {
    const sortcategory = sortSelect.value;

    tasks.sort((i, j) => {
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
        return 0;
    });
}
//-------------------------------------------------------------------------------------
function deleteTask(taskId, event) {
    const taskItem = event.target.closest('.task-item');
    if (taskItem) {
        taskItem.classList.add('delete');
    }

    setTimeout(() => {
        tasks = tasks.filter(task => task.id !== taskId);
        saveTasks();
        renderTasks();
    }, 400);
}
//-------------------------------------------------------------------------------------

function renderTasks() {
    if (tasks.length === 0) {
        tasksContainerList.innerHTML = `
            <div class="empty-state">
                <h2>Pretty empty in here 🦆</h2>
                <p>Make a new task by clicking on this button</p>
                <button type="button" class="add-note-btn" onclick="ShowTaskEditor()">Add a Task!</button>
            </div>
        `;
        return;
    }

    tasksContainerList.innerHTML = tasks.map(task => `
        <li class="task-item ${task.done ? 'done' : ''}">
            <div class="task-container">
                <input type="checkbox" aria-label="Done" ${task.done ? 'checked' : ''} onchange="toggleTask('${task.id}')">
                <div class="task-body">
                    <span class="task-title">${task.title}</span>
                    <span class="note-importance">${'✦'.repeat(task.importance || 1)}</span>
                </div>
                <div class="task-info">
                    <span class="task-date">${task.date}</span>
                    <div class="task-info-actions">
                        <button class="edit-btn" onclick="ShowTaskEditor('${task.id}')" title="Edit Task">✏️</button>
                        <button class="delete-btn" onclick="deleteTask('${task.id}', event)" title="Delete Task">🗑️</button>
                    </div>
                </div>
            </div>
        </li>
    `).join('');
}
//-------------------------------------------------------------------------------------

function loadTasks() {
    const savedTasks = localStorage.getItem('taskslist');
    return savedTasks ? JSON.parse(savedTasks) : [];
}

taskForm.addEventListener('submit', saveTask);

taskAdder.addEventListener('click', () => ShowTaskEditor());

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
    tasks = loadTasks();
    sortTasks();
    renderTasks();

    sortSelect.addEventListener('change', function() {
        sortTasks();
        renderTasks();
    });


    [taskEditorDialog].forEach(dialog => {
        dialog.addEventListener('click', function(event) {
            if (event.target === dialog) {
                dialog.close();
            }
        });
    });
});

//render the tasks in a checkbox esque list
//configure the edits and deletes
//configure the filters and sorts