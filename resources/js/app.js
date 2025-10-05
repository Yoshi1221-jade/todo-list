let tasks = [];
let editingTaskId = null;

const addBtn = document.getElementById('add-task-btn');
const updateBtn = document.getElementById('update-task-btn');
const cancelBtn = document.getElementById('cancel-edit-btn');

const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');

document.addEventListener('DOMContentLoaded', () => {
    // Button events
    addBtn.addEventListener('click', addTask);
    updateBtn.addEventListener('click', updateTask);
    cancelBtn.addEventListener('click', cancelEdit);

    // Fetch tasks on load
    fetchTasks();

    // Delegated click for task actions (Start/Edit/Delete)
    document.querySelector('.board').addEventListener('click', async (e) => {
        const button = e.target.closest('button');
        if (!button) return;

        const taskId = parseInt(button.dataset.taskId);
        const action = button.dataset.action;
        const newStatus = button.dataset.status;

        if (!taskId || !action) return;

        switch (action) {
            case 'delete':
                await deleteTask(taskId);
                break;
            case 'edit':
                startEdit(taskId);
                break;
            case 'move':
                if (newStatus) await moveTask(taskId, newStatus);
                break;
        }
    });
});

// ----------------------
// Fetch all tasks from backend
// ----------------------
async function fetchTasks() {
    try {
        const response = await fetch('/tasks');
        const data = await response.json();
        tasks = data;
        renderAllTasks();
    } catch (error) {
        console.error('Error fetching tasks:', error);
    }
}

// ----------------------
// Add Task
// ----------------------
async function addTask() {
    const titleInput = document.getElementById("new-title");
    const descInput = document.getElementById("new-desc");
    const title = titleInput.value.trim();
    const desc = descInput.value.trim();

    if (!title || !desc) return alert("Please enter both title and description!");

    if (!confirm(`Add this task?\nTitle: ${title}\nDescription: ${desc}`)) return;

    try {
        const response = await fetch('/tasks/check-and-add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({ title, description: desc })
        });

        const data = await response.json();

        if (!data.success) {
            alert('Error adding task: ' + (data.message || 'Unknown'));
            return;
        }

        tasks.push({
            id: data.task.id,
            title: data.task.title,
            description: data.task.description,
            status: data.task.status || 'todo'
        });

        titleInput.value = '';
        descInput.value = '';
        renderAllTasks();
        alert('Task added successfully!');

    } catch (error) {
        console.error('Add task error:', error);
        alert('Error adding task');
    }
}

// ----------------------
// Start Editing Task
// ----------------------
function startEdit(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    editingTaskId = taskId;
    document.getElementById('edit-title').value = task.title;
    document.getElementById('edit-desc').value = task.description;
    document.getElementById('edit-form').style.display = 'block';
}

// ----------------------
// Update Task
// ----------------------
async function updateTask() {
    if (editingTaskId === null) return;

    const newTitle = document.getElementById('edit-title').value.trim();
    const newDesc = document.getElementById('edit-desc').value.trim();

    if (!newTitle || !newDesc) return alert("Please enter both title and description!");

    if (!confirm(`Update this task?\nNew Title: ${newTitle}\nNew Description: ${newDesc}`)) return;

    try {
        const response = await fetch(`/tasks/${editingTaskId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({ title: newTitle, description: newDesc })
        });

        if (!response.ok) return alert('Error updating task');

        const task = tasks.find(t => t.id === editingTaskId);
        task.title = newTitle;
        task.description = newDesc;
        editingTaskId = null;
        document.getElementById('edit-form').style.display = 'none';
        renderAllTasks();
        alert('Task updated successfully!');
    } catch (error) {
        console.error('Update task error:', error);
        alert('Error updating task');
    }
}

// ----------------------
// Cancel Edit
// ----------------------
function cancelEdit() {
    editingTaskId = null;
    document.getElementById('edit-form').style.display = 'none';
}

// ----------------------
// Move Task (Start/Back/Complete/Reopen)
// ----------------------
async function moveTask(taskId, newStatus) {
    try {
        const response = await fetch(`/tasks/${taskId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({ status: newStatus })
        });

        if (!response.ok) throw new Error('Failed to update task status');

        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.status = newStatus;
            renderAllTasks();
        }
    } catch (error) {
        console.error('Error moving task:', error);
        alert('Error moving task: ' + error.message);
    }
}

