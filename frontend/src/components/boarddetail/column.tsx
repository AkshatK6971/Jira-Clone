import { useState } from "react";
import { api } from "../../services/api";
import { useAuth } from "../../context/useauth";
import type { Column, Issue } from "../../pages/board";
import EditColumnModal from "../column/editcolumn";
import { toast } from "react-toastify";
import IssueCard from "../column/issuecard";
import StoryCard from "../column/storycard";

export default function Column({column, projectRole, refresh}: { column: Column; projectRole: string; refresh: () => void;}) {
  const [openColumnEdit, setOpenColumnEdit] = useState(false);
  const { user } = useAuth();

  const isAdmin = user?.globalRole === "GLOBAL_ADMIN" || projectRole === "PROJECT_ADMIN";
  const deleteColumn = async () => {
    const confirmDelete = confirm("Delete column?");
    if (!confirmDelete) return;
    await api.delete(`/column/${column.id}`);
    toast.success("Column deleted");
    refresh();
  };

  const handleDrop = async (e: React.DragEvent) => {
    const issueId = e.dataTransfer.getData("issueId");
    const fromPosition = Number(e.dataTransfer.getData("fromPosition"));

    if (!issueId) return;

    if (fromPosition > column.position) {
      toast.error("Cannot move issue backwards");
      return;
    }

    await api.patch(`/issue/${issueId}`, {
      columnId: column.id
    });

    toast.success("Issue moved successfully");
    refresh();
  };

  const storyGroups: Record<string, { story: Issue; children: Issue[] }> = {};
  const standaloneIssues: Issue[] = [];

  column.issues.forEach((issue) => {

    if (issue.parentId && issue.parent) {

      if (!storyGroups[issue.parentId]) {
        storyGroups[issue.parentId] = {
          story: issue.parent,
          children: []
        };
      }

      storyGroups[issue.parentId].children.push(issue);
      return;
    }

    standaloneIssues.push(issue);
  });

  return (
    <div className="w-65 bg-neutral-900 rounded-lg p-4 flex flex-col gap-3"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >

      <div className="group flex justify-between items-center">

        <div className="text-sm text-neutral-300">
          {column.name}
          <span className="ml-2 text-xs text-neutral-500">
            {column.issues.length}/{column.wipLimit}
          </span>
        </div>

        {isAdmin && (
          <div className="flex gap-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity">

            <button
              onClick={() => setOpenColumnEdit(true)}
              className="px-2 py-1 hover:bg-neutral-800 rounded"
            >
              ✏️
            </button>

            <button
              onClick={() => deleteColumn()}
              className="px-2 py-1 hover:bg-red-900 rounded"
            >
              🗑
            </button>

          </div>
        )}

      </div>

      {Object.values(storyGroups).map(({ story, children }) => (

        <div key={story.id} className="space-y-2">
          <StoryCard
            story={story}
            projectRole={projectRole}
            refresh={refresh}
          />

          {children.map(issue => (
            <IssueCard
              key={issue.id}
              issue={issue}
              parent={true}
              position={column.position}
              projectRole={projectRole}
              refresh={refresh}
            />
          ))}
        </div>

      ))}

      {standaloneIssues.map(issue => (
        <IssueCard
          key={issue.id}
          issue={issue}
          parent={false}
          position={column.position}
          projectRole={projectRole}
          refresh={refresh}
        />
      ))}

      {openColumnEdit && (
        <EditColumnModal
          column={column}
          open={openColumnEdit}
          onClose={() => setOpenColumnEdit(false)}
          refresh={refresh}
        />
      )}

    </div>
  );
}