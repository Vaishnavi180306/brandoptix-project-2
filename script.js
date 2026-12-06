// To-Do App: add, complete, delete, counter, filters, localStorage
const STORAGE_KEY = "todo-tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const errorEl = document.getElementById("error");
const list = document.getElementById("task-list");
const counter = document.getElementById("counter");
const emptyEl = document.getElementById("empty");
const clearBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (e) {
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
        // storage unavailable (private mode): app still works for this session
    }
}

function addTask(text) {
    tasks.push({ id: Date.now() + Math.random(), text: text, done: false });
    saveTasks();
    render();
}

function toggleTask(id) {
    const task = tasks.find(function (t) { return t.id === id; });
    if (task) {
        task.done = !task.done;
        saveTasks();
        render();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(function (t) { return t.id !== id; });
    saveTasks();
    render();
}

function clearCompleted() {
    tasks = tasks.filter(function (t) { return !t.done; });
    saveTasks();
    render();
}

function visibleTasks() {
    if (currentFilter === "active") return tasks.filter(function (t) { return !t.done; });
    if (currentFilter === "completed") return tasks.filter(function (t) { return t.done; });
    return tasks;
}

function updateCounter() {
    const total = tasks.length;
    const remaining = tasks.filter(function (t) { return !t.done; }).length;
    if (total === 0) {
        counter.textContent = "No tasks yet";
    } else {
        counter.textContent = remaining + " of " + total + " tasks remaining";
    }
}

function render() {
    list.innerHTML = "";
    const items = visibleTasks();

    items.forEach(function (task) {
        const li = document.createElement("li");
        li.className = "task-item" + (task.done ? " done" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.id = "task-" + task.id;
        checkbox.addEventListener("change", function () { toggleTask(task.id); });

        const label = document.createElement("label");
        label.className = "task-text";
        label.htmlFor = checkbox.id;
        label.textContent = task.text; // textContent prevents HTML injection

        const del = document.createElement("button");
        del.type = "button";
        del.className = "delete-btn";
        del.textContent = "Delete";
        del.setAttribute("aria-label", "Delete task: " + task.text);
        del.addEventListener("click", function () { deleteTask(task.id); });

        li.append(checkbox, label, del);
        list.appendChild(li);
    });

    if (items.length === 0) {
        emptyEl.hidden = false;
        if (tasks.length === 0) emptyEl.textContent = "Nothing here yet. Add your first task above.";
        else if (currentFilter === "active") emptyEl.textContent = "No active tasks. Nice work!";
        else emptyEl.textContent = "No completed tasks yet.";
    } else {
        emptyEl.hidden = true;
    }

    clearBtn.hidden = !tasks.some(function (t) { return t.done; });
    updateCounter();
}

form.addEventListener("submit", function (event) {
    event.preventDefault();
    const text = input.value.trim();
    if (text === "") {
        errorEl.hidden = false;
        input.focus();
        return;
    }
    errorEl.hidden = true;
    addTask(text);
    input.value = "";
    input.focus();
});

input.addEventListener("input", function () { errorEl.hidden = true; });

filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
        currentFilter = btn.dataset.filter;
        filterButtons.forEach(function (b) {
            const active = b === btn;
            b.classList.toggle("active", active);
            b.setAttribute("aria-pressed", String(active));
        });
        render();
    });
});

clearBtn.addEventListener("click", clearCompleted);

render();
