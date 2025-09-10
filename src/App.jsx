import React, { useEffect, useState } from "react";

export default function TaskManager() {
  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem("tasks:v1");
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  });

  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [taskInput, setTaskInput] = useState("");
  const tasksPerPage = 5;
  const WORD_LIMIT = 50;

  useEffect(() => {
    localStorage.setItem("tasks:v1", JSON.stringify(tasks));
  }, [tasks]);

  // Helper function to count words
  function countWords(text) {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  }

  function addTask(e) {
    e.preventDefault();
    const trimmed = taskInput.trim();
    if (!trimmed) return;
    
    const wordCount = countWords(trimmed);
    if (wordCount > WORD_LIMIT) {
      alert(`Task exceeds ${WORD_LIMIT} word limit (${wordCount} words)`);
      return;
    }

    const newTask = {
      id: Date.now().toString(),
      text: trimmed,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTaskInput("");
  }

  function removeTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function toggleComplete(id) {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditText(task.text);
  }

  function saveEdit(id) {
    const trimmed = editText.trim();
    if (!trimmed) return;
    
    const wordCount = countWords(trimmed);
    if (wordCount > WORD_LIMIT) {
      alert(`Task exceeds ${WORD_LIMIT} word limit (${wordCount} words)`);
      return;
    }
    
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text: trimmed } : t))
    );
    setEditingId(null);
    setEditText("");
  }

  function cancelEdit() {
    setEditingId(null);
    setEditText("");
  }

  function clearCompleted() {
    setTasks((prev) => prev.filter((t) => !t.completed));
  }

  const filtered = tasks
    .filter((t) => {
      if (filter === "active") return !t.completed;
      if (filter === "completed") return t.completed;
      return true;
    })
    .filter((t) => t.text.toLowerCase().includes(query.toLowerCase()));

  const totalPages = Math.ceil(filtered.length / tasksPerPage);
  const startIndex = (currentPage - 1) * tasksPerPage;
  const endIndex = startIndex + tasksPerPage;
  const paginatedTasks = filtered.slice(startIndex, endIndex);

  const currentWordCount = countWords(taskInput);
  const editWordCount = countWords(editText);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Animated background */}
      <div className="fixed inset-0 bg-gradient-to-br from-violet-600/10 via-transparent to-blue-600/10 pointer-events-none" />
      
      <div className="relative max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-12 text-center">
          <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">
            Task Manager
          </h1>
          
        </header>

        {/* Glass Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="backdrop-blur-lg bg-white/10 border border-white/20 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-sm font-medium">Total Tasks</p>
                <p className="text-3xl font-bold text-white mt-1">{tasks.length}</p>
              </div>
              <div className="w-12 h-12 bg-violet-500/20 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
          </div>

          <div className="backdrop-blur-lg bg-white/10 border border-white/20 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-sm font-medium">Completed</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {tasks.filter((t) => t.completed).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            </div>
          </div>

          <div className="backdrop-blur-lg bg-white/10 border border-white/20 rounded-2xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-sm font-medium">Active</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {tasks.filter((t) => !t.completed).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Control Bar */}
        <div className="backdrop-blur-lg bg-white/10 border border-white/20 rounded-2xl p-4 mb-6 shadow-2xl">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Filter Tabs */}
            <div className="flex bg-black/20 rounded-xl p-1">
              {["all", "active", "completed"].map((type) => (
                <button
                  key={type}
                  onClick={() => {
                    setFilter(type);
                    setCurrentPage(1);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    filter === type
                      ? "bg-white text-gray-900 shadow-lg"
                      : "text-gray-300 hover:text-white"
                  }`}
                >
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>

            {/* Search and Clear */}
            <div className="flex gap-3 flex-1">
              <div className="relative flex-1">
                <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search tasks..."
                  className="w-full pl-10 pr-4 py-2 bg-black/30 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-violet-500/50 focus:bg-black/40 transition-all"
                />
              </div>
              
              <button
                onClick={clearCompleted}
                className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-400 rounded-xl font-medium transition-all duration-200 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear Done
              </button>
            </div>
          </div>
        </div>

        {/* Add Task Form with Word Counter */}
        <form onSubmit={addTask} className="mb-8">
          <div className="backdrop-blur-lg bg-white/10 border border-white/20 rounded-2xl shadow-2xl">
            <div className="flex gap-1 p-1">
              <input
                name="task"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                className="flex-1 px-5 py-4 bg-transparent text-white placeholder-gray-400 focus:outline-none"
                placeholder="What needs to be done? (max 50 words)"
                autoComplete="off"
              />
              <button
                type="submit"
                disabled={currentWordCount > WORD_LIMIT || !taskInput.trim()}
                className={`px-6 py-4 font-semibold rounded-xl transition-all duration-200 shadow-lg flex items-center gap-2 ${
                  currentWordCount > WORD_LIMIT || !taskInput.trim()
                    ? "bg-gray-600 text-gray-400 cursor-not-allowed"
                    : "bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-700 hover:to-blue-700 text-white hover:shadow-xl"
                }`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add Task
              </button>
            </div>
            {/* Word Counter */}
            <div className="px-5 pb-3">
              <span className={`text-xs ${
                currentWordCount > WORD_LIMIT 
                  ? "text-red-400" 
                  : currentWordCount > WORD_LIMIT * 0.8 
                  ? "text-yellow-400" 
                  : "text-gray-400"
              }`}>
                {currentWordCount}/{WORD_LIMIT} words
                {currentWordCount > WORD_LIMIT && " - Exceeds limit!"}
              </span>
            </div>
          </div>
        </form>

        {/* Task List */}
        <main className="space-y-3 mb-8">
          {paginatedTasks.length === 0 ? (
            <div className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-12 text-center">
              <p className="text-gray-400 text-lg">No tasks found</p>
            </div>
          ) : (
            paginatedTasks.map((task) => (
              <div
                key={task.id}
                className={`backdrop-blur-lg border rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02] ${
                  task.completed
                    ? "bg-green-500/10 border-green-500/30"
                    : "bg-white/10 border-white/20 hover:bg-white/15"
                }`}
              >
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => toggleComplete(task.id)}
                    className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                      task.completed
                        ? "bg-green-500 border-green-500"
                        : "border-gray-400 hover:border-violet-500"
                    }`}
                  >
                    {task.completed && (
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </button>

                  {editingId === task.id ? (
                    <div className="flex-1">
                      <div className="flex gap-2">
                        <input
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="flex-1 px-3 py-2 bg-black/30 border border-white/20 rounded-lg text-white focus:outline-none focus:border-violet-500/50"
                          autoFocus
                        />
                        <button
                          onClick={() => saveEdit(task.id)}
                          disabled={editWordCount > WORD_LIMIT}
                          className={`p-2 border rounded-lg transition-all ${
                            editWordCount > WORD_LIMIT
                              ? "bg-gray-500/20 border-gray-500/50 text-gray-500 cursor-not-allowed"
                              : "bg-green-500/20 hover:bg-green-500/30 border-green-500/50 text-green-400"
                          }`}
                          title="Save"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="p-2 bg-gray-500/20 hover:bg-gray-500/30 border border-gray-500/50 text-gray-400 rounded-lg transition-all"
                          title="Cancel"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                      <span className={`text-xs mt-1 ${
                        editWordCount > WORD_LIMIT ? "text-red-400" : "text-gray-400"
                      }`}>
                        {editWordCount}/{WORD_LIMIT} words
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1">
                        <p className={`text-lg ${
                          task.completed
                            ? "text-gray-400 line-through"
                            : "text-white"
                        }`}>
                          {task.text}
                        </p>
                        <span className="text-xs text-gray-500">
                          {countWords(task.text)} words
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => startEdit(task)}
                          className="p-2 text-gray-400 hover:text-violet-400 hover:bg-violet-500/10 rounded-lg transition-all group"
                          title="Edit task"
                        >
                          <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => removeTask(task.id)}
                          className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all group"
                          title="Delete task"
                        >
                          <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </main>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 backdrop-blur-lg bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/15 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Previous
            </button>

            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 rounded-xl font-medium transition-all ${
                    currentPage === page
                      ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg"
                      : "backdrop-blur-lg bg-white/10 border border-white/20 text-white hover:bg-white/15"
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 backdrop-blur-lg bg-white/10 border border-white/20 text-white rounded-xl hover:bg-white/15 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
            >
              Next
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}