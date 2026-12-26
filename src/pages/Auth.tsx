import { FormEvent, useState } from 'react';
import { Link, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { saveProfile } from '@/lib/db';

type Account = { name: string; phone: string; vehicleNumber: string; salt: string; passwordHash: string };
const ACCOUNTS_KEY = 'vetri-payanam-local-accounts';
const SESSION_KEY = 'vetri-payanam-session';
const readAccounts = (): Account[] => { try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]'); } catch { return []; } };
const hashPassword = async (password: string, salt: string) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 120000, hash: 'SHA-256' }, key, 256);
  return Array.from(new Uint8Array(bits)).map(x => x.toString(16).padStart(2, '0')).join('');
};
export function RequireAuth() {
  return localStorage.getItem(SESSION_KEY) ? <Outlet /> : <Navigate to="/login" replace />;
}
export function logoutLocal() { localStorage.removeItem(SESSION_KEY); }
export default function Auth({ mode }: { mode: 'login' | 'register' }) {
  const isRegister = mode === 'register'; const navigate = useNavigate();
  const [name, setName] = useState(''); const [phone, setPhone] = useState(''); const [vehicleNumber, setVehicleNumber] = useState('');
  const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      if (!/^[6-9]\d{9}$/.test(phone)) { toast.error('சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்'); return; }
      if (password.length < 6) { toast.error('கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்'); return; }
      const accounts = readAccounts();
      if (isRegister) {
        if (!name.trim()) { toast.error('உங்கள் பெயரை உள்ளிடவும்'); return; }
        if (password !== confirm) { toast.error('கடவுச்சொற்கள் பொருந்தவில்லை'); return; }
        if (accounts.some(a => a.phone === phone)) { toast.error('இந்த கைபேசி எண் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது'); return; }
        const salt = crypto.randomUUID(); const passwordHash = await hashPassword(password, salt);
        accounts.push({ name: name.trim(), phone, vehicleNumber: vehicleNumber.trim(), salt, passwordHash });
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
        localStorage.setItem(SESSION_KEY, phone); await saveProfile({ name: name.trim(), phone, vehicleNumber: vehicleNumber.trim(), vehicleModel: '', dailyTarget: 1000, monthlySavingsTarget: 3000 }); toast.success('பதிவு வெற்றிகரமாக முடிந்தது'); navigate('/home');
      } else {
        const account = accounts.find(a => a.phone === phone);
        if (!account || await hashPassword(password, account.salt) !== account.passwordHash) { toast.error('கைபேசி எண் அல்லது கடவுச்சொல் தவறாக உள்ளது'); return; }
        localStorage.setItem(SESSION_KEY, phone); const profile = await import('@/lib/db').then(m => m.getProfile()); if (!profile) await saveProfile({ name: account.name, phone: account.phone, vehicleNumber: account.vehicleNumber, vehicleModel: '', dailyTarget: 1000, monthlySavingsTarget: 3000 }); toast.success(`வணக்கம் ${account.name}`); navigate('/home');
      }
    } catch { toast.error('செயல்பாட்டை முடிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்'); }
    finally { setBusy(false); }
  };
  return <main className="min-h-screen gradient-warm flex items-center justify-center px-4 py-8"><Card className="w-full max-w-md p-6 sm:p-8 rounded-3xl shadow-elegant"><div className="text-center mb-6"><div className="text-4xl mb-2">🛺</div><h1 className="text-3xl font-bold">வெற்றி பயணம்</h1><p className="text-muted-foreground mt-2">{isRegister ? 'புதிய ஓட்டுநர் கணக்கை உருவாக்குங்கள்' : 'உங்கள் கணக்கில் உள்நுழையுங்கள்'}</p></div><form onSubmit={submit} className="space-y-4">{isRegister && <><div><Label>ஓட்டுநர் பெயர்</Label><Input required className="h-12 mt-1" value={name} onChange={e=>setName(e.target.value)} placeholder="உங்கள் பெயர்"/></div><div><Label>ஆட்டோ பதிவு எண் (விருப்பம்)</Label><Input className="h-12 mt-1" value={vehicleNumber} onChange={e=>setVehicleNumber(e.target.value)} placeholder="TN 00 AB 1234"/></div></>}<div><Label>கைபேசி எண்</Label><Input required inputMode="numeric" maxLength={10} className="h-12 mt-1" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,''))} placeholder="10 இலக்க எண்"/></div><div><Label>கடவுச்சொல்</Label><Input required type="password" minLength={6} className="h-12 mt-1" value={password} onChange={e=>setPassword(e.target.value)} placeholder="குறைந்தது 6 எழுத்துகள்"/></div>{isRegister && <div><Label>கடவுச்சொல்லை மீண்டும் உள்ளிடவும்</Label><Input required type="password" className="h-12 mt-1" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="கடவுச்சொல் உறுதிப்படுத்தல்"/></div>}<Button disabled={busy} type="submit" className="w-full h-12 text-lg rounded-xl">{busy ? 'செயல்படுகிறது...' : isRegister ? 'கணக்கை உருவாக்கு' : 'உள்நுழை'}</Button></form><p className="text-center text-sm mt-5">{isRegister ? 'ஏற்கனவே கணக்கு உள்ளதா?' : 'புதிய பயனரா?'} <Link className="text-primary font-semibold underline" to={isRegister ? '/login' : '/register'}>{isRegister ? 'உள்நுழையுங்கள்' : 'பதிவு செய்யுங்கள்'}</Link></p><p className="text-xs text-center text-muted-foreground mt-5">ஒவ்வொரு ஓட்டுநருக்கும் தனிக் கணக்கு. உங்கள் பயணங்கள் மற்றும் வருமான விவரங்கள் உங்கள் கணக்கிற்கே மட்டும் காட்டப்படும். இந்த சோதனை பதிப்பில் தகவல்கள் இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படும்; OTP / ஆன்லைன் ஒத்திசைவு இல்லை.</p></Card></main>;
}
