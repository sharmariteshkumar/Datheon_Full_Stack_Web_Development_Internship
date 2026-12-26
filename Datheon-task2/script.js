(() => {
  "use strict";

  const STORAGE_KEY = "focusflow_tasks_v2";
  const $ = (id) => document.getElementById(id);

  let tasks = [];
  let currentFilter = "all";
  let editingId = null;
  let draggedId = null;
  let toastTimer = null;

  function makeId() {
    return window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  function todayString() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      return true;
    } catch (error) {
      console.error("Unable to save tasks:", error);
      showToast("Browser storage unavailable. Try another browser.");
      return false;
    }
  }

  function loadTasks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      tasks = Array.isArray(saved) ? saved.filter(task =>
        task && typeof task.id === "string" && typeof task.title === "string"
      ) : [];
    } catch (error) {
      console.error("Unable to load tasks:", error);
      tasks = [];
    }
  }

  function openModal(task = null) {
    editingId = task ? task.id : null;
    $("modalTitle").textContent = task ? "Edit task" : "Add a task";
    $("taskTitle").value = task ? task.title : "";
    $("taskCategory").value = task ? task.category : "Work";
    $("taskDue").value = task ? task.due : "";
    $("modalBackdrop").classList.add("open");
    $("taskTitle").focus();
  }

  function closeModal() {
    $("modalBackdrop").classList.remove("open");
    $("taskForm").reset();
    editingId = null;
  }

  function getVisibleTasks() {
    let result = tasks.filter(task => {
      if (currentFilter === "active") return !task.completed;
      if (currentFilter === "completed") return task.completed;
      return true;
    });

    const category = $("categoryFilter").value;
    if (category !== "all") result = result.filter(task => task.category === category);

    const query = $("searchInput").value.trim().toLowerCase();
    if (query) result = result.filter(task =>
      `${task.title} ${task.category}`.toLowerCase().includes(query)
    );

    const sort = $("sortBy").value;
    if (sort === "due") result.sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));
    if (sort === "newest") result.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "az") result.sort((a, b) => a.title.localeCompare(b.title));
    return result;
  }

  function render() {
    const completed = tasks.filter(task => task.completed).length;
    const active = tasks.length - completed;
    $("totalCount").textContent = tasks.length;
    $("activeCount").textContent = active;
    $("completedCount").textContent = completed;
    $("progressText").textContent = tasks.length
      ? `${Math.round(completed / tasks.length * 100)}% completed`
      : "Start with one small task";

    document.querySelectorAll(".tab").forEach(button => {
      button.classList.toggle("active", button.dataset.filter === currentFilter);
    });

    const visible = getVisibleTasks();
    $("shownCount").textContent = `${visible.length} task${visible.length === 1 ? "" : "s"} shown`;

    if (!visible.length) {
      const hasTasks = tasks.length > 0;
      $("taskList").innerHTML = `<div class="empty"><div style="font-size:30px">✦</div><strong>${hasTasks ? "No matching tasks" : "Your task list is empty"}</strong>${hasTasks ? "Change your filters or search." : "Click Add task to create your first task."}</div>`;
      return;
    }

    $("taskList").innerHTML = visible.map(task => {
      let dueClass = "";
      if (task.due && !task.completed) {
        if (task.due < todayString()) dueClass = "overdue";
        else if (task.due === todayString()) dueClass = "today";
      }
      const dueText = task.due
        ? new Date(`${task.due}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
        : "No due date";
      return `<article class="task ${task.completed ? "completed" : ""}" draggable="true" data-id="${escapeHTML(task.id)}">
        <button class="check ${task.completed ? "done" : ""}" data-action="toggle" data-id="${escapeHTML(task.id)}" aria-label="${task.completed ? "Mark active" : "Mark complete"}"></button>
        <div class="task-content"><div class="task-title">${escapeHTML(task.title)}</div>
          <div class="meta"><span class="tag">${escapeHTML(task.category)}</span><span class="${dueClass}">${dueText}${dueClass === "overdue" ? " · Overdue" : dueClass === "today" ? " · Today" : ""}</span></div>
        </div>
        <div class="actions"><button class="icon-btn" data-action="edit" data-id="${escapeHTML(task.id)}" aria-label="Edit task" title="Edit">✎</button><button class="icon-btn" data-action="delete" data-id="${escapeHTML(task.id)}" aria-label="Delete task" title="Delete">⌫</button></div>
      </article>`;
    }).join("");
    attachDragEvents();
  }

  function attachDragEvents() {
    document.querySelectorAll(".task").forEach(element => {
      element.addEventListener("dragstart", () => {
        draggedId = element.dataset.id;
        element.classList.add("dragging");
      });
      element.addEventListener("dragend", () => {
        draggedId = null;
        document.querySelectorAll(".task").forEach(item => item.classList.remove("dragging", "over"));
      });
      element.addEventListener("dragover", event => {
        event.preventDefault();
        if (element.dataset.id !== draggedId) element.classList.add("over");
      });
      element.addEventListener("dragleave", () => element.classList.remove("over"));
      element.addEventListener("drop", event => {
        event.preventDefault();
        element.classList.remove("over");
        if (!draggedId || draggedId === element.dataset.id) return;
        const from = tasks.findIndex(task => task.id === draggedId);
        const to = tasks.findIndex(task => task.id === element.dataset.id);
        if (from < 0 || to < 0) return;
        const [moved] = tasks.splice(from, 1);
        tasks.splice(to, 0, moved);
        saveTasks();
        render();
      });
    });
  }

  $("taskForm").addEventListener("submit", event => {
    event.preventDefault();
    const title = $("taskTitle").value.trim();
    if (!title) {
      $("taskTitle").focus();
      showToast("Please enter a task name.");
      return;
    }

    const wasEditing = Boolean(editingId);
    if (wasEditing) {
      const existing = tasks.find(task => task.id === editingId);
      if (!existing) {
        showToast("Task not found. Please try again.");
        closeModal();
        return;
      }
      existing.title = title;
      existing.category = $("taskCategory").value;
      existing.due = $("taskDue").value;
    } else {
      tasks.unshift({
        id: makeId(),
        title,
        category: $("taskCategory").value,
        due: $("taskDue").value,
        completed: false,
        createdAt: Date.now()
      });
    }

    saveTasks();
    closeModal();
    render();
    showToast(wasEditing ? "Task updated successfully." : "Task added successfully.");
  });

  $("taskList").addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const task = tasks.find(item => item.id === button.dataset.id);
    if (!task) return;

    if (button.dataset.action === "toggle") {
      task.completed = !task.completed;
      saveTasks();
      render();
      showToast(task.completed ? "Great work — task completed!" : "Task marked active.");
    } else if (button.dataset.action === "edit") {
      openModal(task);
    } else if (button.dataset.action === "delete") {
      if (window.confirm(`Delete "${task.title}"?`)) {
        tasks = tasks.filter(item => item.id !== task.id);
        saveTasks();
        render();
        showToast("Task deleted.");
      }
    }
  });

  document.querySelectorAll(".tab").forEach(button => {
    button.addEventListener("click", () => {
      currentFilter = button.dataset.filter;
      render();
    });
  });

  $("searchInput").addEventListener("input", render);
  $("categoryFilter").addEventListener("change", render);
  $("sortBy").addEventListener("change", render);
  $("addTaskButton").addEventListener("click", () => openModal());
  $("cancelButton").addEventListener("click", closeModal);
  $("modalBackdrop").addEventListener("click", event => {
    if (event.target === $("modalBackdrop")) closeModal();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $("searchInput").focus();
    }
  });

  $("clearCompleted").addEventListener("click", () => {
    const count = tasks.filter(task => task.completed).length;
    if (!count) return showToast("No completed tasks to clear.");
    if (window.confirm(`Delete all ${count} completed task(s)?`)) {
      tasks = tasks.filter(task => !task.completed);
      saveTasks();
      render();
      showToast("Completed tasks cleared.");
    }
  });

  loadTasks();
  render();
})();
