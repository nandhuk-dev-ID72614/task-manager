const API_URL = "/api/tasks";

const taskForm = document.getElementById("taskForm");
const formTitle = document.getElementById("formTitle");
const taskIdInput = document.getElementById("taskId");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const completedFilter = document.getElementById("completedFilter");
const taskList = document.getElementById("taskList");
const errorBox = document.getElementById("errorBox");

let editingCompleted = false;

function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}

function clearError() {
    errorBox.textContent = "";
    errorBox.classList.add("hidden");
}

async function loadTasks() {
    clearError();
    const params = new URLSearchParams();
    if (searchInput.value.trim()) params.append("search", searchInput.value.trim());
    if (priorityFilter.value) params.append("priority", priorityFilter.value);
    if (completedFilter.value) params.append("completed", completedFilter.value);

    const query = params.toString() ? `?${params.toString()}` : "";

    try {
        const response = await fetch(`${API_URL}${query}`);
        if (!response.ok) throw new Error("Failed to load tasks.");
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (err) {
        showError(err.message);
    }
}

function renderTasks(tasks) {
    taskList.innerHTML = "";

    if (tasks.length === 0) {
        const empty = document.createElement("li");
        empty.className = "card";
        empty.textContent = "No tasks found.";
        taskList.appendChild(empty);
        return;
    }

    tasks.forEach((task) => {
        const li = document.createElement("li");
        li.className = "task-item" + (task.completed ? " completed" : "");

        const info = document.createElement("div");

        const title = document.createElement("p");
        title.className = "task-title";
        title.textContent = task.title;

        const desc = document.createElement("p");
        desc.className = "task-desc";
        desc.textContent = task.description || "";

        const meta = document.createElement("div");
        meta.className = "task-meta";

        const badge = document.createElement("span");
        badge.className = `badge ${task.priority}`;
        badge.textContent = task.priority;
        meta.appendChild(badge);

        if (task.dueDate) {
            const due = document.createElement("span");
            due.textContent = `Due: ${task.dueDate}`;
            meta.appendChild(due);
        }

        info.appendChild(title);
        if (task.description) info.appendChild(desc);
        info.appendChild(meta);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const toggleBtn = document.createElement("button");
        toggleBtn.textContent = task.completed ? "Undo" : "Complete";
        toggleBtn.className = "secondary";
        toggleBtn.addEventListener("click", () => toggleComplete(task));

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => startEdit(task));

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "danger";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        actions.appendChild(toggleBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(info);
        li.appendChild(actions);
        taskList.appendChild(li);
    });
}

taskForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearError();

    const id = taskIdInput.value;
    const payload = {
        title: titleInput.value.trim(),
        description: descriptionInput.value.trim(),
        priority: priorityInput.value,
        dueDate: dueDateInput.value || null,
        completed: id ? editingCompleted : false
    };

    try {
        const url = id ? `${API_URL}/${id}` : API_URL;
        const method = id ? "PUT" : "POST";

        const response = await fetch(url, {
            method: method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error("Could not save task. Check that title is valid.");
        }

        resetForm();
        loadTasks();
    } catch (err) {
        showError(err.message);
    }
});

async function toggleComplete(task) {
    clearError();
    const payload = {
        title: task.title,
        description: task.description,
        priority: task.priority,
        dueDate: task.dueDate,
        completed: !task.completed
    };

    try {
        const response = await fetch(`${API_URL}/${task.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error("Failed to update task.");
        loadTasks();
    } catch (err) {
        showError(err.message);
    }
}

async function deleteTask(id) {
    clearError();
    try {
        const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (!response.ok) throw new Error("Failed to delete task.");
        loadTasks();
    } catch (err) {
        showError(err.message);
    }
}

function startEdit(task) {
    taskIdInput.value = task.id;
    titleInput.value = task.title;
    descriptionInput.value = task.description || "";
    priorityInput.value = task.priority;
    dueDateInput.value = task.dueDate || "";
    editingCompleted = task.completed;

    formTitle.textContent = "Edit Task";
    saveBtn.textContent = "Save Changes";
    cancelBtn.classList.remove("hidden");
    titleInput.focus();
}

function resetForm() {
    taskForm.reset();
    taskIdInput.value = "";
    editingCompleted = false;
    formTitle.textContent = "Add Task";
    saveBtn.textContent = "Add Task";
    cancelBtn.classList.add("hidden");
}

cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", loadTasks);
priorityFilter.addEventListener("change", loadTasks);
completedFilter.addEventListener("change", loadTasks);

loadTasks();
