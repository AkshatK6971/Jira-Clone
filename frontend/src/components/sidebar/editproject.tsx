import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { type Project } from "../common/sidebar";
import { toast } from "react-toastify";

export default function EditProjectModal({ project, onClose, refresh }: { project: Project | null, onClose: () => void, refresh: () => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [archived, setArchived] = useState(false);

  useEffect(() => {
    const loadProjectDetails = () => {
      setName(project?.name || "");
      setDescription(project?.description || "");
      setArchived(project?.archived || false);
    };

    loadProjectDetails();
  }, [project]);

  if (!project) return null;
  const updateProject = async () => {
    await api.patch(`/project/${project.id}`, {name, description, archived});
    toast.success("Project updated");
    refresh();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">

      <div className="bg-neutral-900 p-6 rounded-lg w-96 space-y-4">

        <h2 className="text-lg font-semibold">
          Edit Project
        </h2>

        <input
          className="w-full bg-neutral-800 p-2 rounded"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <textarea
          className="w-full bg-neutral-800 p-2 rounded"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={archived}
            onChange={(e) => setArchived(e.target.checked)}
          />
          Archive project
        </label>

        <div className="flex justify-end gap-2">

          <button onClick={() => {
            setName("");
            setDescription("");
            setArchived(false);
            onClose();
          }}>
            Cancel
          </button>

          <button
            onClick={updateProject}
            className="bg-blue-600 px-4 py-2 rounded hover:bg-blue-500"
          >
            Save
          </button>

        </div>

      </div>

    </div>
  );
}