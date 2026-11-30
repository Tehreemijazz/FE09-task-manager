# Task Manager (React + useState)

An interactive task management app built with React and the `useState` Hook. It was made for assignment **FE09 – React State and useState Hook**.

## Features

- Display a list of tasks
- Add new tasks
- Edit existing task titles (Enter to save, Escape to cancel)
- Delete tasks
- Mark tasks as completed or pending
- Change task priority (low, medium, high)
- Filter tasks by status (all, pending, completed)
- Search tasks by title
- Show total, pending and completed counts
- Show an empty-state screen when there are no tasks or no matches

## Concepts Demonstrated

| Concept | Where it is used |
|---|---|
| Multiple state variables | `tasks`, `newTitle`, `newPriority`, `filter`, `search`, `editingId`, `editText`, `nextId` |
| Lazy initial state | `useState(createInitialTasks)` runs the function only on the first render |
| Functional state updates | `setTasks((prev) => ...)` for add, delete, toggle, priority and edit |
| Immutable array updates | `map`, `filter` and the spread operator instead of `push` or `splice` |
| Immutable nested object updates | `{ ...t, meta: { ...t.meta, priority } }` copies both levels |
| Derived state | Counts and the visible list are calculated during render, not stored in state |
| Controlled inputs | Inputs and selects are driven by state through `value` and `onChange` |
| Conditional rendering | Switches between the task list and the empty state |

## Tech Stack

- React
- Vite
- JavaScript (JSX)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18 or later

### Installation

```bash
git clone https://github.com/Tehreemijazz/FE09-task-manager
cd task-manager
npm install
```

### Run the app

```bash
npm run dev
```

Open the local URL shown in the terminal, usually `http://localhost:5173`.

### Build for production

```bash
npm run build
```

## Project Structure

```
task-manager/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx          # App entry point
    ├── App.jsx           # Renders TaskManager
    └── TaskManager.jsx   # Main component with all state logic
```

## How State Is Managed

Each task is an object with a nested `meta` object:

```js
{ id: 1, title: "Build the task manager", completed: false, meta: { priority: "medium" } }
```

State is never mutated directly. React compares references to decide whether to re-render, so every update creates a new array or object:

```js
// Toggle completed
setTasks((prev) =>
  prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
);

// Change priority (nested object)
setTasks((prev) =>
  prev.map((t) =>
    t.id === id ? { ...t, meta: { ...t.meta, priority } } : t
  )
);
```

## Author

Tehreem Ijaz