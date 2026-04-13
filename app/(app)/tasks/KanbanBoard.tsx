"use client";
import { useState } from "react";
import Badge from "@/components/ui/Badge";
import Avatar from "@/components/ui/Avatar";
import { formatDate } from "@/lib/utils";

const COLS = [
  { id: "todo", label: "To Do", bg: "bg-gray-100" },
  { id: "in_progress", label: "In Progress", bg: "bg-blue-50" },
  { id: "review", label: "Review", bg: "bg-yellow-50" },
  { id: "done", label: "Done", bg: "bg-green-50" },
];
const PC: Record<string, string> = { critical: "red", high: "orange", medium: "blue", low: "gray" };

type Task = { id: string; title: string; status: string; priority: string; assignee_name?: string; project_name?: string; due_date?: string };

export default function KanbanBoard({ tasks: init, userRole }: { tasks: Record<string,unknown>[]; userRole: string; userId: string }) {
  const [tasks, setTasks] = useState<Task[]>(init as unknown as Task[]);
  const [dragging, setDragging] = useState<string | null>(null);

  const byStatus = COLS.reduce((a, c) => { a[c.id] = tasks.filter(t => t.status === c.id); return a; }, {} as Record<string, Task[]>);

  async function move(id: string, status: string) {
    if (status === "done" && userRole === "member") return;
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    await fetch(`/api/tasks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <p className="text-sm text-[#6e6e73]">{tasks.length} tasks</p>
        <button className="btn btn-primary text-sm">+ New Task</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {COLS.map(col => (
          <div key={col.id} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (dragging) move(dragging, col.id); setDragging(null); }}>
            <div className={`flex items-center justify-between px-3 py-2 rounded-xl mb-2 ${col.bg}`}>
              <span className="text-sm font-semibold">{col.label}</span>
              <span className="text-xs text-[#6e6e73] bg-white px-2 py-0.5 rounded-full">{byStatus[col.id].length}</span>
            </div>
            <div className="flex flex-col gap-2 min-h-[100px]">
              {byStatus[col.id].map(task => (
                <div key={task.id} draggable onDragStart={() => setDragging(task.id)} onDragEnd={() => setDragging(null)}
                  className={`bg-white border border-[#e5e5ea] rounded-xl p-3 cursor-grab hover:shadow-md transition-shadow ${dragging === task.id ? "opacity-50" : ""}`}>
                  <p className="text-sm font-medium mb-2 leading-snug">{task.title}</p>
                  {task.project_name && <p className="text-xs text-[#6e6e73] mb-2">{task.project_name}</p>}
                  <div className="flex items-center justify-between">
                    <Badge label={task.priority} color={PC[task.priority]} />
                    {task.assignee_name && <Avatar name={task.assignee_name} size="xs" />}
                  </div>
                  {task.due_date && <p className={`text-xs mt-2 ${new Date(task.due_date) < new Date() ? "text-red-500" : "text-[#6e6e73]"}`}>Due {formatDate(task.due_date)}</p>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
