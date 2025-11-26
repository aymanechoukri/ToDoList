let todos = [];
let currentFilter = "all";
let editingId = null;

// DOM Elements
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const toggleBtn = document.getElementById("toggleBtn");
const listContainer = document.getElementById("listContainer");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const emptyMessage = document.getElementById("emptyMessage");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterBtns = document.querySelectorAll(".filter-btn");

// Load todos from localStorage
function loadTodos() {
  const saved = localStorage.getItem("todos");
  if (saved) {
    try {
      todos = JSON.parse(saved);
    } catch (error) {
      console.error("Error loading todos:", error);
      todos = [];
    }
  }
}

// Save todos to localStorage
function saveTodos() {
  localStorage.setItem("todos", JSON.stringify(todos));
}

// Update statistics
function updateStats() {
  const total = todos.length;
  const active = todos.filter((t) => !t.completed).length;
  const completed = todos.filter((t) => t.completed).length;

  document.getElementById("totalCount").textContent = total;
  document.getElementById("activeCount").textContent = active;
  document.getElementById("completedCount").textContent = completed;

  document
    .querySelectorAll(".filter-count-all")
    .forEach((el) => (el.textContent = total));
  document
    .querySelectorAll(".filter-count-active")
    .forEach((el) => (el.textContent = active));
  document
    .querySelectorAll(".filter-count-completed")
    .forEach((el) => (el.textContent = completed));

  // Show/hide clear completed button
  if (completed > 0) {
    clearCompletedBtn.classList.remove("hidden");
  } else {
    clearCompletedBtn.classList.add("hidden");
  }
}

// Add new todo
function addTodo() {
  const text = taskInput.value.trim();
  if (text === "") return;

  const newTodo = {
    id: Date.now(),
    text: text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  todos.unshift(newTodo);
  saveTodos();
  taskInput.value = "";

  // Show list if hidden
  if (listContainer.classList.contains("hidden")) {
    listContainer.classList.remove("hidden");
    toggleBtn.textContent = "🔼 Hide List";
  }

  renderTodos();
}

// Delete todo
function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  saveTodos();
  renderTodos();
}

// Toggle todo completion
function toggleComplete(id) {
  todos = todos.map((t) =>
    t.id === id ? { ...t, completed: !t.completed } : t
  );
  saveTodos();
  renderTodos();
}

// Start editing
function startEdit(id) {
  editingId = id;
  renderTodos();
}

// Save edit
function saveEdit(id, newText) {
  const trimmedText = newText.trim();

  if (trimmedText === "") {
    deleteTodo(id);
  } else {
    todos = todos.map((t) => (t.id === id ? { ...t, text: trimmedText } : t));
    saveTodos();
  }

  editingId = null;
  renderTodos();
}

// Cancel edit
function cancelEdit() {
  editingId = null;
  renderTodos();
}

// Clear completed
function clearCompleted() {
  todos = todos.filter((t) => !t.completed);
  saveTodos();
  renderTodos();
}

// Filter todos
function getFilteredTodos() {
  if (currentFilter === "active") return todos.filter((t) => !t.completed);
  if (currentFilter === "completed") return todos.filter((t) => t.completed);
  return todos;
}

// Render todos
function renderTodos() {
  const filteredTodos = getFilteredTodos();

  updateStats();

  // Show/hide empty state
  if (filteredTodos.length === 0) {
    taskList.classList.add("hidden");
    emptyState.classList.remove("hidden");

    if (currentFilter === "all") {
      emptyMessage.textContent = "No tasks yet. Add a new task to get started!";
    } else if (currentFilter === "active") {
      emptyMessage.textContent = "No active tasks!";
    } else {
      emptyMessage.textContent = "No completed tasks!";
    }
    return;
  }

  emptyState.classList.add("hidden");
  taskList.classList.remove("hidden");

  // Render task list
  taskList.innerHTML = filteredTodos
    .map((todo) => {
      if (editingId === todo.id) {
        return `
            <li class="flex items-center gap-3 p-4 rounded-xl border-2 bg-gray-50 border-purple-300 animate-slide-in">
              <input
                type="text"
                value="${todo.text}"
                id="editInput-${todo.id}"
                class="flex-1 border-2 border-purple-500 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-purple-200"
                autofocus
              />
              <button onclick="saveEdit(${todo.id}, document.getElementById('editInput-${todo.id}').value)" class="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all" title="Save">
                ✓
              </button>
              <button onclick="cancelEdit()" class="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-all" title="Cancel">
                ✕
              </button>
            </li>
          `;
      }

      return `
          <li class="flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
            todo.completed
              ? "bg-green-50 border-green-200"
              : "bg-gray-50 border-gray-200 hover:border-purple-300"
          } animate-slide-in">
            <button
              onclick="toggleComplete(${todo.id})"
              class="flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                todo.completed
                  ? "bg-green-500 border-green-500"
                  : "border-gray-300 hover:border-purple-500"
              }"
            >
              ${
                todo.completed
                  ? '<span class="text-white text-xs">✓</span>'
                  : ""
              }
            </button>
            <span class="flex-1 ${
              todo.completed ? "line-through text-gray-500" : "text-gray-800"
            }">
              ${todo.text}
            </span>
            <button onclick="startEdit(${
              todo.id
            })" class="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all" title="Edit">
              ✏️
            </button>
            <button onclick="deleteTodo(${
              todo.id
            })" class="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all" title="Delete">
              🗑️
            </button>
          </li>
        `;
    })
    .join("");

  // Auto-focus edit input if editing
  if (editingId) {
    const editInput = document.getElementById(`editInput-${editingId}`);
    if (editInput) {
      setTimeout(() => editInput.focus(), 0);

      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          saveEdit(editingId, editInput.value);
        } else if (e.key === "Escape") {
          cancelEdit();
        }
      });
    }
  }
}

// Event Listeners
addBtn.addEventListener("click", addTodo);

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTodo();
});

toggleBtn.addEventListener("click", () => {
  listContainer.classList.toggle("hidden");
  if (listContainer.classList.contains("hidden")) {
    toggleBtn.textContent = "📋 Show List";
  } else {
    toggleBtn.textContent = "🔼 Hide List";
  }
});

clearCompletedBtn.addEventListener("click", clearCompleted);

filterBtns.forEach((btn) => {
  btn.addEventListener("click", (e) => {
    currentFilter = e.target.closest(".filter-btn").dataset.filter;

    // Update active button
    filterBtns.forEach((b) => {
      b.className =
        "filter-btn px-4 py-2 rounded-lg font-medium transition-all bg-gray-100 text-gray-600 hover:bg-gray-200";
    });

    if (currentFilter === "all") {
      e.target.closest(".filter-btn").className =
        "filter-btn px-4 py-2 rounded-lg font-medium transition-all bg-purple-500 text-white shadow-md";
    } else if (currentFilter === "active") {
      e.target.closest(".filter-btn").className =
        "filter-btn px-4 py-2 rounded-lg font-medium transition-all bg-blue-500 text-white shadow-md";
    } else {
      e.target.closest(".filter-btn").className =
        "filter-btn px-4 py-2 rounded-lg font-medium transition-all bg-green-500 text-white shadow-md";
    }

    renderTodos();
  });
});

// Initialize
loadTodos();
renderTodos();
