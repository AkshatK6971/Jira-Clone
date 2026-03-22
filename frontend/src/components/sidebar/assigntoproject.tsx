import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { toast } from "react-toastify";
import { type Project } from "../common/sidebar";

export type ProjectMember = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export default function AssignUsersModal({project, onClose}: {project: Project | null; onClose: () => void}) {
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("PROJECT_VIEWER");

  useEffect(() => {
    if (!project) return;

    const fetchMembers = async () => {
      const res = await api.get(`/project/${project.id}/member`);
      setMembers(res.data.members);
    };

    fetchMembers();
  }, [project]);

  if (!project) return null;

  const assignUser = async () => {
    if (!email) return;

    await api.post(`/project/${project.id}/member`, {
      email,
      role,
    });

    toast.success("User assigned to project");
    setEmail("");
    setRole("PROJECT_VIEWER");
    onClose();
  };

  const removeUser = async (email: string) => {
    await api.delete(`/project/${project.id}/member`, {
      data: { email },
    });
    toast.success("User removed from project");
    setEmail("");
    setRole("PROJECT_VIEWER");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
      <div className="bg-neutral-900 p-6 rounded-lg w-105 space-y-6">
        <h2 className="text-lg font-semibold">Project Members</h2>

        <div className="space-y-2 max-h-48 overflow-y-auto">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between bg-neutral-800 p-2 rounded"
            >
              <div>
                <p className="text-sm">{m.name}</p>
                <p className="text-xs text-neutral-400">{m.email}</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-neutral-400">{m.role}</span>

                <button
                  onClick={() => removeUser(m.email)}
                  className="text-xs text-red-400 hover:text-red-300"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <input
            className="w-full bg-neutral-800 p-2 rounded"
            placeholder="User Email"
            value={email}
            type="email"
            onChange={(e) => setEmail(e.target.value)}
          />

          <select
            className="w-full bg-neutral-800 p-2 rounded"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="PROJECT_VIEWER">Viewer</option>
            <option value="PROJECT_MEMBER">Member</option>
            <option value="PROJECT_ADMIN">Admin</option>
          </select>

          <button
            onClick={assignUser}
            className="w-full bg-blue-600 py-2 rounded hover:bg-blue-500"
          >
            Add User
          </button>
        </div>

        <div className="flex justify-end">
          <button onClick={() => {
            setEmail("");
            setRole("PROJECT_VIEWER");
            onClose();
          }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}