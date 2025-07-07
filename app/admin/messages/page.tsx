"use client"

import { useState } from "react"
import { 
  Search, 
  Filter, 
  Send, 
  Paperclip, 
  Smile, 
  MoreVertical, 
  Phone, 
  Video, 
  Info,
  ArrowLeft,
  ArrowRight,
  CheckCheck,
  Clock,
  Star,
  StarOff
} from "lucide-react"
import Image from "next/image"

export default function MessagesPage() {
  const [activeConversation, setActiveConversation] = useState<string>("1")
  const [messageText, setMessageText] = useState<string>("")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  
  // Conversations data
  const conversations = [
    {
      id: "1",
      name: "Jane Cooper",
      avatar: "/placeholder-user.jpg",
      lastMessage: "Hello, I have a question about my order #12345",
      time: "10 min ago",
      unread: 2,
      isOnline: true,
      isStarred: true,
      status: "active"
    },
    {
      id: "2",
      name: "Wade Warren",
      avatar: "/placeholder-user.jpg",
      lastMessage: "When will my order be delivered?",
      time: "1 hour ago",
      unread: 1,
      isOnline: false,
      isStarred: false,
      status: "active"
    },
    {
      id: "3",
      name: "Esther Howard",
      avatar: "/placeholder-user.jpg",
      lastMessage: "Thanks for the quick response!",
      time: "3 hours ago",
      unread: 0,
      isOnline: true,
      isStarred: false,
      status: "active"
    },
    {
      id: "4",
      name: "Cameron Williamson",
      avatar: "/placeholder-user.jpg",
      lastMessage: "I'd like to make a complaint about my last order",
      time: "Yesterday",
      unread: 0,
      isOnline: false,
      isStarred: true,
      status: "active"
    },
    {
      id: "5",
      name: "Brooklyn Simmons",
      avatar: "/placeholder-user.jpg",
      lastMessage: "Do you have any vegetarian options?",
      time: "2 days ago",
      unread: 0,
      isOnline: false,
      isStarred: false,
      status: "archived"
    },
    {
      id: "6",
      name: "Leslie Alexander",
      avatar: "/placeholder-user.jpg",
      lastMessage: "What are your opening hours?",
      time: "1 week ago",
      unread: 0,
      isOnline: false,
      isStarred: false,
      status: "archived"
    },
  ]
  
  // Messages data for the active conversation
  const messages = [
    {
      id: "1",
      conversationId: "1",
      sender: "customer",
      text: "Hello, I have a question about my order #12345",
      time: "10:30 AM",
      status: "read",
      date: "Today"
    },
    {
      id: "2",
      conversationId: "1",
      sender: "admin",
      text: "Hi Jane, I'd be happy to help. What specific question do you have about your order?",
      time: "10:32 AM",
      status: "read",
      date: "Today"
    },
    {
      id: "3",
      conversationId: "1",
      sender: "customer",
      text: "I was wondering when it will be delivered. The tracking information hasn't updated since yesterday.",
      time: "10:35 AM",
      status: "read",
      date: "Today"
    },
    {
      id: "4",
      conversationId: "1",
      sender: "admin",
      text: "Let me check that for you. One moment please...",
      time: "10:36 AM",
      status: "read",
      date: "Today"
    },
    {
      id: "5",
      conversationId: "1",
      sender: "admin",
      text: "I've checked your order status and it's currently out for delivery. You should receive it within the next 2-3 hours. The driver will call you before arrival.",
      time: "10:40 AM",
      status: "read",
      date: "Today"
    },
    {
      id: "6",
      conversationId: "1",
      sender: "customer",
      text: "That's great news! Thank you for checking.",
      time: "10:42 AM",
      status: "read",
      date: "Today"
    },
    {
      id: "7",
      conversationId: "1",
      sender: "customer",
      text: "One more question - will the driver have change for a KSh 1000 note?",
      time: "10:45 AM",
      status: "delivered",
      date: "Today"
    },
  ]
  
  // Filter conversations based on search and status
  const filteredConversations = conversations.filter(conversation => {
    // Filter by search query
    const matchesSearch = searchQuery === "" || 
      conversation.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conversation.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Filter by status
    const matchesStatus = filterStatus === "all" || conversation.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });
  
  // Get the active conversation
  const currentConversation = conversations.find(c => c.id === activeConversation);
  
  // Get messages for the active conversation
  const conversationMessages = messages.filter(m => m.conversationId === activeConversation);
  
  // Handle sending a new message
  const handleSendMessage = () => {
    if (messageText.trim() === "") return;
    
    // In a real app, you would send this to your backend
    console.log("Sending message:", messageText);
    
    // Clear the input
    setMessageText("");
  }
  
  // Toggle star status for a conversation
  const toggleStar = (id: string) => {
    // In a real app, you would update this in your backend
    console.log("Toggling star for conversation:", id);
  }
  
  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
          <p className="mt-1 text-sm text-gray-500">Manage customer conversations and inquiries.</p>
        </div>
      </div>
      
      <div className="flex-1 flex flex-col md:flex-row bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Conversation list */}
        <div className="w-full md:w-80 lg:w-96 border-r border-gray-200 flex-shrink-0">
          {/* Search and filter */}
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search messages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
              />
            </div>
            <div className="mt-2 flex space-x-2">
              <button 
                onClick={() => setFilterStatus("all")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200 ${
                  filterStatus === "all" 
                    ? "bg-red-100 text-red-600" 
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                All
              </button>
              <button 
                onClick={() => setFilterStatus("active")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200 ${
                  filterStatus === "active" 
                    ? "bg-red-100 text-red-600" 
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Active
              </button>
              <button 
                onClick={() => setFilterStatus("archived")}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors duration-200 ${
                  filterStatus === "archived" 
                    ? "bg-red-100 text-red-600" 
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                Archived
              </button>
            </div>
          </div>
          
          {/* Conversations */}
          <div className="overflow-y-auto h-[calc(100%-5rem)]">
            {filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                <div className="text-gray-400 mb-2">
                  <Search className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm font-medium">No conversations found</p>
                </div>
                <p className="text-xs text-gray-500">Try adjusting your search or filter</p>
              </div>
            ) : (
              filteredConversations.map((conversation) => (
                <div 
                  key={conversation.id}
                  onClick={() => setActiveConversation(conversation.id)}
                  className={`p-4 border-b border-gray-200 cursor-pointer transition-colors duration-200 ${
                    activeConversation === conversation.id 
                      ? "bg-red-50" 
                      : "hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="relative">
                        <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-100">
                          <Image
                            src={conversation.avatar}
                            alt={conversation.name}
                            width={40}
                            height={40}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        {conversation.isOnline && (
                          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-white"></span>
                        )}
                      </div>
                      <div className="ml-3 flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 truncate">{conversation.name}</p>
                          <p className="text-xs text-gray-500">{conversation.time}</p>
                        </div>
                        <p className={`text-xs mt-1 truncate ${conversation.unread > 0 ? "font-medium text-gray-900" : "text-gray-500"}`}>
                          {conversation.lastMessage}
                        </p>
                      </div>
                    </div>
                    <div className="ml-2 flex flex-col items-end">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStar(conversation.id);
                        }}
                        className="text-gray-400 hover:text-yellow-500 transition-colors duration-200"
                      >
                        {conversation.isStarred ? (
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        ) : (
                          <StarOff className="h-4 w-4" />
                        )}
                      </button>
                      {conversation.unread > 0 && (
                        <span className="mt-1 inline-flex items-center justify-center h-5 w-5 rounded-full bg-red-100 text-red-600 text-xs font-medium">
                          {conversation.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        {/* Chat area */}
        {currentConversation ? (
          <div className="flex-1 flex flex-col">
            {/* Chat header */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center">
                <div className="md:hidden mr-2">
                  <button 
                    onClick={() => setActiveConversation("")}
                    className="p-1 rounded-md text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                </div>
                <div className="relative">
                  <div className="h-10 w-10 rounded-full overflow-hidden bg-gray-100">
                    <Image
                      src={currentConversation.avatar}
                      alt={currentConversation.name}
                      width={40}
                      height={40}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {currentConversation.isOnline && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-white"></span>
                  )}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-900">{currentConversation.name}</p>
                  <p className="text-xs text-gray-500">
                    {currentConversation.isOnline ? "Online" : "Offline"}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-200">
                  <Phone className="h-5 w-5" />
                </button>
                <button className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-200">
                  <Video className="h-5 w-5" />
                </button>
                <button className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-200">
                  <Info className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto">
              {conversationMessages.map((message, index) => {
                // Check if this is the first message of a new date group
                const showDateDivider = index === 0 || 
                  conversationMessages[index - 1].date !== message.date;
                
                return (
                  <div key={message.id}>
                    {showDateDivider && (
                      <div className="flex justify-center my-4">
                        <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-500 rounded-full">
                          {message.date}
                        </span>
                      </div>
                    )}
                    <div className={`flex mb-4 ${message.sender === "admin" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] ${message.sender === "admin" ? "order-2" : "order-1"}`}>
                        {message.sender === "customer" && (
                          <div className="flex items-center mb-1">
                            <div className="h-6 w-6 rounded-full overflow-hidden bg-gray-100 mr-2">
                              <Image
                                src={currentConversation.avatar}
                                alt={currentConversation.name}
                                width={24}
                                height={24}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <span className="text-xs font-medium text-gray-900">{currentConversation.name}</span>
                          </div>
                        )}
                        <div 
                          className={`p-3 rounded-lg ${
                            message.sender === "admin" 
                              ? "bg-red-600 text-white rounded-br-none" 
                              : "bg-gray-100 text-gray-800 rounded-bl-none"
                          }`}
                        >
                          <p className="text-sm">{message.text}</p>
                        </div>
                        <div className={`flex items-center mt-1 ${message.sender === "admin" ? "justify-end" : "justify-start"}`}>
                          <span className="text-xs text-gray-500">{message.time}</span>
                          {message.sender === "admin" && (
                            <span className="ml-1 text-gray-400">
                              {message.status === "read" ? (
                                <CheckCheck className="h-3 w-3 text-blue-500" />
                              ) : (
                                <Clock className="h-3 w-3" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Message input */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center">
                <button className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-200">
                  <Paperclip className="h-5 w-5" />
                </button>
                <div className="flex-1 mx-2">
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="block w-full px-4 py-2 border border-gray-300 rounded-full text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200"
                  />
                </div>
                <button className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors duration-200">
                  <Smile className="h-5 w-5" />
                </button>
                <button 
                  onClick={handleSendMessage}
                  disabled={messageText.trim() === ""}
                  className={`ml-2 p-2 rounded-full ${
                    messageText.trim() === ""
                      ? "bg-gray-100 text-gray-400"
                      : "bg-red-600 text-white hover:bg-red-700"
                  } transition-colors duration-200`}
                >
                  <Send className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center p-6">
              <div className="mx-auto h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <Send className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">No conversation selected</h3>
              <p className="text-sm text-gray-500">Select a conversation from the list to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
} 