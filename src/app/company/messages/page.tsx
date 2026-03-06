"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MessageSquare, Search, Send } from "lucide-react";
import { GlassCard, Input, Button, Avatar } from "@/components/ui";
import DashboardLayout from "@/components/layout/dashboard-layout";

export default function CompanyMessages() {
  const [selectedChat, setSelectedChat] = useState<number | null>(1);
  const [messageInput, setMessageInput] = useState("");

  // Mock data
  const conversations = [
    {
      id: 1,
      name: "John Doe",
      lastMessage: "I've completed the first milestone",
      time: "2 min ago",
      unread: 2,
    },
    {
      id: 2,
      name: "Jane Smith",
      lastMessage: "When can we schedule a call?",
      time: "1 hour ago",
      unread: 0,
    },
    {
      id: 3,
      name: "Alex Johnson",
      lastMessage: "Thank you for the opportunity!",
      time: "Yesterday",
      unread: 0,
    },
  ];

  const messages = [
    { id: 1, sender: "student", text: "Hi! I wanted to update you on the project progress.", time: "10:30 AM" },
    { id: 2, sender: "company", text: "Great! How's it going?", time: "10:32 AM" },
    { id: 3, sender: "student", text: "I've completed the first milestone and submitted it for review.", time: "10:35 AM" },
  ];

  return (
    <DashboardLayout role="company">
      <div className="h-[calc(100vh-120px)]">
        <GlassCard className="h-full p-0 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 h-full">
            {/* Conversations List */}
            <div className="border-r border-glass-border">
              <div className="p-4 border-b border-glass-border">
                <Input
                  placeholder="Search messages..."
                  leftIcon={<Search className="w-4 h-4" />}
                />
              </div>
              <div className="overflow-y-auto h-[calc(100%-73px)]">
                {conversations.map((conv) => (
                  <motion.div
                    key={conv.id}
                    whileHover={{ backgroundColor: "rgba(255,255,255,0.05)" }}
                    onClick={() => setSelectedChat(conv.id)}
                    className={`p-4 cursor-pointer border-b border-glass-border/50 ${
                      selectedChat === conv.id ? "bg-accent/10" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Avatar fallback={conv.name} />
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <h4 className="font-medium text-secondary truncate">{conv.name}</h4>
                          <span className="text-xs text-secondary/40">{conv.time}</span>
                        </div>
                        <p className="text-sm text-secondary/60 truncate">{conv.lastMessage}</p>
                      </div>
                      {conv.unread > 0 && (
                        <span className="w-5 h-5 rounded-full bg-accent text-xs flex items-center justify-center text-white">
                          {conv.unread}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Chat Area */}
            <div className="col-span-2 flex flex-col">
              {selectedChat ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-glass-border flex items-center gap-3">
                    <Avatar fallback={conversations.find((c) => c.id === selectedChat)?.name || ""} />
                    <div>
                      <h3 className="font-medium text-secondary">
                        {conversations.find((c) => c.id === selectedChat)?.name}
                      </h3>
                      <p className="text-xs text-green-400">Online</p>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.sender === "company" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[70%] p-3 rounded-xl ${
                            msg.sender === "company"
                              ? "bg-accent text-white"
                              : "bg-primary/20 text-secondary"
                          }`}
                        >
                          <p>{msg.text}</p>
                          <span className="text-xs opacity-70 mt-1 block">{msg.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t border-glass-border">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Type a message..."
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        className="flex-1"
                      />
                      <Button className="px-4">
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-secondary/40">
                  <div className="text-center">
                    <MessageSquare className="w-12 h-12 mx-auto mb-2" />
                    <p>Select a conversation to start messaging</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </GlassCard>
      </div>
    </DashboardLayout>
  );
}
