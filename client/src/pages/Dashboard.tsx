import { ChatProvider, useChat } from "../context/ChatContext";

import Sidebar from "../components/chat/Sidebar";
import ChatWindow from "../components/chat/ChatWindow";

const DashboardLayout = () => {
  const { activeConversation } = useChat();

  return (
    <div className="flex h-dvh overflow-hidden bg-slate-950">
      {/* SIDEBAR */}
      <div
        className={`h-full w-full shrink-0 md:block md:w-85 ${
          activeConversation ? "hidden" : "block"
        }`}
      >
        <Sidebar />
      </div>

      {/* CHAT WINDOW */}
      <main
        className={`h-full min-w-0 flex-1 md:flex ${
          activeConversation ? "flex" : "hidden"
        }`}
      >
        <ChatWindow />
      </main>
    </div>
  );
};

const Dashboard = () => {
  return (
    <ChatProvider>
      <DashboardLayout />
    </ChatProvider>
  );
};

export default Dashboard;
