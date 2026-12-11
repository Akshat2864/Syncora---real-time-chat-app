
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <div className="min-h-screen bg-slate-950 p-8 text-white">

      <div className="mx-auto max-w-4xl">

        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-teal-400">
            Syncora
          </h1>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-500/10 px-5 py-2 text-red-400 hover:bg-red-500/20"
          >
            Logout
          </button>
        </div>

        <div className="mt-16 rounded-2xl border border-slate-800 bg-slate-900 p-8">

          <p className="text-sm text-teal-400">
            AUTHENTICATION SUCCESSFUL
          </p>

          <h2 className="mt-4 text-3xl font-bold">
            Welcome, {user?.username}! 👋
          </h2>

          <p className="mt-3 text-slate-400">
            Your Syncora account is ready.
            Let's start connecting people.
          </p>

          <div className="mt-8 border-t border-slate-800 pt-6">
            <p>Email: {user?.email}</p>
            <p className="mt-2 text-slate-400">
              Bio: {user?.bio}
            </p>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
