import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTamilSpeech } from "@/hooks/useTamilSpeech";
import { toast } from "sonner";

interface MicButtonProps {
  onResult: (text: string) => void;
  ariaLabel?: string;
}

export function MicButton({ onResult, ariaLabel = "குரல் உள்ளீடு" }: MicButtonProps) {
  const { listening, supported, start, stop } = useTamilSpeech();

  const handleClick = () => {
    if (listening) {
      stop();
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      toast.error(
        "இணையம் இல்லை. உங்கள் கீபோர்டில் உள்ள மைக் (Gboard தமிழ்) பயன்படுத்தவும் — அது இணையம் இல்லாமலும் வேலை செய்யும்.",
        { duration: 6000 }
      );
      return;
    }
    start(
      (text) => {
        onResult(text);
        toast.success("குரல் பதிவு செய்யப்பட்டது");
      },
      (err) => {
        if (err === "network") {
          toast.error(
            "இணையம் இல்லை. கீபோர்டின் மைக் (Gboard தமிழ்) பயன்படுத்தவும் — offline-இல் வேலை செய்யும்.",
            { duration: 6000 }
          );
        } else {
          toast.error(err || "குரல் பிழை");
        }
      }
    );
  };

  return (
    <Button
      type="button"
      variant={listening ? "destructive" : "secondary"}
      size="icon"
      onClick={handleClick}
      aria-label={ariaLabel}
      disabled={!supported}
      className={`h-14 w-14 shrink-0 rounded-2xl ${listening ? "animate-pulse-mic" : ""}`}
    >
      {listening ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
    </Button>
  );
}
