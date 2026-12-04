
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskPriority = document.getElementById("task-priority");
const taskDate = document.getElementById("task-date");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const searchInput = document.getElementById("search-input");
const taskFilter = document.getElementById("task-filter");
const emptyMessage = document.getElementById("empty-message");

let tasks = [];

try {
  const savedTasks = JSON.parse(localStorage.getItem("todoTasks"));
  tasks = Array.isArray(savedTasks) ? savedTasks : [];
} catch {
  tasks = [];
}

function saveTasks() {
  localStorage.setItem("todoTasks", JSON.stringify(tasks));
}

function updateDashboard() {
  const total = tasks.length;
  const completed = tasks.filter(task => task.completed).length;
  const active = total - completed;
  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  document.getElementById("total-count").textContent = total;
  document.getElementById("active-count").textContent = active;
  document.getElementById("completed-count").textContent = completed;
  document.getElementById("progress-percent").textContent =
    percentage + "%";
  document.getElementById("progress-bar").style.width =
    percentage + "%";

  taskCount.textContent = `${active} task(s) remaining`;
}

function renderTasks() {
  taskList.replaceChildren();

  const searchText = searchInput.value.trim().toLowerCase();
  const filter = taskFilter.value;

  const visibleTasks = tasks.filter(task => {
    const matchesSearch = task.text.toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" ||
      (filter === "Active" && !task.completed) ||
      (filter === "Completed" && task.completed);

    return matchesSearch && matchesFilter;
  });

  visibleTasks.forEach(task => {
    const li = document.createElement("li");
    li.className = "task-item";

    if (task.completed) {
      li.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Complete task");

    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const details = document.createElement("div");
    details.className = "task-details";

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const priority = document.createElement("span");
    priority.className = `priority ${task.priority || "Medium"}`;
    priority.textContent = `${task.priority || "Medium"} Priority`;
    meta.appendChild(priority);

    if (task.dueDate) {
      const date = document.createElement("span");
      date.textContent = `Due: ${task.dueDate}`;

      if (!task.completed && task.dueDate < getToday()) {
        date.style.color = "#df4d5a";
        date.textContent += " · Overdue";
      }

      meta.appendChild(date);
    }

    details.append(taskText, meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
      const updatedText = prompt("Edit task:", task.text);

      if (updatedText === null) return;

      if (!updatedText.trim()) {
        alert("Task name cannot be empty.");
        return;
      }

      task.text = updatedText.trim();
      saveTasks();
      renderTasks();
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", () => {
      if (!confirm("Delete this task?")) return;

      tasks = tasks.filter(item => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    actions.append(editButton, deleteButton);
    li.append(checkbox, details, actions);
    taskList.appendChild(li);
  });

  emptyMessage.hidden = visibleTasks.length > 0;

  if (visibleTasks.length === 0) {
    emptyMessage.textContent =
      tasks.length === 0
        ? "No tasks yet. Add your first task above!"
        : "No matching tasks found.";
  }

  updateDashboard();
}

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

taskDate.min = getToday();

taskForm.addEventListener("submit", event => {
  event.preventDefault();

  const text = taskInput.value.trim();

  if (!text) {
    alert("Please enter a task name.");
    return;
  }

  if (taskDate.value && taskDate.value < getToday()) {
    alert("Please choose today or a future due date.");
    return;
  }

  tasks.push({
    id: Date.now() + Math.random(),
    text,
    priority: taskPriority.value,
    dueDate: taskDate.value,
    completed: false
  });

  saveTasks();
  taskForm.reset();
  taskPriority.value = "Medium";
  taskDate.min = getToday();

  renderTasks();
  taskInput.focus();
});

searchInput.addEventListener("input", renderTasks);
taskFilter.addEventListener("change", renderTasks);

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach(item => {
      item.classList.remove("active");
    });

    link.classList.add("active");
  });
});

renderTasks();
