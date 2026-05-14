(function () {
  "use strict";

  const STORAGE_KEY = "todo-app-items";
  const addForm = document.getElementById("addForm");
  const todoInput = document.getElementById("todoInput");
  const todoList = document.getElementById("todoList");
  const countText = document.getElementById("countText");
  const emptyState = document.getElementById("emptyState");
  const clearCompleted = document.getElementById("clearCompleted");
  const filterButtons = document.querySelectorAll(".filter");

  let items = load();
  let filter = "all";

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((row) => ({
        id: String(row.id || crypto.randomUUID()),
        text: String(row.text || "").slice(0, 200),
        done: Boolean(row.done),
      }));
    } catch {
      return [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function visibleItems() {
    if (filter === "active") return items.filter((i) => !i.done);
    if (filter === "completed") return items.filter((i) => i.done);
    return items;
  }

  function updateCount() {
    const active = items.filter((i) => !i.done).length;
    const total = items.length;
    countText.textContent =
      total === 0 ? "0 项任务" : `${active} 项未完成 · 共 ${total} 项`;
    const completedCount = items.filter((i) => i.done).length;
    clearCompleted.hidden = completedCount === 0;
  }

  function render() {
    const list = visibleItems();
    todoList.innerHTML = "";

    list.forEach((item) => {
      const li = document.createElement("li");
      li.className = "todo-item" + (item.done ? " done" : "");
      li.dataset.id = item.id;

      const check = document.createElement("button");
      check.type = "button";
      check.className = "todo-check";
      check.setAttribute("aria-label", item.done ? "标记为未完成" : "标记为已完成");
      check.innerHTML =
        '<svg viewBox="0 0 12 10" fill="none" aria-hidden="true"><path d="M1 5l3.5 3.5L11 1" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

      const span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = item.text;

      const del = document.createElement("button");
      del.type = "button";
      del.className = "todo-delete";
      del.setAttribute("aria-label", "删除");
      del.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6"/></svg>';

      li.append(check, span, del);
      todoList.appendChild(li);
    });

    if (list.length > 0) {
      emptyState.hidden = true;
    } else {
      emptyState.hidden = false;
      emptyState.textContent =
        items.length === 0
          ? "还没有任务，在上方添加一条吧。"
          : "当前筛选下没有任务。";
    }
    updateCount();
  }

  addForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;
    items.unshift({
      id: crypto.randomUUID(),
      text,
      done: false,
    });
    todoInput.value = "";
    save();
    render();
    todoInput.focus();
  });

  todoList.addEventListener("click", (e) => {
    const li = e.target.closest(".todo-item");
    if (!li) return;
    const id = li.dataset.id;

    if (e.target.closest(".todo-check")) {
      const item = items.find((i) => i.id === id);
      if (item) {
        item.done = !item.done;
        save();
        render();
      }
      return;
    }

    if (e.target.closest(".todo-delete")) {
      items = items.filter((i) => i.id !== id);
      save();
      render();
    }
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter || "all";
      filterButtons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-selected", on ? "true" : "false");
      });
      render();
    });
  });

  clearCompleted.addEventListener("click", () => {
    items = items.filter((i) => !i.done);
    save();
    render();
  });

  render();
})();
