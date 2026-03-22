import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { api } from "../services/api";
import { type Board } from "./boardhome";
import { useAuth } from "../context/useauth";
import Column from "../components/boarddetail/column";
import CreateColumnModal from "../components/boarddetail/createcolumn";
import CreateIssueModal from "../components/boarddetail/createissue";
import { toast } from "react-toastify";

export type Issue = {
  id: string;
  description: string;
  title: string;
  type: "BUG" | "STORY" | "TASK";
  columnId?: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  parentId?: string;
  boardId: string;
  createdAt: string;
  children?: {
    id: string;
    title: string;
    priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    type: "BUG" | "STORY" | "TASK";
  }[];
  parent?: {
    id: string;
    title: string;
    description: string;
    type: "STORY";
    priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    dueDate: string;
    assignedTo?: {
      id: string;
      name: string;
    } | null;
    boardId: string;
    resolvedAt: string;
    closedAt: string;
    createdAt: string;
  };
  dueDate: string;
  assignedTo?: {
    id: string;
    name: string;
  } | null;
  resolvedAt: string;
  closedAt: string;
};

export type Column = {
  id: string;
  name: string;
  wipLimit: number;
  position: number;
  issues: Issue[];
};

export default function Board() {
  const { boardId } = useParams();
  const { user } = useAuth();

  const [board, setBoard] = useState<Board | null>(null);
  const [projectRole, setProjectRole] = useState("");
  const [draggedColumn, setDraggedColumn] = useState<Column | null>(null);
  const [openCreateColumn, setOpenCreateColumn] = useState(false);
  const [openCreateIssue, setOpenCreateIssue] = useState(false);

  useEffect(() => {
    const fetchBoard = async () => {
      if (!boardId) return;

      try{
        const res = await api.get(`/board/${boardId}`);
        setBoard(res.data.board);
        setProjectRole(res.data.role);
      }
      catch(err) {
        console.log(err);
      }
    };

    fetchBoard();
  }, [boardId]);

  if (!board) return null;
  const refresh = async () => {
        const res = await api.get(`/board/${boardId}`);
        setBoard(res.data.board);
  }

  const isAdmin = projectRole === "PROJECT_ADMIN" || user?.globalRole === "GLOBAL_ADMIN";
  const canCreateIssues = isAdmin || projectRole === "PROJECT_MEMBER";

  return (
    <div className="h-full flex flex-col gap-4">

      <div className="flex justify-between items-center">

        <h1 className="text-2xl font-bold">{board.name}</h1>

        <div className="flex gap-2">

          {canCreateIssues && (
            <button
              onClick={() => setOpenCreateIssue(true)}
              className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-500"
            >
              + Issue
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => setOpenCreateColumn(true)}
              className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-500"
            >
              + Column
            </button>
          )}

        </div>

      </div>

      <div className="flex gap-6 overflow-x-auto pb-4">

      {board.columns.map((column) => (
        <div
          key={column.id}
          draggable={isAdmin}
          onDragStart={() => setDraggedColumn(column)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={async () => {
            if (!draggedColumn || draggedColumn.id === column.id) return;

            await api.patch(`/column/${draggedColumn.id}`, {
              position: column.position
            });

            setDraggedColumn(null);
            toast.success("Column moved successfully");
            refresh();
          }}
        >
          <Column
            column={column}
            projectRole={projectRole}
            refresh={refresh}
          />
        </div>
      ))}

      </div>

      <CreateColumnModal
        boardId={board.id}
        open={openCreateColumn}
        onClose={() => setOpenCreateColumn(false)}
        refresh={refresh}
      />

      <CreateIssueModal
        board={board}
        open={openCreateIssue}
        projectRole={projectRole}
        onClose={() => setOpenCreateIssue(false)}
        refresh={refresh}
      />
    </div>
  );
}