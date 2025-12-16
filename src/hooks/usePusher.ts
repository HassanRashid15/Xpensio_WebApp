"use client";

import { useEffect, useState } from "react";
import PusherClient from "pusher-js";
import { useAuth } from "@/contexts/AuthContext";

let pusherClient: PusherClient | null = null;

export function usePusher() {
  const { user } = useAuth();
  const [pusher, setPusher] = useState<PusherClient | null>(null);

  useEffect(() => {
    // Only initialize if we have Pusher keys and user is authenticated
    if (
      !process.env.NEXT_PUBLIC_PUSHER_KEY ||
      !process.env.NEXT_PUBLIC_PUSHER_CLUSTER ||
      !user
    ) {
      // If Pusher is not configured, return null (will fall back to polling)
      setPusher(null);
      return;
    }

    // Initialize Pusher client (singleton)
    if (!pusherClient) {
      try {
        pusherClient = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY, {
          cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
          enabledTransports: ['ws', 'wss'],
        });
      } catch (error) {
        console.error("Failed to initialize Pusher:", error);
        setPusher(null);
        return;
      }
    }

    setPusher(pusherClient);

    // Cleanup on unmount
    return () => {
      // Don't disconnect - keep connection alive for other components
      // pusherClient?.disconnect();
    };
  }, [user]);

  return pusher;
}

