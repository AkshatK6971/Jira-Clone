import NotificationItem, { type Notification } from "./notificationitem";
import { api } from "../../services/api";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

export default function NotificationsPanel() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [page, setPage] = useState(1);
  const limit = 5;

  const handleRead = async (id: string) => {
    try {
      await api.patch(`/notification/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, isRead: true } : n
        )
      );
      toast.success('Notification marked as read');
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const res = await api.get("/notification");
        setNotifications(res.data.notifications);
      } catch (err) {
        console.log(err);
      }
    };

    loadNotifications();
  }, []);

  const totalPages = Math.ceil(notifications.length / limit);
  const start = (page - 1) * limit;
  const currentNotifications = notifications.slice(start, start + limit);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Notifications</h2>

      {notifications.length === 0 && (
        <p className="text-neutral-400 text-sm">
          No notifications
        </p>
      )}

      {currentNotifications.map((n) => (
        <NotificationItem
          key={n.id}
          notification={n}
          onRead={handleRead}
        />
      ))}

      {totalPages > 1 && (
        <div className="flex justify-between items-center pt-2">

          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 text-sm bg-neutral-800 rounded disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm text-neutral-400">
            Page {page} / {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 text-sm bg-neutral-800 rounded disabled:opacity-40"
          >
            Next
          </button>

        </div>
      )}
    </section>
  );
}