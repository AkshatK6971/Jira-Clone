import type { Issue } from "../../pages/board";
import { useAuth } from "../../context/useauth";
import { api } from "../../services/api";
import { toast } from "react-toastify";
import { useNavigate } from 'react-router';
import { useState } from "react";
import EditIssueModal from "./editissue";

export default function IssueCard({issue, parent, position, projectRole, refresh}: { issue: Issue; parent: boolean; position: number; projectRole: string; refresh: () => void;}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.globalRole === "GLOBAL_ADMIN" || projectRole === "PROJECT_ADMIN";
  const canEdit = isAdmin || projectRole === "PROJECT_MEMBER";
  const formattedDate = issue.dueDate ? new Date(issue.dueDate).toLocaleDateString() : null;
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);

  const deleteIssue = async () => {
    const confirmDelete = confirm("Delete issue?");
    if (!confirmDelete) return;

    await api.delete(`/issue/${issue.id}`);
    toast.success("Issue deleted");
    refresh();
  };

  const getPriorityColor = (priority:  string) => {
    switch (priority) {
      case "CRITICAL":
        return "bg-[#8f2e94]";
      case "HIGH":
        return "bg-red-400/80";
      case "MEDIUM":
        return "bg-yellow-300/80";
      case "LOW":
        return "bg-green-400/80";
    }
  };

  const getTypeStyle = (type: string) => {
    switch (type) {
      case "BUG":
        return "bg-red-500/10 text-red-400 border border-red-500/20";
      case "TASK":
        return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
    }
  };

  return (
    <>
    <div
      draggable={canEdit && !editingIssue}
      onDragStart={(e) => {
        if (!canEdit) return;
        e.dataTransfer.setData("issueId", issue.id);
        e.dataTransfer.setData("fromPosition", String(position));
        e.stopPropagation();
      }}
      className={`group bg-neutral-800 p-3 rounded-lg border border-neutral-700 hover:bg-neutral-700 hover:border-neutral-500 cursor-pointer space-y-2 transition-all duration-200 hover:scale-[1.03] ${parent ? "ml-4" : ""} ${editingIssue ? "pointer-events-none opacity-50" : ""}`}
      onClick={() => navigate(`/dashboard/issue/${issue.id}`)}
    >

      <div className="flex justify-between items-start gap-2">
        <div className="flex items-start gap-2">
          <div
            className={`w-2.5 h-2.5 mt-1 rounded-full ${getPriorityColor(issue.priority)}`}
          />

          <p className="text-sm font-medium text-neutral-100 leading-snug">
            {issue.title}
          </p>
        </div>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {canEdit && (
            <button
              className="text-xs p-1 hover:bg-neutral-600 rounded"
              onClick={(e) => {
                e.stopPropagation();
                setEditingIssue(issue);
              }}
            >
              ✏️
            </button>
          )}

          {isAdmin && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteIssue();
              }}
              className="text-xs p-1 hover:bg-red-900 rounded"
            >
              🗑
            </button>
          )}
        </div>

      </div>

      <div className="flex gap-2 text-[10px] font-medium uppercase">

        <span className={`px-2 py-0.5 rounded ${getTypeStyle(issue.type)}`}>
          {issue.type}
        </span>

        <span className="px-2 py-0.5 rounded bg-neutral-700 text-neutral-300">
          {issue.priority}
        </span>

      </div>
      <div className="flex justify-between items-center text-xs text-neutral-400">

        <span className="truncate max-w-[60%]">
          {issue.assignedTo ? issue.assignedTo.name : "Unassigned"}
        </span>

        {formattedDate && (
          <span className="text-neutral-500">
            {formattedDate}
          </span>
        )}

      </div>
    </div>

    <EditIssueModal
      issue={editingIssue}
      open={!!editingIssue}
      projectRole={projectRole}
      onClose={() => setEditingIssue(null)}
      refresh={refresh}
    />
    </>
  );
}