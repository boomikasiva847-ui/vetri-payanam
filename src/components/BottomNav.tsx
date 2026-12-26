import { NavLink } from 'react-router-dom';
import { House, ListChecks, PlusCircle, BarChart3, LayoutGrid } from 'lucide-react';
export function BottomNav(){
 const items=[{to:'/home',label:'முகப்பு',icon:House},{to:'/trips',label:'பயணங்கள்',icon:ListChecks},{to:'/new',label:'புதியது',icon:PlusCircle},{to:'/reports',label:'அறிக்கைகள்',icon:BarChart3},{to:'/more',label:'மேலும்',icon:LayoutGrid}];
 return <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card shadow-soft"><div className="mx-auto grid max-w-xl grid-cols-5">{items.map(({to,label,icon:Icon})=><NavLink key={to} to={to} className={({isActive})=>`flex flex-col items-center gap-1 py-2.5 text-xs font-semibold ${isActive?'text-primary':'text-muted-foreground'}`}><Icon className="h-6 w-6"/><span>{label}</span></NavLink>)}</div></nav>
}
