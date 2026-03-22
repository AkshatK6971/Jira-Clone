import { useEffect, useState } from "react";
import { api } from "../services/api";
import { toast } from "react-toastify";

export default function Profile() {
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: "",
    email: "",
  });

  const [avatar, setAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await api.get("/user/me");
        const user = res.data.user;

        setForm({
          name: user.name,
          email: user.email,
        });

        if (user.avatarUrl) {
          setAvatarPreview(
            `http://localhost:3000${user.avatarUrl}`
          );
        }

      } catch(err){
        console.log(err);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatar(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const data = new FormData();

      data.append("name", form.name);
      data.append("email", form.email);

      if (avatar) {
        data.append("avatar", avatar);
      }

      await api.patch("/user/me", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Profile updated");

    } catch (err) {
      console.log(err);
    }
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-neutral-950 text-white">
        Loading profile...
      </div>
    );
  }

  const initials = form.name?.split(" ").map((n) => n[0]).join("").toUpperCase() || "U";

  return (
    <div className="bg-neutral-950 text-white p-8">
      <div className="max-w-3xl mx-auto">

        <h1 className="text-3xl font-semibold mb-8">Profile</h1>

        <form
          onSubmit={submit}
          className="bg-neutral-900 border border-neutral-800 rounded-xl p-8 space-y-6"
        >

          <div className="flex items-center gap-6">

            <div className="w-20 h-20 rounded-full overflow-hidden bg-neutral-700 flex items-center justify-center">

              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xl font-bold">{initials}</span>
              )}

            </div>

          <label className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition">
            Upload Avatar
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>

          </div>

          <div>
            <label className="text-sm text-neutral-400">Name</label>

            <input
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              className="w-full mt-1 bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2"
            />
          </div>

          <div>
            <label className="text-sm text-neutral-400">Email</label>

            <input
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
              className="w-full mt-1 bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2"
            />
          </div>

          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg"
          >
            Save Changes
          </button>

        </form>

      </div>

    </div>
  );
}