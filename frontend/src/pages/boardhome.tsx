import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useParams, useNavigate } from "react-router";
import { useAuth } from "../context/useauth";
import { toast } from "react-toastify";
import CreateBoardModal from "../components/boardhome/createboard";
import EditBoardModal from "../components/boardhome/editboard";
import { type Project } from "../components/common/sidebar";
import type { Column } from "./board";

export type Board = {
  id: string;
  name: string;
  projectId: string;
  columns: Column[];
};

export default function BoardHome() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [boards, setBoards] = useState<Board[]>([]);
  const [project, setProject] = useState<Project | null>(null);

  const [createBoard, setCreateBoard] = useState(false);
  const [editBoard, setEditBoard] = useState<Board | null>(null);

  const isAdmin = user?.globalRole === "GLOBAL_ADMIN" || project?.role === "PROJECT_ADMIN";

  useEffect(() => {
    if (!projectId) return;

    const fetchData = async () => {
      try {
        const [boardsRes, projectRes] = await Promise.all([
          api.get(`/project/${projectId}/board`),
          api.get(`/project/${projectId}`)
        ]);

        setBoards(boardsRes.data.boards);
        setProject(projectRes.data.project);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
  }, [projectId]);

  const refreshBoards = async () => {
    if (!projectId) return;
    const res = await api.get(`/project/${projectId}/board`);
    setBoards(res.data.boards);
  };

  const deleteBoard = async (id: string) => {
    if (!confirm("Delete board?")) return;
    await api.delete(`/board/${id}`);

    setBoards((prev) => prev.filter((b) => b.id !== id));
    toast.success("Board deleted");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Boards</h1>

        {isAdmin && (
          <button
            onClick={() => setCreateBoard(true)}
            className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-500"
          >
            + Board
          </button>
        )}
      </div>

      {boards.length === 0 && (
        <p className="text-neutral-400 text-sm">No boards yet</p>
      )}

      <div className="grid md:grid-cols-3 gap-6">
        {boards.map((board) => (
          <div
            key={board.id}
            className="group p-6 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-neutral-700 flex items-center justify-between transition-transform duration-200 hover:scale-105"
          >
            <div
              className="flex-1 cursor-pointer"
              onClick={() => navigate(`/dashboard/board/${board.id}`)}
            >
              <h2 className="font-semibold">{board.name}</h2>
            </div>

            {isAdmin && (
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                <button
                  onClick={() => setEditBoard(board)}
                  className="text-xs px-2 py-1 hover:bg-neutral-800 rounded"
                >
                  ✏️
                </button>

                <button
                  onClick={() => deleteBoard(board.id)}
                  className="text-xs px-2 py-1 hover:bg-red-900 rounded"
                >
                  🗑
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <CreateBoardModal
        open={createBoard}
        onClose={() => setCreateBoard(false)}
        refresh={refreshBoards}
      />

      <EditBoardModal
        board={editBoard}
        onClose={() => setEditBoard(null)}
        refresh={refreshBoards}
      />
    </div>
  );
}