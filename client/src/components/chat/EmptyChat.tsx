import { MessagesSquare, LockKeyhole } from "lucide-react";

const EmptyChat = () => {
  return (
    <div className="flex h-full flex-1 flex-col items-center justify-center bg-slate-950 p-8 text-center">

      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border border-teal-500/20 bg-teal-500/10">
        <MessagesSquare
          size={48}
          className="text-teal-400"
        />
      </div>

      <h1 className="text-3xl font-bold text-white">
        Welcome to Syncora
      </h1>

      <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-400">
        Stay connected. Stay in sync.
        Select a conversation or search for someone
        to start chatting.
      </p>

      <div className="mt-10 flex items-center gap-2 text-xs text-slate-500">
        <LockKeyhole size={14} />
        Private conversations
      </div>

    </div>
  );
};

export default EmptyChat;