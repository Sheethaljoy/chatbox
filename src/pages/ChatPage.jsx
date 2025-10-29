import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import useAuthStore from '../store/authStore';
import useChatStore from '../store/chatStore';
import socketService from '../services/socket';
import toast from 'react-hot-toast';

const ChatPage = () => {
  const navigate = useNavigate();
  const { user, token, logout } = useAuthStore();
  const { activeConversation, setActiveConversation, addMessage } = useChatStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    socketService.connect(token);

    socketService.onMessage((message) => {
      addMessage(message.conversationId, message);
      
      if (message.conversationId !== activeConversation) {
        toast.success(`New message from ${message.senderName || 'Unknown'}`, {
          duration: 3000,
        });
      }
    });

    return () => {
      socketService.disconnect();
    };
  }, [token, activeConversation]);

  const handleSelectConversation = (conversationId) => {
    setActiveConversation(conversationId);
    setIsMobileMenuOpen(false); 
  };

  const handleLogout = () => {
    socketService.disconnect();
    logout();
    navigate('/login');
  };

  return (
    <div className="h-screen flex flex-col">
      <header className="bg-blue-600 text-white px-4 py-3 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 hover:bg-blue-700 rounded"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-xl font-bold">Chat App</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm hidden sm:inline">
              {user?.name || user?.email || 'User'}
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-1 bg-blue-700 hover:bg-blue-800 rounded transition text-sm font-medium"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside
          className={`${
            isMobileMenuOpen ? 'block' : 'hidden'
          } lg:block w-full lg:w-80 border-r bg-white absolute lg:relative h-full z-10 lg:z-0`}
        >
          <ChatList onSelectConversation={handleSelectConversation} />
        </aside>

        <main className="flex-1 bg-white">
          <ChatWindow conversationId={activeConversation} />
        </main>
      </div>
    </div>
  );
};

export default ChatPage;