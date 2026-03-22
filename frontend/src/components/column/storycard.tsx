import type { Issue } from "../../pages/board";
import { useAuth } from "../../context/useauth";
import { api } from "../../services/api";
import { toast } from "react-toastify";
import { useNavigate } from 'react-router';
import { useState } from "react";
import EditIssueModal from "../column/editissue";

export default function StoryCard({story, projectRole, refresh}: {story: Issue; projectRole: string; refresh: () => void;}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user?.globalRole === "GLOBAL_ADMIN" || projectRole === "PROJECT_ADMIN";
  const canEdit = isAdmin || projectRole === "PROJECT_MEMBER";
  const formattedDate = story.dueDate ? new Date(story.dueDate).toLocaleDateString() : null;
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);

  const deleteStory = async () => {
    const confirmDelete = confirm("Delete story?");
    if (!confirmDelete) return;

    await api.delete(`/issue/${story.id}`);
    toast.success("Story deleted");
    refresh();
  };

  const getPriorityColor = (priority: string) => {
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
      case "STORY":
        return "bg-purple-500/10 text-purple-400 border border-purple-500/20";
    }
  };

  return (
    <>
      <div
        className={`group bg-neutral-800 p-3 rounded-lg border border-neutral-700 hover:bg-neutral-700 hover:border-neutral-500 cursor-pointer space-y-2 transition-all duration-200 hover:scale-[1.03] ${editingIssue ? "pointer-events-none opacity-50" : ""}`}
        onClick={() => navigate(`/dashboard/issue/${story.id}`)}
      >
        <div className="flex justify-between items-start gap-2">
          <div className="flex items-start gap-2">
            <div
              className={`w-2.5 h-2.5 mt-1 rounded-full ${getPriorityColor(
                story.priority
              )}`}
            />

            <p className="text-sm font-medium text-neutral-100 leading-snug">
              {story.title}
            </p>
          </div>

          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {canEdit && (
              <button
                className="text-xs p-1 hover:bg-neutral-600 rounded"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingIssue(story);
                }}
              >
                ✏️
              </button>
            )}

            {isAdmin && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteStory();
                }}
                className="text-xs p-1 hover:bg-red-900 rounded"
              >
                🗑
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-2 text-[10px] font-medium uppercase tracking-wide">
          <span className={`px-2 py-0.5 rounded ${getTypeStyle(story.type)}`}>
            {story.type}
          </span>

          <span className="px-2 py-0.5 rounded bg-neutral-700 text-neutral-300">
            {story.priority}
          </span>
        </div>

        <div className="flex justify-between items-center text-xs text-neutral-400">
          <span className="truncate max-w-[60%]">
            {story.assignedTo ? story.assignedTo.name : "Unassigned"}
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