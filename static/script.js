const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const search = document.getElementById("search");
const csrfToken = document.querySelector('meta[name="csrf-token"]').content;

let tasks = [];

async function apiFetch(url, options = {}) {
    const headers = {
        ...(options.headers || {}),
        "X-CSRFToken": csrfToken
    };
    const response = await fetch(url, {
        ...options,
        headers,
        credentials: "same-origin"
    });

    if (response.status === 401 || response.status === 403) {
        window.location.href = "/login";
        throw new Error("Please log in again.");
    }
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Something went wrong. Please try again.");
    }
    return response;
}

async function loadTasks() {
    try {
        const response = await apiFetch("/api/tasks");
        tasks = await response.json();
        displayTasks();
    } catch (error) {
        if (error.message !== "Please log in again.") alert(error.message);
    }
}

function displayTasks() {
    taskList.innerHTML = "";
    const searchText = search.value.toLowerCase();

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    filteredTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";
        if (task.completed) item.classList.add("completed");

        const info = document.createElement("div");
        const heading = document.createElement("h3");
        heading.textContent = task.title;

        const details = document.createElement("p");
        details.textContent = `Due: ${task.due_date} | Priority: ${task.priority}`;
        info.append(heading, details);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.textContent = task.completed ? "Undo" : "Complete";
        completeButton.addEventListener("click", () =>
            updateTask(task.id, !task.completed)
        );

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => deleteTask(task.id));

        actions.append(completeButton, deleteButton);
        item.append(info, actions);
        taskList.appendChild(item);
    });

    updateDashboard();
}

async function addTask(title, due_date, priority) {
    try {
        await apiFetch("/api/tasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, due_date, priority })
        });
        await loadTasks();
    } catch (error) {
        alert(error.message);
    }
}

async function updateTask(id, completed) {
    try {
        await apiFetch(`/api/tasks/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ completed })
        });
        await loadTasks();
    } catch (error) {
        alert(error.message);
    }
}

async function deleteTask(id) {
    if (!confirm("Delete this task?")) return;
    try {
        await apiFetch(`/api/tasks/${id}`, { method: "DELETE" });
        await loadTasks();
    } catch (error) {
        alert(error.message);
    }
}

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;

    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
    document.getElementById("progress").style.width = percentage + "%";
    document.getElementById("progressText").textContent = percentage + "% Completed";
}

taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const due_date = document.getElementById("dueDate").value;
    const priority = document.getElementById("priority").value;

    if (!title || !due_date) {
        alert("Please enter all task details.");
        return;
    }

    await addTask(title, due_date, priority);
    taskForm.reset();
});

search.addEventListener("input", displayTasks);
loadTasks();
