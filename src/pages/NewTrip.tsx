import { useState } from "react";
import { Save, IndianRupee, MapPin, Navigation, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MicButton } from "@/components/MicButton";
import { BottomNav } from "@/components/BottomNav";
import { addTrip, getCustomers, Customer } from "@/lib/db";
import { useEffect } from "react";
import { useTamilSpeech } from "@/hooks/useTamilSpeech";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function NewTrip() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState<Date>(new Date());
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "upi" | "other">("cash");
  const [paid, setPaid] = useState(true);
  const [saving, setSaving] = useState(false);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerId, setCustomerId] = useState("");
  useEffect(() => { getCustomers().then(setCustomers); }, []);
  const { speak } = useTamilSpeech();

  const handleSave = async () => {
    if (!from.trim() || !to.trim() || !amount.trim()) {
      toast.error("அனைத்து புலங்களையும் நிரப்பவும்");
      return;
    }
    // Store the exact integer rupee amount the user typed — no rounding down
    const cleaned = amount.trim().replace(/[^0-9]/g, "");
    const amt = parseInt(cleaned, 10);
    if (isNaN(amt) || amt <= 0) {
      toast.error("சரியான தொகையை உள்ளிடவும்");
      return;
    }
    setSaving(true);
    try {
      const now = new Date();
      const ts = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        now.getHours(),
        now.getMinutes(),
        now.getSeconds()
      ).getTime();
      await addTrip({ from: from.trim(), to: to.trim(), amount: amt, timestamp: ts, paymentMethod, paid, customerId: customerId || undefined });
      toast.success("பதிவு செய்யப்பட்டது");
      speak("பதிவு செய்யப்பட்டது");
      setFrom("");
      setTo("");
      setAmount("");
      setCustomerId("");
      setDate(new Date());
    } catch {
      toast.error("சேமிக்க முடியவில்லை");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen gradient-warm pb-28">
      <header className="px-6 pt-8 pb-6">
        <h1 className="text-3xl font-bold text-foreground">புதிய பயணம்</h1>
        <p className="text-base text-muted-foreground mt-1">விவரங்களை உள்ளிடவும்</p>
        <p className="text-xs text-muted-foreground mt-2">
          💡 இணையம் இல்லாதபோது, கீபோர்டில் உள்ள மைக் (Gboard தமிழ்) பயன்படுத்தவும்.
        </p>
      </header>

      <Card className="mx-4 p-6 rounded-3xl shadow-card gradient-card border-0">
        <div className="space-y-6">
          <div>
            <Label className="text-lg font-semibold flex items-center gap-2 mb-2">
              <CalendarIcon className="h-5 w-5 text-primary" />
              தேதி
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full h-14 text-lg justify-start rounded-2xl font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-5 w-5" />
                  {date ? format(date, "dd-MM-yyyy") : "தேதியைத் தேர்ந்தெடுக்கவும்"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => d && setDate(d)}
                  disabled={(d) => d > new Date()}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label htmlFor="from" className="text-lg font-semibold flex items-center gap-2 mb-2">
              <MapPin className="h-5 w-5 text-primary" />
              எங்கிருந்து
            </Label>
            <div className="flex gap-2">
              <Input
                id="from"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="தொடக்க இடம்"
                className="h-14 text-lg rounded-2xl"
              />
              <MicButton onResult={(t) => setFrom(t)} ariaLabel="எங்கிருந்து குரல்" />
            </div>
          </div>

          <div>
            <Label htmlFor="to" className="text-lg font-semibold flex items-center gap-2 mb-2">
              <Navigation className="h-5 w-5 text-primary" />
              எங்கு
            </Label>
            <div className="flex gap-2">
              <Input
                id="to"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="சேரும் இடம்"
                className="h-14 text-lg rounded-2xl"
              />
              <MicButton onResult={(t) => setTo(t)} ariaLabel="எங்கு குரல்" />
            </div>
          </div>

          {customers.length > 0 && <div>
            <Label className="text-lg font-semibold mb-2 block">வாடிக்கையாளர் (விருப்பம்)</Label>
            <select value={customerId} onChange={e=>setCustomerId(e.target.value)} className="w-full h-14 rounded-2xl border bg-background px-3 text-base">
              <option value="">வாடிக்கையாளரைத் தேர்வு செய்ய வேண்டாம்</option>
              {customers.map(c=><option key={c.id} value={c.id}>{c.name}{c.phone?` - ${c.phone}`:''}</option>)}
            </select>
          </div>}

          <div>
            <Label htmlFor="amount" className="text-lg font-semibold flex items-center gap-2 mb-2">
              <IndianRupee className="h-5 w-5 text-primary" />
              தொகை
            </Label>
            <Input
              id="amount"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
              onWheel={(e) => (e.target as HTMLInputElement).blur()}
              placeholder="₹ 0"
              className="h-14 text-2xl font-bold rounded-2xl"
            />
          </div>

          <div>
            <Label className="text-lg font-semibold mb-2 block">பணம் செலுத்திய முறை</Label>
            <select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value as "cash"|"upi"|"other")} className="w-full h-14 rounded-2xl border bg-background px-3 text-base">
              <option value="cash">ரொக்கம்</option><option value="upi">UPI / ஆன்லைன்</option><option value="other">மற்றவை</option>
            </select>
          </div>
          <label className="flex items-center gap-3 text-base"><input type="checkbox" checked={paid} onChange={e=>setPaid(e.target.checked)} className="h-5 w-5"/>பணம் பெற்றுவிட்டேன்</label>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="w-full h-16 text-2xl font-bold rounded-2xl gradient-primary shadow-elegant"
          >
            <Save className="h-6 w-6 mr-2" />
            {saving ? "சேமிக்கிறது..." : "சேமி"}
          </Button>
        </div>
      </Card>

      <BottomNav />
    </main>
  );
}
