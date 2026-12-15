
import { getTasks, saveTasks } from './storage.js';

// 1. Default application data
const defaultTasks = [
  {
    id: 1,
    title: 'Complete Mathematics assignment',
    subject: 'Mathematics',
    dueDate: '2026-12-17',
    priority: 'High',
    completed: false
  },
  {
    id: 2,
    title: 'Review JavaScript modules',
    subject: 'Programming',
    dueDate: '2026-12-18',
    priority: 'Medium',
    completed: false
  },
  {
    id: 3,
    title: 'Prepare Biology notes',
    subject: 'Biology',
    dueDate: '2026-12-19',
    priority: 'Low',
    completed: true
  }
];

// 2. Initialize task state
let tasks = getTasks();

if (tasks === null) {
  tasks = defaultTasks;
  saveTasks(tasks);
}

// 3. Retrieve all tasks
export function getAllTasks() {
  return tasks;
}

// 4. Create a task
export function addTask(taskData) {
  const newTask = {
    id: Date.now(),
    title: taskData.title.trim(),
    subject: taskData.subject.trim(),
    dueDate: taskData.dueDate,
    priority: taskData.priority,
    completed: false
  };

  tasks = [...tasks, newTask];
  saveTasks(tasks);

  return newTask;
}

// 5. Complete a task
export function completeTask(taskId) {
  tasks = tasks.map(task =>
    task.id === taskId
      ? { ...task, completed: true }
      : task
  );

  saveTasks(tasks);
}

// 6. Update a task
export function updateTask(taskId, updates) {
  tasks = tasks.map(task =>
    task.id === taskId
      ? { ...task, ...updates, id: task.id }
      : task
  );

  saveTasks(tasks);
}

// 7. Delete a task
export function deleteTask(taskId) {
  tasks = tasks.filter(task => task.id !== taskId);
  saveTasks(tasks);
}
