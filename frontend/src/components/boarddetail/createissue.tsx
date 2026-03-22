import { useState, useEffect } from "react";
import { api } from "../../services/api";
import { toast } from "react-toastify";
import type { Board } from "../../pages/boardhome";
import type { Issue } from "../../pages/board";
import type { ProjectMember } from "../sidebar/assigntoproject";
import { useAuth } from "../../context/useauth";

export default function CreateIssueModal({board, open, projectRole, onClose, refresh}: { board: Board; open: boolean; projectRole: string; onClose: () => void;refresh: () => void; }) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"STORY" | "TASK" | "BUG">("TASK");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "CRITICAL">("LOW");
  const [parentId, setParentId] = useState("");
  const [assignedToId, setAssignedToId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [columnId, setColumnId] = useState("");
  const [stories, setStories] = useState<Issue[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const isAdmin = user?.globalRole === "GLOBAL_ADMIN" || projectRole === "PROJECT_ADMIN";

  useEffect(() => {
    if (!open) return;
    if (!isAdmin) return;

    const fetchMembers = async () => {
      try {
        const res = await api.get(`/project/${board.projectId}/member`);
        setMembers(
          (res.data.members ?? []).filter(
            (member: ProjectMember) =>
              member.role === "PROJECT_ADMIN" || member.role === "PROJECT_MEMBER"
          )
        );
      } catch (err) {
        console.log(err);
      }
    };

    fetchMembers();
  }, [open, board.projectId, isAdmin]);

  useEffect(() => {
    if (!open) return;

    const fetchStories = async () => {
      try {
        const res = await api.get(`/board/${board.id}/story`);
        setStories(res.data.stories);
        setParentId("");
      } catch (err) {
        console.log(err);
      }
    };

    fetchStories();
  }, [open, board.id]);

  if (!open) return null;
  const isStory = type === "STORY";

  const createIssue = async () => {
    try {
      if(type === 'STORY') {
        await api.post(`/board/${board.id}/story`, {
          title,
          description,
          type,
          priority,
          assignedToId: assignedToId || null,
          dueDate: dueDate || null
        });
      } else {
        await api.post(`/column/${columnId}/issue`, {
          title,
          description,
          type,
          priority,
          parentId: parentId || null,
          assignedToId: assignedToId || null,
          dueDate: dueDate || null
        });
      }

      toast.success("Issue created");
      setTitle("");
      setDescription("");
      setParentId("");
      setColumnId("");
      setAssignedToId("");
      setDueDate("");
      onClose();
      refresh();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">

      <div className="bg-neutral-900 p-6 rounded-lg w-105 space-y-2 max-h-[80vh] overflow-y-auto">

        <h2 className="text-lg font-semibold">
          Create Issue
        </h2>

        <input
          className="w-full bg-neutral-800 p-2 rounded"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          className="w-full bg-neutral-800 p-2 rounded"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label className="text-sm text-neutral-400">
          Type
        </label>
        <select
          className="w-full bg-neutral-800 p-2 rounded"
          value={type}
          onChange={(e) => setType(e.target.value as "STORY" | "TASK" | "BUG")}
        >
          <option value="STORY">Story</option>
          <option value="TASK">Task</option>
          <option value="BUG">Bug</option>
        </select>

        <label className="text-sm text-neutral-400">
          Priority
        </label>
        <select
          className="w-full bg-neutral-800 p-2 rounded"
          value={priority}
          onChange={(e) => setPriority(e.target.value as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL")}
        >
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>

        {!isStory && (
          <>
            <label className="text-sm text-neutral-400">
              Column
            </label>
            <select
              className="w-full bg-neutral-800 p-2 rounded"
              value={columnId}
              onChange={(e) => setColumnId(e.target.value)}
            >
              <option value="">Select column</option>

              {board.columns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </>
        )}

        {!isStory && (
          <>
            <label className="text-sm text-neutral-400">
              Parent Story
            </label>
            <select
              className="w-full bg-neutral-800 p-2 rounded"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
            >
              <option value="">No parent</option>

              {stories.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </>
        )}

        {isAdmin && (
          <>
          <label className="text-sm text-neutral-400">
            Assign To
          </label>
          <select
            className="w-full bg-neutral-800 p-2 rounded"
            value={assignedToId}
            onChange={(e) => setAssignedToId(e.target.value)}
          >
            <option value="">Unassigned</option>

            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          </>
        )}

        <label className="text-sm text-neutral-400">
          Due Date
        </label>
        <input
          type="date"
          className="w-full bg-neutral-800 p-2 rounded"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />

        <div className="flex justify-end gap-2">

          <button
            onClick={() => {
              setTitle("");
              setDescription("");
              setParentId("");
              setAssignedToId("");
              setDueDate("");
              onClose();
            }}
            className="bg-neutral-700 px-3 py-1 rounded"
          >
            Cancel
          </button>

          <button
            onClick={createIssue}
            className="bg-blue-600 px-3 py-1 rounded hover:bg-blue-500"
          >
            Create
          </button>

        </div>

      </div>

    </div>
  );
} 