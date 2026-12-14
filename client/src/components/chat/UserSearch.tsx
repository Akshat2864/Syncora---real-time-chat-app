
import { useEffect, useState } from "react";
import { Search, X, Loader2 } from "lucide-react";

import { searchUsers } from "../../services/chat.service";
import { useChat } from "../../context/ChatContext";
import type { ChatUser } from "../../types/chat.types";
import Avatar from "./Avatar";
import { useSocket } from "../../context/SocketContext";

const UserSearch = () => {
  const { onlineUsers } = useSocket();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { startConversation } = useChat();

  useEffect(() => {
    let cancelled = false;

    if (!query.trim()) {
      setUsers([]);
      setLoading(false);
      setError("");
      return;
    }

    setLoading(true);
    setUsers([]);
    setError("");

    const timer = setTimeout(async () => {
      try {
        const data = await searchUsers(query.trim());

        if (!cancelled) {
          setUsers(data);
        }
      } catch (error) {
        if (!cancelled) {
          console.error(error);
          setError("Failed to search users");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSelect = async (userId: string) => {
    try {
      await startConversation(userId);

      setQuery("");
      setUsers([]);
    } catch {
      setError("Unable to start conversation");
    }
  };

  return (
    <div className="relative px-4 py-3">
      <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5">
        <Search size={18} className="text-slate-500" />

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people..."
          className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
        />

        {query && (
          <button onClick={() => setQuery("")}>
            <X size={16} className="text-slate-400" />
          </button>
        )}
      </div>

      {query.trim() && (
        <div className="absolute left-4 right-4 top-full z-30 max-h-72 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 shadow-xl">
          {loading ? (
            <div className="flex justify-center p-5">
              <Loader2
                size={22}
                className="animate-spin text-teal-400"
              />
            </div>
          ) : error ? (
            <p className="p-4 text-sm text-red-400">
              {error}
            </p>
          ) : users.length === 0 ? (
            <p className="p-4 text-center text-sm text-slate-400">
              No users found
            </p>
          ) : (
            users.map((user) => (
              <button
                key={user._id}
                onClick={() => handleSelect(user._id)}
                className="flex w-full items-center gap-3 p-3 text-left transition hover:bg-slate-800"
              >
                <Avatar
                  name={user.username}
                  image={user.avatar}
                  isOnline={onlineUsers.includes(user._id)}
                  size="sm"
                />

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-white">
                    {user.username}
                  </p>

                  <p className="truncate text-xs text-slate-400">
                    {user.bio || "Syncora user"}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default UserSearch;
