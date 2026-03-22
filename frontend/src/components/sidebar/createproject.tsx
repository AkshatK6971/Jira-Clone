import { useState } from "react";
import { api } from "../../services/api";
import { toast } from "react-toastify";

export default function CreateProjectModal({ open, onClose, refresh }: { open: boolean, onClose: () => void, refresh: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  if (!open) return null;

  const createProject = async () => {
    await api.post("/project", {
      name,
      description: description || undefined
    });

    toast.success("Project created");
    setName("");
    setDescription("");
    refresh();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">

      <div className="bg-neutral-900 p-6 rounded-lg w-96 space-y-4">

        <h2 className="text-lg font-semibold">
          Create Project
        </h2>

        <input
          className="w-full bg-neutral-800 p-2 rounded"
          placeholder="Project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <textarea
          className="w-full bg-neutral-800 p-2 rounded"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="flex justify-end gap-2">

          <button onClick={() => {
            setName("");
            setDescription("");
            onClose();
          }}>
            Cancel
          </button>

          <button
            onClick={createProject}
            className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-500"
          >
            Create
          </button>

        </div>

      </div>

    </div>
  );
}