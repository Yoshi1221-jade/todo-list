<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>TodoList</title>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>

<div class="container">
    <h1>Todo List App</h1>

    <div class="add-task">
    <input type="text" id="new-title" placeholder="Task Title">
    <input type="text" id="new-desc" placeholder="Task Description">
    <button type="button" id="add-task-btn">Add Task</button>
</div>


    <div id="edit-form" class="task-form" style="display: none;">
    <h2>Edit Task</h2>
    <input type="text" id="edit-title" placeholder="Task Title">
    <textarea id="edit-desc" placeholder="Task Description"></textarea>
    <button type="button" id="update-task-btn">Update Task</button>
    <button type="button" id="cancel-edit-btn">Cancel</button>
</div>


    <div class="board">
        <div class="column">
            <h2 class="column-title todo-title">To Do</h2>
            <div class="task-list" id="todo-list"></div>
        </div>
        
        <div class="column">
            <h2 class="column-title inprogress-title">In Progress</h2>
            <div class="task-list" id="inprogress-list"></div>
        </div>
        
        <div class="column">
            <h2 class="column-title done-title">Done</h2>
            <div class="task-list" id="done-list"></div>
        </div>
    </div>
</div>

</body>
</html>
