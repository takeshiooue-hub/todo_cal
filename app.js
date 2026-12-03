const STORAGE_KEY = "todo-cal-items";
const THEME_KEY = "todo-cal-theme";

const input = document.querySelector("#todoInput");
const addButton = document.querySelector("#addButton");
const todoList = document.querySelector("#todoList");
const statusText = document.querySelector("#statusText");
const clearCompleted = document.querySelector("#clearCompleted");
const themeToggle = document.querySelector("#themeToggle");
const filterButtons = document.querySelectorAll(".filter");

let todos = loadTodos();
let currentFilter = "all";

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function visibleTodos() {
  if (currentFilter === "active") return todos.filter(todo => !todo.done);
  if (currentFilter === "done") return todos.filter(todo => todo.done);
  return todos;
}

function render() {
  const visible = visibleTodos();
  const activeCount = todos.filter(todo => !todo.done).length;
  const doneCount = todos.length - activeCount;

  document.querySelector("#allCount").textContent = todos.length;
  document.querySelector("#activeCount").textContent = activeCount;
  document.querySelector("#doneCount").textContent = doneCount;
  statusText.textContent = `${activeCount}件未完了 / 全${todos.length}件`;

  if (visible.length === 0) {
    const messages = {
      all: "備忘録はまだありません",
      active: "未完了の備忘録はありません",
      done: "完了した備忘録はありません"
    };
    todoList.innerHTML = `<li class="empty">${messages[currentFilter]}</li>`;
    return;
  }

  todoList.innerHTML = visible.map(todo => `
    <li class="todo-item ${todo.done ? "done" : ""}" data-id="${todo.id}">
      <input class="check" type="checkbox" ${todo.done ? "checked" : ""} aria-label="完了状態を切り替え">
      <span class="todo-text">${escapeHtml(todo.text)}</span>
      <button class="delete-button" type="button" aria-label="削除">×</button>
    </li>
  `).join("");
}

function addTodo() {
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  todos.unshift({
    id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())),
    text,
    done: false,
    createdAt: Date.now()
  });
  input.value = "";
  currentFilter = "all";
  filterButtons.forEach(button => button.classList.toggle("active", button.dataset.filter === "all"));
  saveTodos();
  render();
  input.focus();
}

addButton.addEventListener("click", addTodo);
input.addEventListener("keydown", event => {
  if (event.key === "Enter") addTodo();
});

todoList.addEventListener("change", event => {
  if (!event.target.classList.contains("check")) return;
  const item = event.target.closest(".todo-item");
  const todo = todos.find(entry => entry.id === item.dataset.id);
  if (todo) {
    todo.done = event.target.checked;
    saveTodos();
    render();
  }
});

todoList.addEventListener("click", event => {
  if (!event.target.classList.contains("delete-button")) return;
  const item = event.target.closest(".todo-item");
  todos = todos.filter(todo => todo.id !== item.dataset.id);
  saveTodos();
  render();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(entry => entry.classList.toggle("active", entry === button));
    render();
  });
});

clearCompleted.addEventListener("click", () => {
  todos = todos.filter(todo => !todo.done);
  saveTodos();
  render();
});

const savedTheme = localStorage.getItem(THEME_KEY);
if (savedTheme === "dark") document.body.classList.add("dark");

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(THEME_KEY, document.body.classList.contains("dark") ? "dark" : "light");
});

render();
