"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import useUserEndpoints from "@/hooks/useUserEndpoints";
import { useWebSocket } from "@/components/providers/WebSocketContext";
import { NotificationResponse } from "@/types/user";
import { useEffect, useState } from "react";
import {
  Bell,
  Heart,
  MessageSquare,
  UserPlus,
  CheckCircle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default function NotificationsPage() {
  const { fetchNotifications, markNotificationRead, markAllNotificationsRead } =
    useUserEndpoints();
  const { lastMessage } = useWebSocket();
  const queryClient = useQueryClient();
  const [localNotifications, setLocalNotifications] = useState<
    NotificationResponse[]
  >([]);

  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
  });

  useEffect(() => {
    if (data) {
      setLocalNotifications(data);
    }
  }, [data]);

  useEffect(() => {
    if (lastMessage?.type === "notification") {
      setLocalNotifications((prev) => [lastMessage.data, ...prev]);
    }
  }, [lastMessage]);

  const handleMarkRead = async (id: number) => {
    await markNotificationRead(id);
    setLocalNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
    );
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    setLocalNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "like":
        return <Heart className="w-5 h-5 text-red-500 fill-red-500" />;
      case "comment":
        return <MessageSquare className="w-5 h-5 text-blue-500" />;
      case "follow":
        return <UserPlus className="w-5 h-5 text-purple-500" />;
      case "new_post":
        return <Bell className="w-5 h-5 text-yellow-500" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <div className="p-4 border-b border-border flex justify-between items-center bg-background/80 backdrop-blur sticky top-0 z-10">
        <h1 className="text-xl font-bold">Notifications</h1>
        {localNotifications.some((n) => !n.is_read) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleMarkAllRead}
            className="text-primary hover:text-primary/80"
          >
            Mark all as read
          </Button>
        )}
      </div>

      <div className="divide-y divide-border">
        {localNotifications.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">
            No notifications yet
          </div>
        ) : (
          localNotifications.map((notif) => (
            <div
              key={notif.id}
              className={cn(
                "p-4 flex gap-4 transition-colors hover:bg-secondary/20 cursor-pointer",
                !notif.is_read && "bg-primary/5",
              )}
              onClick={() => !notif.is_read && handleMarkRead(notif.id)}
            >
              <div className="mt-1">{getIcon(notif.type)}</div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <p
                    className={cn("text-sm", !notif.is_read && "font-semibold")}
                  >
                    {notif.message}
                  </p>
                  <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                    {formatDistanceToNow(new Date(notif.created_at), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
                {notif.post_id && (
                  <Link
                    href={`/app/post/${notif.post_id}`}
                    className="text-xs text-primary mt-1 inline-block hover:underline"
                  >
                    View Post
                  </Link>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
