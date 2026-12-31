"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, BellOff, BellRing, Download, Send, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  url: string;
  weekKey: string;
  type: string;
  movieCount: number;
  adminOnly: boolean;
  createdAt: string;
}

interface WeekMovieItem {
  id: string;
  title: string;
  releaseDate: string;
  language: string | null;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const LAST_SEEN_STORAGE_KEY = "cinetrack_last_seen_notif";

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function NotificationsBell({ loggedIn }: { loggedIn: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [thisWeekMovies, setThisWeekMovies] = useState<WeekMovieItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pushSupported, setPushSupported] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);
  const [sendingWeekly, setSendingWeekly] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIosSafariTip, setIsIosSafariTip] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        notifications?: NotificationItem[];
        thisWeekMovies?: WeekMovieItem[];
      };
      const items = data.notifications ?? [];
      setNotifications(items);
      setThisWeekMovies(data.thisWeekMovies ?? []);

      const lastSeen = localStorage.getItem(LAST_SEEN_STORAGE_KEY);
      if (!lastSeen) {
        setUnreadCount(items.length > 0 ? Math.min(items.length, 9) : 0);
      } else {
        const unread = items.filter((n) => n.createdAt > lastSeen).length;
        setUnreadCount(unread);
      }
    } catch {
      // Ignore transient network errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/notifications", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            notifications?: NotificationItem[];
            thisWeekMovies?: WeekMovieItem[];
          } | null
        ) => {
          if (!active || !data) return;
          const items = data.notifications ?? [];
          setNotifications(items);
          setThisWeekMovies(data.thisWeekMovies ?? []);

          const lastSeen = localStorage.getItem(LAST_SEEN_STORAGE_KEY);
          if (!lastSeen) {
            setUnreadCount(items.length > 0 ? Math.min(items.length, 9) : 0);
          } else {
            const unread = items.filter((n) => n.createdAt > lastSeen).length;
            setUnreadCount(unread);
          }
        }
      )
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Check service worker & existing push subscription
  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window
    ) {
      navigator.serviceWorker
        .getRegistration("/sw.js")
        .then((reg) => reg?.pushManager.getSubscription())
        .then((sub) => {
          setPushSupported(true);
          setPushEnabled(Boolean(sub));
        })
        .catch(() => {
          setPushSupported(true);
        });
    }
  }, []);

  // Listen for Android/Chrome PWA install prompt & detect iOS Safari
  useEffect(() => {
    function onBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    }
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);

    const ua = navigator.userAgent;
    const isIos = /iPad|iPhone|iPod/.test(ua);
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator &&
        Boolean((navigator as { standalone?: boolean }).standalone));
    if (isIos && !isStandalone) {
      setTimeout(() => setIsIosSafariTip(true), 0);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    };
  }, []);

  async function handleInstallApp() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
      setStatusMessage("Box Office installed to your home screen!");
    }
  }

  // Close popover on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  function handleToggleOpen() {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen && notifications.length > 0) {
      localStorage.setItem(LAST_SEEN_STORAGE_KEY, notifications[0].createdAt);
      setUnreadCount(0);
    }
  }

  async function handleEnablePush() {
    if (!pushSupported) return;
    setPushBusy(true);
    setStatusMessage(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatusMessage("Browser notification permission was denied.");
        return;
      }

      const keyRes = await fetch("/api/push/subscribe", { cache: "no-store" });
      const { vapidPublicKey } = (await keyRes.json()) as {
        vapidPublicKey?: string | null;
      };
      if (!vapidPublicKey) {
        setStatusMessage("Push keys are not configured on the server.");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });

      const subJson = subscription.toJSON();
      const saveRes = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: subscription.endpoint,
          keys: subJson.keys,
        }),
      });

      if (saveRes.ok) {
        setPushEnabled(true);
        setStatusMessage("Push alerts enabled on this device!");
      } else {
        setStatusMessage("Failed to save push subscription.");
      }
    } catch {
      setStatusMessage("Could not enable push notifications on this browser.");
    } finally {
      setPushBusy(false);
    }
  }

  async function handleDisablePush() {
    setPushBusy(true);
    setStatusMessage(null);
    try {
      const reg = await navigator.serviceWorker.getRegistration("/sw.js");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/push/subscribe", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setPushEnabled(false);
      setStatusMessage("Push alerts turned off for this device.");
    } catch {
      setStatusMessage("Could not disable push notifications.");
    } finally {
      setPushBusy(false);
    }
  }

  async function handleSendWeeklyPush() {
    setSendingWeekly(true);
    setStatusMessage(null);
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        pushResult?: { sent: number };
      };
      if (res.ok) {
        setStatusMessage(
          `Weekly alert sent (${data.pushResult?.sent ?? 0} push device(s)).`
        );
        await loadNotifications();
      }
    } catch {
      setStatusMessage("Failed to send weekly notification.");
    } finally {
      setSendingWeekly(false);
    }
  }

  return (
    <div ref={containerRef} className="relative shrink-0">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleToggleOpen}
        aria-label="Weekly Notifications"
        className="relative h-9 w-9 rounded-full text-neutral-300 hover:bg-white/10 hover:text-white"
      >
        {pushEnabled ? (
          <BellRing className="h-4 w-4 text-cyan-400" />
        ) : (
          <Bell className="h-4 w-4" />
        )}
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
            {unreadCount}
          </span>
        )}
      </Button>

      {open && (
        <div className="fixed left-3 right-3 top-16 z-50 rounded-2xl border border-white/15 bg-[#121521]/95 text-white shadow-2xl backdrop-blur-2xl sm:absolute sm:left-auto sm:right-0 sm:top-11 sm:w-96">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Weekly Updates
              </h3>
              <p className="text-[11px] text-neutral-400">
                New releases &amp; family alerts
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {notifications.length > 0 && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    const newest = notifications[0]?.createdAt ?? new Date().toISOString();
                    localStorage.setItem(LAST_SEEN_STORAGE_KEY, newest);
                    setUnreadCount(0);
                  }}
                  className="h-7 rounded-full px-2.5 text-[11px] text-neutral-300 hover:bg-white/10 hover:text-white"
                >
                  Mark read
                </Button>
              )}
              {installPrompt && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleInstallApp}
                  className="h-7 rounded-full border-cyan-400/40 bg-indigo-500/20 px-2.5 text-xs text-cyan-200 hover:bg-indigo-500/30"
                >
                  <Download className="mr-1 h-3 w-3" />
                  Install
                </Button>
              )}
              {pushSupported && (
                <Button
                  type="button"
                  size="sm"
                  variant={pushEnabled ? "secondary" : "default"}
                  disabled={pushBusy}
                  onClick={pushEnabled ? handleDisablePush : handleEnablePush}
                  className="h-7 rounded-full px-3 text-xs"
                >
                  {pushEnabled ? (
                    <>
                      <BellOff className="mr-1 h-3 w-3" />
                      Push On
                    </>
                  ) : (
                    <>
                      <BellRing className="mr-1 h-3 w-3" />
                      Enable Push
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>

          {isIosSafariTip && !installPrompt && (
            <div className="border-b border-white/10 bg-indigo-500/15 px-4 py-2 text-[11px] text-indigo-200">
              iPhone App: tap <strong>Share → Add to Home Screen</strong> to install &amp; enable Push.
            </div>
          )}

          {statusMessage && (
            <div className="border-b border-white/10 bg-indigo-500/20 px-4 py-2 text-xs text-indigo-200">
              {statusMessage}
            </div>
          )}

          {/* This Week's Lineup Summary */}
          {thisWeekMovies.length > 0 && (
            <div className="border-b border-white/10 bg-white/4 px-4 py-2.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                  This Week ({thisWeekMovies.length})
                </span>
                <Link
                  href="/movies?status=upcoming"
                  onClick={() => setOpen(false)}
                  className="text-[11px] font-medium text-cyan-400 hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="flex flex-wrap gap-1">
                {thisWeekMovies.slice(0, 4).map((m) => (
                  <Link
                    key={m.id}
                    href={`/movies/${m.id}`}
                    onClick={() => setOpen(false)}
                    className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-neutral-200 hover:border-cyan-400/50 hover:text-white"
                  >
                    {m.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Notifications Feed */}
          <div className="max-h-72 divide-y divide-white/10 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-neutral-400">
                No weekly alerts yet.
              </div>
            ) : (
              notifications.map((n) => (
                <Link
                  key={n.id}
                  href={n.url || "/"}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 transition-colors hover:bg-white/5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-white">
                      {n.title}
                    </p>
                    {n.adminOnly && (
                      <Badge
                        variant="secondary"
                        className="shrink-0 bg-white/10 text-[10px] text-neutral-200"
                      >
                        Admin
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-neutral-300">{n.body}</p>
                  <p className="mt-1 text-[10px] text-neutral-500">
                    {new Date(n.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </Link>
              ))
            )}
          </div>

          {loggedIn && (
            <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-white/4 px-4 py-2.5">
              <Link
                href="/movies?import=1"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:underline"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Import This Week
              </Link>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={sendingWeekly}
                onClick={handleSendWeeklyPush}
                className="h-7 rounded-full px-3 text-xs"
              >
                <Send className="mr-1 h-3 w-3" />
                {sendingWeekly ? "Sending..." : "Send Weekly Push"}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
