import { MessagesSquare, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

import Avatar from "./Avatar";
import UserSearch from "./UserSearch";
import ConversationList from "./ConversationList";
import { useSocket } from "../../context/SocketContext";

const Sidebar = () => {
  const {isConnected }= useSocket();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <aside className="flex h-full w-full shrink-0 flex-col border-r border-slate-800 bg-slate-900 md:w-85">
      {/* BRAND */}
      <div className="flex items-center gap-3 px-5 py-5">
        <MessagesSquare
          size={30}
          className="text-teal-400"
        />

        <h1 className="text-2xl font-bold tracking-tight text-white">
          Sync<span className="text-teal-400">ora</span>
        </h1>
      </div>

      <div className="flex items-center gap-2 px-5 pb-2">
  <span
    className={`h-2 w-2 rounded-full ${
      isConnected
        ? "bg-green-500"
        : "animate-pulse bg-yellow-500"
    }`}
  />

  <span className="text-xs text-slate-400">
    {isConnected ? "Connected" : "Connecting..."}
  </span>
</div>

      {/* SEARCH */}
      <UserSearch />

      {/* CONVERSATIONS */}
      <div className="px-5 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-slate-500">
          Conversations
        </h2>
      </div>

      <ConversationList />

      {/* CURRENT USER */}
      <div className="flex items-center gap-3 border-t border-slate-800 p-4">
        <Avatar
          name={user?.username || "User"}
          image={user?.avatar}
        />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            {user?.username}
          </p>

          <p className="truncate text-xs text-slate-400">
            {user?.email}
          </p>
        </div>

        <button
          onClick={handleLogout}
          title="Logout"
          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={20} />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;