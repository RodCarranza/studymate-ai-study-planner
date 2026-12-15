
const STORAGE_KEYS = {
  TASKS: "studymate-tasks",
};


export function getTasks() {
  try {
    const tasks = localStorage.getItem(STORAGE_KEYS.TASKS);
    return tasks === null ? null : JSON.parse(tasks);
  } catch (error) {
    console.error("Error retrieving tasks:", error);
    return [];
  }
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(
      STORAGE_KEYS.TASKS,
      JSON.stringify(tasks)
    );
  } catch (error) {
    console.error("Error saving tasks:", error);
  }
}
