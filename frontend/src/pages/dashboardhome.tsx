import NotificationsPanel from "../components/dashboardhome/notificationpanel";
import { useAuth } from "../context/useauth";

export default function DashboardHome() {
  const { user } = useAuth();

  return (
    <div className="space-y-10">

      <section>
        <h1 className="text-3xl font-bold mb-2">
          Welcome back {user?.name}
        </h1>

        <p className="text-neutral-400">
          Here are your latest updates.
        </p>
      </section>

      <NotificationsPanel />

    </div>
  );
}