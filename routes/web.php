<?php

use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Route;

Route::get('/', [TaskController::class, 'index'])->name('tasks.index');
Route::get('/tasks', [TaskController::class, 'getTasks']);
Route::post('/tasks/check-and-add', [TaskController::class, 'checkAndAddTask']);
Route::put('/tasks/{task}', [TaskController::class, 'updateTask']);
Route::put('/tasks/{task}/status', [TaskController::class, 'updateStatus']);
Route::delete('/tasks/{task}', [TaskController::class, 'deleteTask']);