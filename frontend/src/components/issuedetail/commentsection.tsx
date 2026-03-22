import { useEffect, useRef, useState } from "react";
import { api } from "../../services/api";
import { type ProjectMember } from "../sidebar/assigntoproject";
import { toast } from "react-toastify";
import { useAuth } from "../../context/useauth";

type Comment = {
  id: string;
  content: string;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
    avatarUrl: string | null;
  }
};

export default function CommentSection({issueId, projectRole}: {issueId: string; projectRole: string | null;}) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [content, setContent] = useState("");
  const { user } = useAuth();
  const [editingComment, setEditingComment] = useState<Comment | null>(null);
  const [editContent, setEditContent] = useState("");
  const [mentionQuery, setMentionQuery] = useState("");
  const [showMentions, setShowMentions] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canComment = user && (user.globalRole === "GLOBAL_ADMIN" || projectRole === "PROJECT_ADMIN" || projectRole === "PROJECT_MEMBER");

  useEffect(() => {
    const loadComments = async () => {
      try {
        const res = await api.get(`/issue/${issueId}/comment`);
        setComments(res.data.comments);
      } catch (err) {
        console.error(err);
      }
    };

    loadComments();
  }, [issueId]);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const issueRes = await api.get(`/issue/${issueId}`);
        const projectId = issueRes.data.issue?.board?.project?.id;

        if (!projectId) {
          setMembers([]);
          return;
        }

        const res = await api.get(`/project/${projectId}/member`);
        setMembers(res.data.members);
      } catch (err) {
        console.error(err);
        setMembers([]);
      }
    };

    if(canComment) {
      fetchMembers();
    }
  }, [issueId, canComment]);

  const canModify = (comment: Comment) => {
    return (
      user?.globalRole === "GLOBAL_ADMIN" || projectRole === "PROJECT_ADMIN" || comment.createdBy.id === user?.id
    );
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setContent(text);

    const cursor = e.target.selectionStart;
    const beforeCursor = text.slice(0, cursor);
    const match = beforeCursor.match(/@(\w*)$/);

    if (match) {
      setMentionQuery(match[1]);
      setShowMentions(true);
    } else {
      setShowMentions(false);
    }
  };

  const filteredMembers = members.filter((m) =>
    m.name.startsWith(mentionQuery)
  );

  const selectMention = (name: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursor = textarea.selectionStart;
    const before = content.slice(0, cursor).replace(/@\w*$/, "");
    const after = content.slice(cursor);
    const newText = `${before}@${name} ${after}`;

    setContent(newText);
    setShowMentions(false);

    setTimeout(() => textarea.focus(), 0);
  };

  const postComment = async () => {
    if (!content.trim()) return;
    try {
      await api.post(`/issue/${issueId}/comment`, {
        content
      });

      setContent("");
      setShowMentions(false);
      toast.success("Comment posted");
      const res = await api.get(`/issue/${issueId}/comment`);
      setComments(res.data.comments);
    } catch (err) {
      console.error(err);
    }
  };

  const deleteComment = async (id: string) => {
    if (!confirm("Delete comment?")) return;

    try {
      await api.delete(`/comment/${id}`);
      setComments(prev => prev.filter(c => c.id !== id));
      toast.success("Comment deleted");
    } catch (err) {
      console.error(err);
    }
  };

  const saveEdit = async () => {
    if (!editingComment) return;

    try {
      await api.patch(`/comment/${editingComment.id}`, {
        content: editContent
      });

      setComments(prev =>
        prev.map(c =>
          c.id === editingComment.id
            ? { ...c, content: editContent }
            : c
        )
      );

      setEditingComment(null);
      toast.success("Comment updated");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-neutral-900 rounded-lg p-6 space-y-4">

      <h2 className="text-lg font-semibold">
        Comments
      </h2>

      <div className="space-y-4">

        {comments.length === 0 && (
          <p className="text-sm text-neutral-500">
            No comments yet
          </p>
        )}

        {comments.map((c) => (
          <div
            key={c.id}
            className="group bg-neutral-800 p-3 rounded-lg hover:bg-neutral-700 transition-transform hover:scale-[1.02]"
          >

            <div className="flex justify-between items-start">

              <div className="text-xs text-neutral-400">
                <span className="font-medium text-neutral-300">
                  {c.createdBy.name}
                </span>
                {" · "}
                {new Date(c.createdAt).toLocaleString()}
              </div>

              {canModify(c) && (
                <div className="flex gap-2 text-xs opacity-0 group-hover:opacity-100 transition-opacity">

                  <button
                    onClick={() => {
                      setEditingComment(c);
                      setEditContent(c.content);
                    }}
                    className="px-2 py-1 rounded hover:bg-neutral-700"
                  >
                    ✏️
                  </button>

                  <button
                    onClick={() => deleteComment(c.id)}
                    className="px-2 py-1 rounded hover:bg-red-900"
                  >
                    🗑
                  </button>

                </div>
              )}

            </div>

            <p className="text-sm mt-2 whitespace-pre-wrap">
              {c.content}
            </p>

          </div>
        ))}

      </div>

      <div className="space-y-2 relative">

        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleChange}
          disabled={!canComment}
          placeholder="Write a comment... use @ to mention someone"
          className="w-full bg-neutral-800 p-2 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-neutral-900"
        />

        {showMentions && filteredMembers.length > 0 && canComment && (
          <div className="absolute left-0 right-auto top-full z-20 mt-2 w-full max-w-xs overflow-hidden rounded-xl border border-neutral-700/80 bg-neutral-850 shadow-2xl shadow-black/30 backdrop-blur-sm max-h-48 overflow-y-auto">

            {filteredMembers.map((m) => (
              <div
                key={m.id}
                onClick={() => selectMention(m.name)}
                className="cursor-pointer px-3 py-2.5 text-sm text-neutral-200 transition-colors hover:bg-neutral-700/80"
              >
                <span className="font-medium">@{m.name}</span>
              </div>
            ))}

          </div>
        )}

        <div className="flex justify-end">

          <button
            onClick={postComment}
            disabled={!canComment}
            className="px-3 py-1 bg-blue-600 rounded text-sm hover:bg-blue-500 disabled:bg-neutral-700 disabled:text-neutral-400 disabled:cursor-not-allowed disabled:hover:bg-neutral-700"
          >
            Comment
          </button>

        </div>

      </div>
      {editingComment && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
          onClick={() => setEditingComment(null)}
        >

          <div
            className="bg-neutral-900 p-6 rounded-lg w-full max-w-lg space-y-4"
            onClick={(e) => e.stopPropagation()}
          >

            <h3 className="text-lg font-semibold">
              Edit Comment
            </h3>

            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full bg-neutral-800 p-2 rounded text-sm"
              rows={4}
            />

            <div className="flex justify-end gap-2">

              <button
                onClick={() => setEditingComment(null)}
                className="px-3 py-1 bg-neutral-700 rounded text-sm"
              >
                Cancel
              </button>

              <button
                onClick={saveEdit}
                className="px-3 py-1 bg-blue-600 rounded hover:bg-blue-500 text-sm"
              >
                Save
              </button>

            </div>

          </div>

        </div>
      )}
    </div>
  );
}