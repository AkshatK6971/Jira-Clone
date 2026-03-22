import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { useNavigate } from "react-router";
import { useAuth } from "../../context/useauth";
import { toast } from "react-toastify";
import CreateProjectModal from "../sidebar/createproject";
import EditProjectModal from "../sidebar/editproject";
import AssignUsersModal from "../sidebar/assigntoproject";

export type Project = {
  id: string;
  name: string;
  description: string;
  archived: boolean;
  role: "PROJECT_VIEWER" | "PROJECT_MEMBER" | "PROJECT_ADMIN";
};

export default function Sidebar() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [createProject, setCreateProject] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [assignProject, setAssignProject] = useState<Project | null>(null);
  console.log("Rendering sidebar with projects:", projects);
  const { user } = useAuth();
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      const res = await api.get("/project");
      setProjects(res.data.projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  useEffect(() => {
    (async () => {
      await fetchProjects();
    })();
  }, []);

  const deleteProject = async (id: string) => {
    if (!confirm("Delete project?")) return;
    await api.delete(`/project/${id}`);
    toast.success("Project deleted");
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const visibleProjects = projects.filter(
    (p) => showArchived || !p.archived
  );

  return (
    <aside className="w-80 bg-neutral-900 border-r border-neutral-800 p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm uppercase text-neutral-400">Projects</h2>
        <div className="flex items-center gap-2">

          <button
            onClick={() => setShowArchived((prev) => !prev)}
            className="text-xs px-2 py-1 rounded hover:bg-neutral-800"
          >
            {showArchived ? "Hide Archived" : "Show Archived"}
          </button>

          {user?.globalRole === "GLOBAL_ADMIN" && (
            <button
              onClick={() => setCreateProject(true)}
              className="text-lg px-2 rounded hover:bg-neutral-800"
            >
              +
            </button>
          )}

        </div>
      </div>

      {projects.length === 0 && (
        <p className="text-neutral-400 text-sm">No projects</p>
      )}

      {visibleProjects.map((project) => (
        <div
          key={project.id}
          className="flex items-center justify-between group"
        >
          <button
            className="flex-1 text-left px-3 py-2 rounded-lg hover:bg-neutral-800 hover:scale-[1.03] transition-transform"
            onClick={() => navigate(`/dashboard/project/${project.id}`)}
          >
            {project.name}
          </button>

          {(user?.globalRole === "GLOBAL_ADMIN" || project.role === "PROJECT_ADMIN") && (
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
              <button
                onClick={() => setEditProject(project)}
                className="text-xs px-2 py-1 hover:bg-neutral-800 rounded"
              >
                ✏️
              </button>

              <button
                onClick={() => setAssignProject(project)}
                className="text-xs px-2 py-1 hover:bg-neutral-800 rounded"
              >
                👥
              </button>

              {user?.globalRole === "GLOBAL_ADMIN" && (
                <button
                  onClick={() => deleteProject(project.id)}
                  className="text-xs px-2 py-1 hover:bg-red-900 rounded"
                >
                  🗑
                </button>
              )}
            </div>
          )}
        </div>
      ))}

      <CreateProjectModal
        open={createProject}
        onClose={() => {
          setCreateProject(false);
        }}
        refresh={fetchProjects}
      />

      <EditProjectModal
        project={editProject}
        onClose={() => {
          setEditProject(null);
        }}
        refresh={fetchProjects}
      />

      <AssignUsersModal
        project={assignProject}
        onClose={() => {
          setAssignProject(null);
        }}
      />
    </aside>
  );
}