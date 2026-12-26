import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Smartphone, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function Install() {
  const navigate = useNavigate();
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as any).standalone === true;

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    window.addEventListener("appinstalled", () => setInstalled(true));
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleInstall = async () => {
    if (!deferred) {
      toast.info("உங்கள் ப்ரௌசரின் மெனுவில் 'Install App' / 'Add to Home Screen' தேர்வை பயன்படுத்தவும்");
      return;
    }
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") {
      toast.success("செயலி நிறுவப்பட்டது!");
      setInstalled(true);
    }
    setDeferred(null);
  };

  return (
    <main className="min-h-screen gradient-warm px-6 py-8">
      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="mb-4"
      >
        <ArrowLeft className="h-5 w-5 mr-1" /> திரும்பு
      </Button>

      <div className="max-w-md mx-auto">
        <div className="text-center mb-6">
          <Smartphone className="h-16 w-16 mx-auto text-primary mb-3" />
          <h1 className="text-3xl font-bold">செயலியை நிறுவு</h1>
          <p className="text-muted-foreground mt-2">
            உங்கள் தொலைபேசியில் செயலியாக சேமிக்கவும்
          </p>
        </div>

        {isStandalone || installed ? (
          <Card className="p-6 rounded-3xl text-center bg-primary/10 border-primary/30">
            <p className="text-xl font-bold text-primary">✓ ஏற்கனவே நிறுவப்பட்டுள்ளது</p>
          </Card>
        ) : isIOS ? (
          <Card className="p-6 rounded-3xl space-y-3">
            <p className="font-bold text-lg">iPhone-ல் நிறுவ:</p>
            <ol className="list-decimal list-inside space-y-2 text-base">
              <li>கீழே உள்ள <b>Share</b> பொத்தானை அழுத்தவும்</li>
              <li><b>Add to Home Screen</b> தேர்வு செய்யவும்</li>
              <li><b>Add</b> அழுத்தவும்</li>
            </ol>
          </Card>
        ) : (
          <Button
            onClick={handleInstall}
            className="w-full h-16 text-xl font-bold rounded-2xl gradient-primary shadow-elegant"
          >
            <Download className="h-6 w-6 mr-2" />
            செயலியை நிறுவு
          </Button>
        )}

        <Card className="p-5 rounded-3xl mt-6 space-y-2 bg-card/50">
          <p className="font-bold">நன்மைகள்:</p>
          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
            <li>தொலைபேசியின் Home Screen-ல் ஐகான்</li>
            <li>இணைய இணைப்பு இல்லாமலும் வேலை செய்யும்</li>
            <li>முழு திரை, ப்ரௌசர் இல்லை</li>
          </ul>
        </Card>
      </div>
    </main>
  );
}
