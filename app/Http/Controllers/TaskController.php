<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index()
    {
        return view('welcome');
    }

    public function getTasks()
    {
        return Task::all();
    }

   public function checkAndAddTask(Request $request)
{
    $validated = $request->validate([
        'title' => 'required|string|max:255',
        'description' => 'required|string'
    ]);

    $task = Task::create([
        'title' => $validated['title'],
        'description' => $validated['description'],
        'status' => 'todo'
    ]);

    return response()->json([
        'success' => true,
        'task' => $task
    ], 201);
}


    public function updateTask(Task $task, Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'required|string'
        ]);

        $task->update($validated);
        return response()->json($task);
    }

    public function updateStatus(Task $task, Request $request)
    {
        $validated = $request->validate([
            'status' => 'required|in:todo,inprogress,done'
        ]);

        $task->update($validated);
        return response()->json($task);
    }

    public function deleteTask(Task $task)
    {
        $task->delete();
        return response()->json(['message' => 'Task deleted']);
    }
}