import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { api } from "../services/api";
import type { Issue } from "./board";
import CommentSection from "../components/issuedetail/commentsection";
import AuditLogModal from "../components/issuedetail/auditlog";

export default function IssueDetail() {
  const { issueId } = useParams();
  const [issue, setIssue] = useState<Issue | null>(null);
  const [projectRole, setProjectRole] = useState<string | null>(null);
  const [showAuditLog, setShowAuditLog] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchIssue = async () => {
      try {
        const res = await api.get(`/issue/${issueId}`);
        setIssue(res.data.issue);
        setProjectRole(res.data.role);
      } catch (err) {
        console.error(err);
      }
    };

    fetchIssue();
  }, [issueId]);
  const format = (date?: string) => date ? new Date(date).toLocaleDateString() : "—";

  if (issue) {
    return (
    <div className="p-6 space-y-6">

      <div className="bg-neutral-900 rounded-lg p-6 grid grid-cols-2 gap-8">

        <div className="space-y-4">

          <h1 className="text-2xl font-semibold">
            {issue.title}
          </h1>

          <div className="flex gap-3 text-xs">
            <span className="bg-neutral-800 px-2 py-1 rounded">
              {issue.type}
            </span>

            <span className="bg-neutral-800 px-2 py-1 rounded">
              {issue.priority}
            </span>
          </div>

          <div className="text-sm text-neutral-300 whitespace-pre-wrap">
            {issue.description || "No description"}
          </div>

          <button
            onClick={() => setShowAuditLog(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition"
          >
            Audit Log
          </button>
        </div>

        <div className="space-y-3 text-sm">

          <div className="flex justify-between">
            <span className="text-neutral-400">Assigned To</span>
            <span>
              {issue.assignedTo ? issue.assignedTo.name : "Unassigned"}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-neutral-400">Due Date</span>
            <span>{format(issue.dueDate)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-neutral-400">Created</span>
            <span>{format(issue.createdAt)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-neutral-400">Resolved</span>
            <span>{format(issue.resolvedAt)}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-neutral-400">Closed</span>
            <span>{format(issue.closedAt)}</span>
          </div>
        </div>

      </div>

      {issue.parent && (
        <div className="bg-neutral-900 rounded-lg p-5 space-y-2">

          <h2 className="text-sm font-semibold text-neutral-300">
            Parent Story
          </h2>

            <div
              key={issue.parent.id}
              className="bg-neutral-800 p-3 rounded hover:bg-neutral-700 transition"
              onClick={() => navigate(`/dashboard/issue/${issue.parent?.id}`)}
            >
              <div className="flex justify-between items-center">
                <div className="text-sm font-medium">
                  {issue.parent.title}
                </div>

                <span className="text-xs text-neutral-400">
                  {issue.parent.priority}
                </span>

              </div>
            </div>

        </div>
      )}

      {issue.children && issue.children.length > 0 && (
        <div className="bg-neutral-900 rounded-lg p-5 space-y-3">

          <h2 className="text-sm font-semibold text-neutral-300">
            Child Issues
          </h2>

          <div className="space-y-2">
            {issue.children.map(child => (
              <div
                key={child.id}
                className="bg-neutral-800 p-3 rounded hover:bg-neutral-700 transition"
                onClick={() => navigate(`/dashboard/issue/${child.id}`)}
              >
                <div className="flex justify-between items-center">

                  <div className="text-sm font-medium">
                    {child.title}
                  </div>

                  <span className="text-xs text-neutral-400">
                    {child.priority}
                  </span>

                </div>

                <div className="text-xs text-neutral-500 mt-1">
                  {child.type}
                </div>

              </div>
            ))}
          </div>

        </div>
      )}

      {issue.type !== "STORY"  &&
        <CommentSection issueId={issue.id} projectRole={projectRole}/>
      }

      {showAuditLog && (
        <AuditLogModal
          issueId={issue.id}
          onClose={() => setShowAuditLog(false)}
        />
      )}
    </div>
  );
}
}