// ----------------------
// Delete Task
// ----------------------
async function deleteTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    if (!confirm(`Delete task "${task.title}"?`)) return;

    try {
        const response = await fetch(`/tasks/${taskId}`, {
            method: 'DELETE',
            headers: { 'X-CSRF-TOKEN': csrfToken }
        });

        if (response.ok) {
            tasks = tasks.filter(t => t.id !== taskId);
            renderAllTasks();
        } else {
            alert('Error deleting task');
        }
    } catch (error) {
        console.error('Error deleting task:', error);
        alert('Error deleting task');
    }
}

// ----------------------
// Render Tasks
// ----------------------
function renderAllTasks() {
    const todoList = document.getElementById('todo-list');
    const inprogressList = document.getElementById('inprogress-list');
    const doneList = document.getElementById('done-list');

    todoList.innerHTML = '';
    inprogressList.innerHTML = '';
    doneList.innerHTML = '';

    tasks.forEach(task => {
        const card = createTaskCard(task);
        if (task.status === 'todo') todoList.appendChild(card);
        if (task.status === 'inprogress') inprogressList.appendChild(card);
        if (task.status === 'done') doneList.appendChild(card);
    });
}

// ----------------------
// Create Task Card HTML (Start → Edit → Delete)
// ----------------------
function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = `task-card ${task.status}`;
    card.dataset.taskId = task.id;

    const title = document.createElement('div');
    title.className = 'task-title';
    title.textContent = task.title;

    const desc = document.createElement('div');
    desc.className = 'task-desc';
    desc.textContent = task.description;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    // Buttons in order: Start/Back/Reopen, Edit, Delete
    if (task.status === 'todo') {
        actions.innerHTML = `
            <button class="task-btn start-btn" data-action="move" data-status="inprogress" data-task-id="${task.id}">Start</button>
            <button class="task-btn edit-btn" data-action="edit" data-task-id="${task.id}">Edit</button>
            <button class="task-btn delete-btn" data-action="delete" data-task-id="${task.id}">Delete</button>
        `;
    } else if (task.status === 'inprogress') {
        actions.innerHTML = `
            <button class="task-btn back-btn" data-action="move" data-status="todo" data-task-id="${task.id}">Back</button>
            <button class="task-btn complete-btn" data-action="move" data-status="done" data-task-id="${task.id}">Complete</button>
            <button class="task-btn edit-btn" data-action="edit" data-task-id="${task.id}">Edit</button>
            <button class="task-btn delete-btn" data-action="delete" data-task-id="${task.id}">Delete</button>
        `;
    } else if (task.status === 'done') {
        actions.innerHTML = `
            <button class="task-btn reopen-btn" data-action="move" data-status="inprogress" data-task-id="${task.id}">Reopen</button>
            <button class="task-btn edit-btn" data-action="edit" data-task-id="${task.id}">Edit</button>
            <button class="task-btn delete-btn" data-action="delete" data-task-id="${task.id}">Delete</button>
        `;
    }

    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(actions);

    return card;
}


function getActionButtonsHTML(task) {
    let buttons = '';

    // Move / Start / Back / Complete / Reopen
    if (task.status === 'todo') {
        buttons += `<button class="btn" data-action="move" data-task-id="${task.id}" data-status="inprogress">Start</button>`;
    } else if (task.status === 'inprogress') {
        buttons += `
            <button class="btn" data-action="move" data-task-id="${task.id}" data-status="todo">Back</button>
            <button class="btn" data-action="move" data-task-id="${task.id}" data-status="done">Complete</button>
        `;
    } else if (task.status === 'done') {
        buttons += `<button class="btn" data-action="move" data-task-id="${task.id}" data-status="inprogress">Reopen</button>`;
    }

    // Edit
    buttons += `<button class="btn" data-action="edit" data-task-id="${task.id}">Edit</button>`;
    // Delete
    buttons += `<button class="btn" data-action="delete" data-task-id="${task.id}">Delete</button>`;

    return buttons;
}
