import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import godImage from "@/assets/family-god.jpg";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen gradient-warm flex flex-col items-center justify-between px-6 py-10">
      <div className="text-center mt-6">
        <h1 className="text-4xl font-bold text-foreground">வெற்றி பயணம்</h1>
        <p className="mt-2 text-lg text-muted-foreground">ஆட்டோ ஓட்டுநர்களுக்கான டிஜிட்டல் வழிகாட்டி</p>
      </div>

      <div className="flex-1 flex items-center justify-center w-full">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl" />
          <img
            src={godImage}
            alt="குடும்ப தெய்வம்"
            width={320}
            height={320}
            className="relative w-72 h-72 sm:w-80 sm:h-80 rounded-full object-cover shadow-elegant border-4 border-primary/30"
          />
        </div>
      </div>

      <div className="w-full max-w-sm space-y-3">
        <Button
          size="lg"
          onClick={() => navigate("/login")}
          className="w-full h-16 text-2xl font-bold rounded-2xl gradient-primary shadow-elegant hover:opacity-95"
        >
          உள்நுழைய / பதிவு செய்ய
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate("/install")}
          className="w-full h-12 text-base font-semibold rounded-2xl"
        >
          📱 செயலியை நிறுவு
        </Button>
      </div>
    </main>
  );
}
