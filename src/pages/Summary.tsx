import { useEffect, useMemo, useRef, useState } from "react";
import { Share2, Inbox, Trash2, Image as ImageIcon } from "lucide-react";
import { toPng } from "html-to-image";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { BottomNav } from "@/components/BottomNav";
import { Trip, getAllTrips, isLast7Days, deleteTrip } from "@/lib/db";
import { toast } from "sonner";

function formatDate(ts: number) {
  const d = new Date(ts);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}.${mm}.${yy}`;
}

function dayKey(ts: number) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export default function Summary() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const shareCardRef = useRef<HTMLDivElement>(null);
  const [sharingImage, setSharingImage] = useState(false);

  useEffect(() => {
    getAllTrips().then((all) => setTrips(all.filter((t) => isLast7Days(t.timestamp))));
  }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteTrip(id);
      setTrips((prev) => prev.filter((t) => t.id !== id));
      toast.success("நீக்கப்பட்டது");
    } catch {
      toast.error("நீக்க முடியவில்லை");
    }
  };

  // Group by day, oldest day first (like the notebook)
  const grouped = useMemo(() => {
    const map = new Map<string, { date: number; items: Trip[] }>();
    const sorted = [...trips].sort((a, b) => a.timestamp - b.timestamp);
    for (const t of sorted) {
      const k = dayKey(t.timestamp);
      if (!map.has(k)) map.set(k, { date: t.timestamp, items: [] });
      map.get(k)!.items.push(t);
    }
    return Array.from(map.values());
  }, [trips]);

  const total = useMemo(() => trips.reduce((s, t) => s + t.amount, 0), [trips]);

  const dateRange = useMemo(() => {
    if (grouped.length === 0) return "";
    const start = formatDate(grouped[0].date);
    const end = formatDate(grouped[grouped.length - 1].date);
    return start === end ? start : `${start} - ${end}`;
  }, [grouped]);

  const handleShare = async () => {
    const lines: string[] = [];
    lines.push(`வார சுருக்கம் (${dateRange})`);
    lines.push("");
    for (const g of grouped) {
      lines.push(formatDate(g.date));
      for (const t of g.items) {
        lines.push(`  ${t.from} → ${t.to}   ₹${t.amount}`);
      }
      lines.push("");
    }
    lines.push(`மொத்தம்: ₹${total}`);
    const message = lines.join("\n");

    if (navigator.share) {
      try {
        await navigator.share({ title: "வார சுருக்கம்", text: message });
        return;
      } catch {
        // fallback below
      }
    }
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    toast.success("வாட்ஸ்அப் திறக்கப்படுகிறது");
  };

  const handleShareImage = async () => {
    if (!shareCardRef.current || grouped.length === 0) return;
    setSharingImage(true);
    try {
      // give the off-screen node a tick to render with current data
      await new Promise((r) => setTimeout(r, 50));
      const dataUrl = await toPng(shareCardRef.current, {
        pixelRatio: 2,
        backgroundColor: "#fff7ed",
        cacheBust: true,
      });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], `vara-surukkam-${Date.now()}.png`, {
        type: "image/png",
      });

      if (
        navigator.canShare &&
        navigator.canShare({ files: [file] }) &&
        navigator.share
      ) {
        await navigator.share({
          files: [file],
          title: "வார சுருக்கம்",
          text: `வார சுருக்கம் (${dateRange}) - மொத்தம் ₹${total}`,
        });
      } else {
        // Fallback: download the image
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = file.name;
        link.click();
        toast.success("படம் சேமிக்கப்பட்டது");
      }
    } catch (e) {
      console.error(e);
      toast.error("படம் உருவாக்க முடியவில்லை");
    } finally {
      setSharingImage(false);
    }
  };

  return (
    <main className="min-h-screen gradient-warm pb-28">
      <header className="px-6 pt-8 pb-4">
        <h1 className="text-3xl font-bold">வார சுருக்கம்</h1>
        {dateRange && <p className="text-base text-muted-foreground mt-1">{dateRange}</p>}
      </header>

      <div className="px-4 space-y-4">
        {grouped.length === 0 ? (
          <Card className="p-8 rounded-3xl text-center border-dashed">
            <Inbox className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-lg font-medium">பயணங்கள் இல்லை</p>
          </Card>
        ) : (
          <Card className="p-0 rounded-3xl shadow-card gradient-card border-0 overflow-hidden">
            <div className="divide-y divide-border">
              {grouped.map((g) => (
                <div key={g.date} className="p-4">
                  <div className="text-base font-bold text-primary mb-2">
                    {formatDate(g.date)}
                  </div>
                  <div className="space-y-2">
                    {g.items.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between gap-2 text-base"
                      >
                        <div className="flex-1 min-w-0 truncate">
                          <span className="font-medium">{t.from}</span>
                          <span className="text-muted-foreground"> → </span>
                          <span className="font-medium">{t.to}</span>
                        </div>
                        <div className="text-lg font-bold tabular-nums">
                          ₹{t.amount}
                        </div>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-destructive hover:bg-destructive/10 shrink-0"
                              aria-label="நீக்கு"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>பயணத்தை நீக்கவா?</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t.from} → {t.to} (₹{t.amount}) இந்த பதிவு நிரந்தரமாக நீக்கப்படும்.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>ரத்து</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(t.id)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                நீக்கு
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <div className="p-5 bg-primary/10 flex items-center justify-between">
                <span className="text-xl font-extrabold">மொத்தம்</span>
                <span className="text-3xl font-extrabold tabular-nums text-primary">
                  ₹{total}
                </span>
              </div>
            </div>
          </Card>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Button
            onClick={handleShareImage}
            disabled={grouped.length === 0 || sharingImage}
            className="h-16 text-base font-bold rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90 shadow-elegant"
          >
            <ImageIcon className="h-5 w-5 mr-2" />
            {sharingImage ? "..." : "படமாக பகிர்"}
          </Button>
          <Button
            onClick={handleShare}
            disabled={grouped.length === 0}
            className="h-16 text-base font-bold rounded-2xl bg-accent text-accent-foreground hover:bg-accent/90 shadow-elegant"
          >
            <Share2 className="h-5 w-5 mr-2" />
            வாட்ஸ்அப்
          </Button>
        </div>
      </div>

      {/* Off-screen printable card for image export */}
      <div
        style={{
          position: "fixed",
          left: "-10000px",
          top: 0,
          width: "640px",
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <div
          ref={shareCardRef}
          style={{
            width: "640px",
            padding: "32px",
            background: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)",
            fontFamily:
              "'Noto Sans Tamil', system-ui, -apple-system, sans-serif",
            color: "#1c1917",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: "#c2410c" }}>
              வார சுருக்கம்
            </div>
            <div style={{ fontSize: 18, color: "#78716c", marginTop: 4 }}>
              {dateRange}
            </div>
          </div>

          <div
            style={{
              background: "#ffffff",
              borderRadius: 20,
              padding: 20,
              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
            }}
          >
            {grouped.map((g, i) => (
              <div
                key={g.date}
                style={{
                  paddingTop: i === 0 ? 0 : 14,
                  paddingBottom: 14,
                  borderBottom: "1px solid #f5f5f4",
                }}
              >
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#ea580c",
                    marginBottom: 8,
                  }}
                >
                  {formatDate(g.date)}
                </div>
                {g.items.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: 18,
                      padding: "4px 0",
                    }}
                  >
                    <span>
                      <b>{t.from}</b>
                      <span style={{ color: "#a8a29e" }}> → </span>
                      <b>{t.to}</b>
                    </span>
                    <span style={{ fontWeight: 700 }}>₹{t.amount}</span>
                  </div>
                ))}
              </div>
            ))}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 16,
                padding: "16px 18px",
                background: "#fed7aa",
                borderRadius: 14,
              }}
            >
              <span style={{ fontSize: 22, fontWeight: 800 }}>மொத்தம்</span>
              <span
                style={{ fontSize: 30, fontWeight: 800, color: "#c2410c" }}
              >
                ₹{total}
              </span>
            </div>
          </div>

          <div
            style={{
              textAlign: "center",
              marginTop: 16,
              fontSize: 14,
              color: "#a8a29e",
            }}
          >
            ஆட்டோ பயண பதிவு
          </div>
        </div>
      </div>

      <BottomNav />
    </main>
  );
}
