import { useEffect, useState } from "react";
import { ArrowRight, Clock, IndianRupee, Inbox, Trash2, Pencil, Search } from "lucide-react";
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
import { Trip, getAllTrips, deleteTrip, updateTrip } from "@/lib/db";
import { toast } from "sonner";

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString("ta-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TripList() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    getAllTrips()
      .then((all) => setTrips(all))
      .finally(() => setLoading(false));
  }, []);

  const total = trips.filter((t) => new Date(t.timestamp).toDateString() === new Date().toDateString()).reduce((s, t) => s + t.amount, 0);
  const filteredTrips = trips.filter(t => `${t.from} ${t.to}`.toLowerCase().includes(query.toLowerCase()));

  const handleDelete = async (id: string) => {
    try {
      await deleteTrip(id);
      setTrips((prev) => prev.filter((t) => t.id !== id));
      toast.success("நீக்கப்பட்டது");
    } catch {
      toast.error("நீக்க முடியவில்லை");
    }
  };

  return (
    <main className="min-h-screen gradient-warm pb-28">
      <header className="px-6 pt-8 pb-4">
        <h1 className="text-3xl font-bold">பயணப் பதிவுகள்</h1>
        <p className="text-base text-muted-foreground mt-1">
          {new Date().toLocaleDateString("ta-IN", { day: "numeric", month: "long", year: "numeric" })}
        </p>
      </header>

      {trips.length > 0 && (
        <Card className="mx-4 mb-4 p-5 rounded-2xl gradient-primary border-0 shadow-elegant text-primary-foreground">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">இன்றைய மொத்த வருமானம்</p>
              <p className="text-3xl font-extrabold">₹{total}</p>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">பயணங்கள்</p>
              <p className="text-3xl font-extrabold">{trips.filter((t) => new Date(t.timestamp).toDateString() === new Date().toDateString()).length}</p>
            </div>
          </div>
        </Card>
      )}

      <div className="px-4 space-y-3"><div className="relative"><Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="இடத்தைத் தேடுங்கள்" className="w-full h-12 pl-10 pr-3 rounded-xl border bg-card"/></div>
        {loading ? (
          <p className="text-center text-muted-foreground py-12">ஏற்றுகிறது...</p>
        ) : filteredTrips.length === 0 ? (
          <Card className="p-8 rounded-3xl text-center border-dashed">
            <Inbox className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-lg font-medium">பயணப் பதிவுகள் இல்லை</p>
            <p className="text-sm text-muted-foreground mt-1">புதிய பயணத்தைச் சேர்க்கவும்</p>
          </Card>
        ) : (
          filteredTrips.map((t) => (
            <Card key={t.id} className="p-4 rounded-2xl shadow-card gradient-card border-0">
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-lg font-semibold">
                    <span className="truncate">{t.from}</span>
                    <ArrowRight className="h-5 w-5 text-primary shrink-0" />
                    <span className="truncate">{t.to}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                    <Clock className="h-4 w-4" />
                    {formatTime(t.timestamp)}
                  </div>
                </div>
                <div className="flex items-center text-2xl font-extrabold text-accent">
                  <IndianRupee className="h-5 w-5" />
                  {t.amount}
                </div>
                <Button variant="ghost" size="icon" aria-label="திருத்து" onClick={async () => { const nextFrom = window.prompt("புறப்படும் இடம்", t.from); if (nextFrom === null) return; const nextTo = window.prompt("செல்லும் இடம்", t.to); if (nextTo === null) return; const nextAmount = window.prompt("கட்டணம்", String(t.amount)); if (nextAmount === null) return; const value = Number(nextAmount); if (!nextFrom.trim() || !nextTo.trim() || !Number.isFinite(value) || value <= 0) { toast.error("சரியான விவரங்களை உள்ளிடவும்"); return; } const updated = {...t, from: nextFrom.trim(), to: nextTo.trim(), amount: value}; await updateTrip(updated); setTrips(prev => prev.map(x => x.id === t.id ? updated : x)); toast.success("பயணம் திருத்தப்பட்டது"); }}><Pencil className="h-4 w-4"/></Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 rounded-full text-destructive hover:bg-destructive/10"
                      aria-label="நீக்கு"
                    >
                      <Trash2 className="h-5 w-5" />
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
            </Card>
          ))
        )}
      </div>

      <BottomNav />
    </main>
  );
}
