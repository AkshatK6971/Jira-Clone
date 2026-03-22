import { useState } from "react";
import { api } from "../../services/api";
import { toast } from "react-toastify";

export default function CreateColumnModal({boardId, open, onClose, refresh}: { boardId: string; open: boolean; onClose: () => void; refresh: () => void;}) {
  const [name, setName] = useState("");
  const [wipLimit, setWipLimit] = useState(10);

  if (!open) return null;

  const createColumn = async () => {
    try {
      await api.post(`/board/${boardId}/column`, {
        name,
        wipLimit
      });

      toast.success("Column created");
      setName("");
      setWipLimit(10);
      onClose();
      refresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">

      <div className="bg-neutral-900 p-6 rounded-lg w-87.5 space-y-4">

        <h2 className="text-lg font-semibold">
          Create Column
        </h2>

        <input
          className="w-full bg-neutral-800 p-2 rounded"
          placeholder="Column name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label className="text-sm text-neutral-400">
          WIP Limit
        </label>
        <input
          type="number"
          className="w-full bg-neutral-800 p-2 rounded"
          value={wipLimit}
          onChange={(e) => setWipLimit(Number(e.target.value))}
        />

        <div className="flex justify-end gap-2">

          <button
            onClick={() => {
              setName("");
              setWipLimit(10);
              onClose();
            }}
            className="bg-neutral-700 px-3 py-1 rounded"
          >
            Cancel
          </button>

          <button
            onClick={createColumn}
            className="bg-blue-600 px-3 py-1 rounded hover:bg-blue-500"
          >
            Create
          </button>

        </div>

      </div>

    </div>
  );
}