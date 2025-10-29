import { useEffect, useState } from 'react';
import { chatAPI, userAPI } from '../services/api';
import useChatStore from '../store/chatStore';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const ChatList = ({ onSelectConversation }) => {
  const { conversations, setConversations, activeConversation } = useChatStore();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const response = await chatAPI.getConversations();
      setConversations(response.data);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch {
      return '';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await userAPI.getUsers();
      setUsers(response.data);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleCreateConversation = async (userId) => {
    try {
      const response = await chatAPI.createConversation(userId);
      await fetchConversations(); 
      onSelectConversation(response.data.id);
      setShowNewChat(false);
      toast.success('Chat created successfully!');
    } catch (error) {
      toast.error('Failed to create chat');
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <button
          onClick={() => {
            setShowNewChat(true);
            fetchUsers();
          }}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
        >
          Start New Chat
        </button>
      </div>

      <div className="p-4 border-b">
        <input
          type="text"
          placeholder={showNewChat ? "Search users..." : "Search conversations..."}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {showNewChat ? (
          loadingUsers ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center p-4 border-b">
                <h3 className="font-semibold">Select User</h3>
                <button
                  onClick={() => setShowNewChat(false)}
                  className="text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
              </div>
              {users
                .filter(user => 
                  user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                  user.email?.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map(user => (
                  <div
                    key={user.id}
                    onClick={() => handleCreateConversation(user.id)}
                    className="flex items-center p-4 border-b cursor-pointer hover:bg-gray-50 transition"
                  >
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-lg mr-3">
                      {user.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold">{user.name || 'Unnamed User'}</h3>
                      <p className="text-sm text-gray-600">{user.email}</p>
                    </div>
                  </div>
                ))
              }
            </div>
          )
        ) : filteredConversations.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500">
            <p>No conversations yet</p>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <div
              key={conversation.id}
              onClick={() => onSelectConversation(conversation.id)}
              className={`flex items-center p-4 border-b cursor-pointer hover:bg-gray-50 transition ${
                activeConversation === conversation.id ? 'bg-blue-50' : ''
              }`}
            >
              
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold text-lg mr-3 flex-shrink-0">
                {conversation.name?.charAt(0).toUpperCase() || 'U'}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-semibold text-gray-800 truncate">
                    {conversation.name || 'Unknown User'}
                  </h3>
                  <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                    {formatTimestamp(conversation.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 truncate">
                  {conversation.lastMessage || 'No messages yet'}
                </p>
              </div>

              {conversation.unreadCount > 0 && (
                <div className="ml-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                  {conversation.unreadCount}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ChatList;