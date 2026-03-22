import { useState } from "react";
import { api } from "../../services/api";
import { type Column } from "../../pages/board";
import { toast } from "react-toastify";

export default function EditColumnModal({column, open, onClose, refresh }: {column: Column; open: boolean; onClose: () => void; refresh: () => void;}) {
  const [name, setName] = useState(column.name);
  const [wipLimit, setWipLimit] = useState(column.wipLimit);

  if (!open) return null;
  const updateColumn = async () => {
    await api.patch(`/column/${column.id}`, {
      name,
      wipLimit,
    });

    toast.success("Column updated");
    setName("");
    setWipLimit(0);
    onClose();
    refresh();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center" draggable={false} onMouseDown={(e) => e.stopPropagation()} onDragStart={(e) => {e.stopPropagation();e.preventDefault();}}>
      <div className="bg-neutral-900 p-6 rounded-lg w-87.5 space-y-4">

        <h2 className="text-lg font-semibold">Edit Column</h2>

        <input
          className="w-full bg-neutral-800 p-2 rounded"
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
              onClose();
              setName("");
              setWipLimit(0);
            }}
            className="bg-neutral-700 px-3 py-1 rounded"
          >
            Cancel
          </button>

          <button
            onClick={updateColumn}
            className="bg-blue-600 px-3 py-1 rounded hover:bg-blue-500"
          >
            Update
          </button>

        </div>

      </div>

    </div>
  );
}