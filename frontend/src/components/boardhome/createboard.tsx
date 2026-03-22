import { useState } from "react";
import { api } from "../../services/api";
import { toast } from "react-toastify";
import { useParams } from "react-router";

export default function CreateBoardModal({open, onClose, refresh}: {open: boolean; onClose: () => void; refresh: () => void}) {
  const { projectId } = useParams();
  const [name, setName] = useState("");
  if (!open) return null;

  const createBoard = async () => {
    await api.post(`/project/${projectId}/board`, {
      name
    });

    toast.success("Board created");
    setName("");
    refresh();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">

      <div className="bg-neutral-900 p-6 rounded-lg w-96 space-y-4">

        <h2 className="text-lg font-semibold">
          Create Board
        </h2>

        <input
          className="w-full bg-neutral-800 p-2 rounded"
          placeholder="Board name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <div className="flex justify-end gap-2">

          <button
            onClick={() => {
              setName("");
              onClose();
            }}
          >
            Cancel
          </button>

          <button
            onClick={createBoard}
            className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-500  "
          >
            Create
          </button>

        </div>

      </div>

    </div>
  );
}