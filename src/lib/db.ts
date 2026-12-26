// Offline-first IndexedDB storage with per-driver data isolation.
// Personal records are always scoped to the currently authenticated local account.
export interface Trip { id:string; ownerId?:string; from:string; to:string; amount:number; timestamp:number; paymentMethod?:'cash'|'upi'|'other'; paid?:boolean; customerId?:string; distanceKm?:number; durationMinutes?:number; }
export interface Expense { id:string; ownerId?:string; category:string; amount:number; note:string; timestamp:number; }
export interface DocumentRecord { id:string; ownerId?:string; type:string; number:string; expiryDate:string; reminderDays:number[]; notes:string; photoData?:string; }
export interface MaintenanceRecord { id:string; ownerId?:string; type:string; dueDate:string; notes:string; completed:boolean; }
export interface DriverProfile { name:string; phone:string; vehicleNumber:string; vehicleModel:string; dailyTarget:number; monthlySavingsTarget:number; }
export interface SavingsGoal { id:string; ownerId?:string; title:string; target:number; saved:number; }
export interface Customer { id:string; ownerId?:string; name:string; phone:string; notes:string; createdAt:number; }
export interface FamilyContact { id:string; ownerId?:string; name:string; phone:string; relation:string; }
// Community posts are intentionally shared between local users on this device. Personal trip/finance data is not.
export interface CommunityPost { id:string; author:string; category:string; message:string; createdAt:number; }

const DB_NAME='auto-trip-db'; const VERSION=4;
const STORES=['trips','expenses','documents','maintenance','settings','goals','customers','family','community'] as const;
type StoreName=typeof STORES[number];
const SESSION_KEY='vetri-payanam-session';
export function getCurrentUserId():string|null { return localStorage.getItem(SESSION_KEY); }
function requireUserId():string { const id=getCurrentUserId(); if(!id) throw new Error('Login required'); return id; }
function isSharedStore(store:StoreName){ return store==='community'; }
function openDB():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,VERSION);req.onupgradeneeded=()=>{const db=req.result;for(const name of STORES)if(!db.objectStoreNames.contains(name))db.createObjectStore(name,{keyPath:'id'});const tx=req.transaction;if(tx&&db.objectStoreNames.contains('trips')){const s=tx.objectStore('trips');if(!s.indexNames.contains('timestamp'))s.createIndex('timestamp','timestamp');}};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function put<T extends{id:string}>(store:StoreName,value:T):Promise<T>{const db=await openDB();const scoped:any=isSharedStore(store)?value:{...value,ownerId:requireUserId()};return new Promise((res,rej)=>{const tx=db.transaction(store,'readwrite');tx.objectStore(store).put(scoped);tx.oncomplete=()=>res(scoped as T);tx.onerror=()=>rej(tx.error);});}
async function all<T>(store:StoreName):Promise<T[]>{const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,'readonly');const r=tx.objectStore(store).getAll();r.onsuccess=()=>{const rows=r.result as Array<T & {ownerId?:string}>;const userId=getCurrentUserId();res((isSharedStore(store)?rows:rows.filter(x=>!!userId&&x.ownerId===userId)) as T[]);};r.onerror=()=>rej(r.error);});}
async function remove(store:StoreName,id:string):Promise<void>{const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(store,'readwrite');const os=tx.objectStore(store);const request=os.get(id);request.onsuccess=()=>{const row=request.result as {ownerId?:string}|undefined;if(row&&(isSharedStore(store)||row.ownerId===getCurrentUserId()))os.delete(id);};tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}
const uid=()=>crypto.randomUUID();
export async function addTrip(data:Omit<Trip,'id'|'timestamp'>&{timestamp?:number}):Promise<Trip>{return put('trips',{...data,id:uid(),timestamp:data.timestamp??Date.now()});}
export const getAllTrips=()=>all<Trip>('trips'); export const deleteTrip=(id:string)=>remove('trips',id); export const updateTrip=(trip:Trip)=>put('trips',trip);
export async function addExpense(data:Omit<Expense,'id'>){return put('expenses',{...data,id:uid()});} export const getExpenses=()=>all<Expense>('expenses'); export const deleteExpense=(id:string)=>remove('expenses',id);
export async function saveDocument(data:Omit<DocumentRecord,'id'|'ownerId'>&{id?:string}){return put('documents',{...data,id:data.id??uid()});} export const getDocuments=()=>all<DocumentRecord>('documents'); export const deleteDocument=(id:string)=>remove('documents',id);
export async function saveMaintenance(data:Omit<MaintenanceRecord,'id'|'ownerId'>&{id?:string}){return put('maintenance',{...data,id:data.id??uid()});} export const getMaintenance=()=>all<MaintenanceRecord>('maintenance'); export const deleteMaintenance=(id:string)=>remove('maintenance',id);
export async function saveProfile(profile:DriverProfile){const userId=requireUserId();return put('settings',{...profile,id:`driver-profile:${userId}`});}
export async function getProfile():Promise<DriverProfile|null>{const userId=getCurrentUserId();if(!userId)return null;const rows=await all<DriverProfile&{id:string}>('settings');return rows.find(x=>x.id===`driver-profile:${userId}`)??null;}
export async function saveGoal(goal:Omit<SavingsGoal,'id'|'ownerId'>&{id?:string}){return put('goals',{...goal,id:goal.id??uid()});} export const getGoals=()=>all<SavingsGoal>('goals'); export const deleteGoal=(id:string)=>remove('goals',id);
export async function saveCustomer(data:Omit<Customer,'id'|'ownerId'|'createdAt'>&{id?:string;createdAt?:number}){return put('customers',{...data,id:data.id??uid(),createdAt:data.createdAt??Date.now()});} export const getCustomers=()=>all<Customer>('customers'); export const deleteCustomer=(id:string)=>remove('customers',id);
export async function saveFamilyContact(data:Omit<FamilyContact,'id'|'ownerId'>&{id?:string}){return put('family',{...data,id:data.id??uid()});} export const getFamilyContacts=()=>all<FamilyContact>('family'); export const deleteFamilyContact=(id:string)=>remove('family',id);
export function isToday(ts:number){const d=new Date(ts),n=new Date();return d.getDate()===n.getDate()&&d.getMonth()===n.getMonth()&&d.getFullYear()===n.getFullYear();} export function isLast7Days(ts:number){return ts>=Date.now()-7*86400000;}
export async function saveCommunityPost(data:Omit<CommunityPost,'id'|'createdAt'>&{id?:string;createdAt?:number}){return put('community',{...data,id:data.id??uid(),createdAt:data.createdAt??Date.now()});} export const getCommunityPosts=()=>all<CommunityPost>('community'); export const deleteCommunityPost=(id:string)=>remove('community',id);
