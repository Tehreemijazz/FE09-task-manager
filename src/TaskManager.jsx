import { useState } from "react";

// Lazy initial state: this function only runs on the first render.
const createInitialTasks = () => [
  {
    id: 1,
    title: "Read about the useState Hook",
    completed: true,
    meta: { priority: "high" },
  },
  {
    id: 2,
    title: "Build the task manager",
    completed: false,
    meta: { priority: "medium" },
  },
  {
    id: 3,
    title: "Practice immutable updates",
    completed: false,
    meta: { priority: "low" },
  },
];

const PRIORITIES = ["low", "medium", "high"];
const FILTERS = ["all", "pending", "completed"];

export default function TaskManager() {
  // Multiple state variables, each owning one piece of UI state
  const [tasks, setTasks] = useState(createInitialTasks);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [nextId, setNextId] = useState(4);

  // ---------- Handlers (functional updates + immutability) ----------

  // Add: spread the previous array into a new one (never push)
  const addTask = (e) => {
    e.preventDefault();

    const title = newTitle.trim();
    if (!title) return;

    setTasks((prev) => [
      ...prev,
      {
        id: nextId,
        title,
        completed: false,
        meta: { priority: newPriority },
      },
    ]);
    setNextId((n) => n + 1);
    setNewTitle("");
  };

  // Delete: filter returns a new array
  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  // Toggle completed/pending: map + copy only the changed object
  const toggleTask = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      )
    );
  };

  // Priority lives in a nested object, so copy BOTH levels
  const changePriority = (id, priority) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, meta: { ...t.meta, priority } }
          : t
      )
    );
  };

  // Edit title
  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.title);
  };

  const saveEdit = (id) => {
    const title = editText.trim();

    if (title) {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, title } : t))
      );
    }
    setEditingId(null);
  };

  // ---------- Derived values (computed, not stored in state) ----------
  const total = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const pendingCount = total - completedCount;

  const visibleTasks = tasks
    .filter((t) => {
      if (filter === "completed") return t.completed;
      if (filter === "pending") return !t.completed;
      return true;
    })
    .filter((t) =>
      t.title.toLowerCase().includes(search.trim().toLowerCase())
    );

  return (
    <div className="tm">
      <style>{css}</style>

      {/* Header with counts */}
      <header className="tm-head">
        <h1>Task manager</h1>
        <div className="tm-counts">
          <span><b>{total}</b> total</span>
          <span><b>{pendingCount}</b> pending</span>
          <span><b>{completedCount}</b> completed</span>
        </div>
      </header>

      {/* Add task form */}
      <form className="tm-add" onSubmit={addTask}>
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="What needs doing?"
          aria-label="New task title"
        />
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value)}
          aria-label="New task priority"
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <button type="submit" className="primary">
          Add task
        </button>
      </form>

      {/* Search + filter */}
      <div className="tm-tools">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title"
          aria-label="Search tasks"
        />
        <div className="tm-filters" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={filter === f ? "on" : ""}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Empty-state screen OR task list */}
      {visibleTasks.length === 0 ? (
        <div className="tm-empty">
          <h2>
            {total === 0
              ? "No tasks yet"
              : search
              ? `Nothing matches “${search}”`
              : `No ${filter} tasks`}
          </h2>

          <p>
            {total === 0
              ? "Add your first task above to get started."
              : "Try a different search or switch the filter."}
          </p>

          {total > 0 && (
            <button
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <ul className="tm-list">
          {visibleTasks.map((task) => (
            <li
              key={task.id}
              className={`${task.completed ? "done" : ""} p-${task.meta.priority}`}
            >
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task.id)}
                aria-label={`Mark "${task.title}" as ${
                  task.completed ? "pending" : "completed"
                }`}
              />

              {editingId === task.id ? (
                <input
                  className="edit"
                  autoFocus
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") saveEdit(task.id);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                />
              ) : (
                <span className="title">{task.title}</span>
              )}

              <select
                value={task.meta.priority}
                onChange={(e) => changePriority(task.id, e.target.value)}
                aria-label={`Priority for ${task.title}`}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              {editingId === task.id ? (
                <>
                  <button onClick={() => saveEdit(task.id)}>Save</button>
                  <button onClick={() => setEditingId(null)}>Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => startEdit(task)}>Edit</button>
                  <button
                    className="danger"
                    onClick={() => deleteTask(task.id)}
                  >
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const css = `
  .tm {
    --ink: #14303a;
    --paper: #f4f6f5;
    --card: #fff;
    --line: #d5dcd9;
    --accent: #0f766e;
    --hi: #c2410c;
    --mid: #b7791f;
    --lo: #5b7a73;

    max-width: 720px;
    min-height: 100vh;
    margin: 0 auto;
    padding: 24px 16px;
    box-sizing: border-box;
    font-family: Georgia, "Times New Roman", serif;
    color: var(--ink);
    background: var(--paper);
  }

  .tm * {
    box-sizing: border-box;
    font-family: inherit;
  }

  /* Header */
  .tm-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 16px;
  }

  .tm-head h1 {
    margin: 0;
    font-size: 2rem;
    letter-spacing: -0.02em;
  }

  .tm-counts {
    display: flex;
    gap: 14px;
    font-size: 0.95rem;
  }

  .tm-counts b {
    font-size: 1.15rem;
  }

  /* Forms and controls */
  .tm-add,
  .tm-tools {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
  }

  .tm input:not([type="checkbox"]),
  .tm select {
    padding: 9px 10px;
    border: 1px solid var(--line);
    border-radius: 6px;
    background: var(--card);
    color: var(--ink);
    font-size: 1rem;
  }

  .tm-add input {
    flex: 1;
    min-width: 180px;
  }

  .tm-tools input {
    flex: 1;
    min-width: 160px;
  }

  .tm button {
    padding: 9px 12px;
    border: 1px solid var(--line);
    border-radius: 6px;
    background: var(--card);
    color: var(--ink);
    font-size: 0.95rem;
    cursor: pointer;
  }

  .tm button:hover {
    border-color: var(--accent);
  }

  .tm button.primary,
  .tm-filters button.on {
    background: var(--accent);
    border-color: var(--accent);
    color: #fff;
  }

  .tm button.danger {
    color: var(--hi);
  }

  .tm :focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  .tm-filters {
    display: flex;
    gap: 4px;
  }

  .tm-filters button {
    text-transform: capitalize;
  }

  /* Task list */
  .tm-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .tm-list li {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    padding: 10px 12px;
    background: var(--card);
    border: 1px solid var(--line);
    border-left: 5px solid var(--mid);
    border-radius: 6px;
  }

  .tm-list li.p-high {
    border-left-color: var(--hi);
  }

  .tm-list li.p-low {
    border-left-color: var(--lo);
  }

  .tm-list .title,
  .tm-list .edit {
    flex: 1;
    min-width: 140px;
  }

  .tm-list li.done .title {
    text-decoration: line-through;
    opacity: 0.55;
  }

  .tm-list select {
    padding: 6px 8px;
    font-size: 0.9rem;
  }

  .tm-list button {
    padding: 6px 10px;
    font-size: 0.9rem;
  }

  /* Empty state */
  .tm-empty {
    padding: 48px 16px;
    text-align: center;
    border: 2px dashed var(--line);
    border-radius: 8px;
  }

  .tm-empty h2 {
    margin: 0 0 6px;
    font-size: 1.3rem;
  }

  .tm-empty p {
    margin: 0 0 14px;
    opacity: 0.75;
  }
`;