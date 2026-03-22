import { useState, useEffect } from "react";
import { api } from "../../services/api";
import { toast } from "react-toastify";
import type { Issue } from "../../pages/board";
import type { Column } from "../../pages/board";
import type { ProjectMember } from "../sidebar/assigntoproject";
import { useAuth } from "../../context/useauth";

export default function EditIssueModal({issue, open, projectRole, onClose, refresh }: {issue: Issue | null; open: boolean; projectRole: string; onClose: () => void; refresh: () => void;}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "CRITICAL">("LOW");
  const [columnId, setColumnId] = useState("");
  const [parentId, setParentId] = useState("");
  const [assignedToId, setAssignedToId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [resolve, setResolve] = useState(false);
  const [close, setClose] = useState(false);
  const {user} = useAuth();

  const [stories, setStories] = useState<Issue[]>([]);
  const [columns, setColumns] = useState<Column[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const isAdmin = user?.globalRole === "GLOBAL_ADMIN" || projectRole === "PROJECT_ADMIN";

  useEffect(() => {
    if (!issue) return;

    const initializeForm = () => {
      setTitle(issue.title);
      setDescription(issue.description || "");
      setPriority(issue.priority as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL");
      setColumnId(issue.columnId || "");
      setParentId(issue.parentId || "");
      setAssignedToId(issue.assignedTo?.id || "");
      setDueDate(issue.dueDate ? issue.dueDate.split("T")[0] : "");
      setResolve(issue.resolvedAt ? true : false);
      setClose(issue.closedAt ? true : false);
    };

    initializeForm();
  }, [issue]);

  useEffect(() => {
    if (!open) return;

    const fetchData = async () => {
      try {
        const storiesRes = await api.get(`/board/${issue?.boardId}/story`);
        const boardRes = await api.get(`/board/${issue?.boardId}`);
        const projectId = boardRes.data.board.projectId;
        if(isAdmin){
          const membersRes = await api.get(`/project/${projectId}/member`);
            setMembers(
            (membersRes.data.members ?? []).filter(
              (member: ProjectMember) =>
                member.role === "PROJECT_ADMIN" || member.role === "PROJECT_MEMBER"
            )
          );
        }
        setStories(storiesRes.data.stories);
        setColumns(boardRes.data.board.columns);
      } catch (err) {
        console.log(err);
      }
    };

    fetchData();
  }, [open, issue?.boardId, isAdmin]);

  if (!open || !issue) return null;
  const isStory = issue.type === "STORY";

  const updateIssue = async () => {
    try {
      await api.patch(`/issue/${issue.id}`, {
        title,
        description,
        priority,
        columnId: isStory ? undefined : columnId || null,
        parentId: isStory ? undefined : parentId || null,
        assignedToId: assignedToId || null,
        dueDate: dueDate || null,
        resolve,
        close,
      });

      toast.success("Issue updated");
      setTitle("");
      setDescription("");
      setPriority("LOW");
      setColumnId("");
      setParentId("");
      setAssignedToId("");
      setDueDate("");
      setResolve(false);
      setClose(false);

      onClose();
      refresh();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 pointer-events-auto" onClick={onClose}>

      <div className="bg-neutral-900 p-6 rounded-lg w-105 space-y-4 max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>

        <h2 className="text-lg font-semibold">
          Edit Issue
        </h2>

        <input
          className="w-full bg-neutral-800 p-2 rounded"
          value={title}
          placeholder={"Title"}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          className="w-full bg-neutral-800 p-2 rounded"
          value={description}
          placeholder={"Description"}
          onChange={(e) => setDescription(e.target.value)}
        />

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
            {columns.map((c) => (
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

        <div className="flex gap-4">

          <label className="flex items-center gap-2 text-sm text-neutral-300">
            <input
              type="checkbox"
              checked={resolve}
              onChange={(e) => setResolve(e.target.checked)}
            />
            Resolve
          </label>

          <label className="flex items-center gap-2 text-sm text-neutral-300">
            <input
              type="checkbox"
              checked={close}
              onChange={(e) => setClose(e.target.checked)}
            />
            Close
          </label>

        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={() => {
              setTitle("");
              setDescription("");
              setPriority("LOW");
              setColumnId("");
              setParentId("");
              setAssignedToId("");
              setDueDate("");
              setResolve(false);
              setClose(false);
              onClose();
            }}
            className="bg-neutral-700 px-3 py-1 rounded"
          >
            Cancel
          </button>

          <button
            onClick={updateIssue}
            className="bg-blue-600 px-3 py-1 rounded hover:bg-blue-500"
          >
            Save
          </button>

        </div>

      </div>

    </div>
  );
}