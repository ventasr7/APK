import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Search, Send, LogOut, PencilLine, UserRoundPlus, Eye, EyeOff } from "lucide-react";

/**
 * PROTOTIPO PROFESIONAL EN UN SOLO ARCHIVO
 * - Registro e inicio de sesión (guardado en localStorage)
 * - Edición de perfil (nombre, bio, ciudad, foto)
 * - Búsqueda de usuarios registrados
 * - Mensajería tipo chat entre usuarios (persistencia local)
 *
 * ⚠️ Nota: Esto es un prototipo listo para DEMO en el navegador. Para producción
 * debe conectarse a un backend real (por ejemplo, Supabase, Firebase, o API propia con Node/Express y PostgreSQL)
 * para: autenticación segura, base de datos y mensajes en tiempo real.
 */

// Utilidades de almacenamiento local
const LS_KEYS = {
  users: "demo.users.v1",
  session: "demo.session.v1",
  messages: (a, b) => `demo.messages.v1.${[a, b].sort().join("__")}`,
};

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEYS.users) || "[]");
  } catch {
    return [];
  }
}
function writeUsers(users) {
  localStorage.setItem(LS_KEYS.users, JSON.stringify(users));
}
function readSession() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEYS.session) || "null");
  } catch {
    return null;
  }
}
function writeSession(session) {
  localStorage.setItem(LS_KEYS.session, JSON.stringify(session));
}
function readThread(a, b) {
  try {
    const raw = localStorage.getItem(LS_KEYS.messages(a, b));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
function writeThread(a, b, msgs) {
  localStorage.setItem(LS_KEYS.messages(a, b), JSON.stringify(msgs));
}

// Genera un ID simple
const uid = () => Math.random().toString(36).slice(2, 10);

// Componente principal
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => readSession());

  useEffect(() => {
    // sembrar usuarios demo si no existen
    const users = readUsers();
    if (users.length === 0) {
      const demo = [
        {
          id: uid(),
          name: "Ana Martínez",
          username: "ana",
          password: "123456",
          city: "Santo Domingo",
          bio: "Amante del café y la música.",
          avatar: "https://i.pravatar.cc/150?img=47",
        },
        {
          id: uid(),
          name: "Carlos Pérez",
          username: "carlos",
          password: "123456",
          city: "Santiago",
          bio: "Diseñador UX/UI.",
          avatar: "https://i.pravatar.cc/150?img=12",
        },
      ];
      writeUsers(demo);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-900">
      <div className="max-w-6xl mx-auto p-4 sm:p-6 md:p-8">
        <Header currentUser={currentUser} onLogout={() => { writeSession(null); setCurrentUser(null); }} />
        <AnimatePresence mode="wait">
          {currentUser ? (
            <motion.div key="app" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <Dashboard currentUser={currentUser} setCurrentUser={setCurrentUser} />
            </motion.div>
          ) : (
            <motion.div key="auth" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Auth onLogin={setCurrentUser} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Header({ currentUser, onLogout }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-indigo-600 shadow-md grid place-items-center text-white font-bold">LS</div>
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold leading-tight">La Silenciosa • Mensajería</h1>
          <p className="text-sm text-slate-500 -mt-0.5">Registro, login, perfiles, búsqueda y mensajes</p>
        </div>
      </div>
      {currentUser ? (
        <div className="flex items-center gap-2">
          <Avatar className="h-9 w-9">
            <AvatarImage src={currentUser.avatar} />
            <AvatarFallback>{initials(currentUser.name)}</AvatarFallback>
          </Avatar>
          <Button variant="outline" onClick={onLogout} className="rounded-2xl"><LogOut className="h-4 w-4 mr-2"/>Salir</Button>
        </div>
      ) : null}
    </div>
  );
}

function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  return (
    <div className="grid md:grid-cols-2 gap-6 items-stretch">
      <Card className="rounded-2xl shadow-lg">
        <CardHeader>
          <CardTitle>{mode === "login" ? "Iniciar sesión" : "Crear cuenta"}</CardTitle>
        </CardHeader>
        <CardContent>
          {mode === "login" ? (
            <LoginForm onSuccess={onLogin} />
          ) : (
            <RegisterForm onSuccess={(u) => { onLogin(u); }} />
          )}
          <Separator className="my-4" />
          <p className="text-sm text-slate-600">
            {mode === "login" ? (
              <>¿No tienes cuenta? <button className="text-indigo-600 hover:underline" onClick={() => setMode("register")}>Regístrate</button></>
            ) : (
              <>¿Ya tienes cuenta? <button className="text-indigo-600 hover:underline" onClick={() => setMode("login")}>Inicia sesión</button></>
            )}
          </p>
        </CardContent>
      </Card>
      <PromoPanel />
    </div>
  );
}

function LoginForm({ onSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = () => {
    setError("");
    const users = readUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (!user) {
      setError("Usuario o contraseña incorrectos.");
      return;
    }
    writeSession(user);
    onSuccess(user);
  };

  return (
    <div className="space-y-3">
      <Input placeholder="Usuario" value={username} onChange={e => setUsername(e.target.value)} />
      <div className="relative">
        <Input type={show ? "text" : "password"} placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)} />
        <button className="absolute right-3 top-1/2 -translate-y-1/2" onClick={() => setShow(s => !s)}>
          {show ? <Eye className="h-4 w-4"/> : <EyeOff className="h-4 w-4"/>}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button onClick={handleLogin} className="w-full rounded-2xl">Entrar</Button>
      <p className="text-xs text-slate-500">Sugerencia demo: usuario <Badge variant="outline">ana</Badge> o <Badge variant="outline">carlos</Badge> con clave <Badge variant="outline">123456</Badge>.</p>
    </div>
  );
}

function RegisterForm({ onSuccess }) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");

  const handleRegister = () => {
    setError("");
    if (!name || !username || !password) {
      setError("Completa los campos obligatorios.");
      return;
    }
    const users = readUsers();
    if (users.some(u => u.username === username)) {
      setError("Ese usuario ya existe.");
      return;
    }
    const newUser = {
      id: uid(),
      name,
      username,
      password,
      city,
      bio: "",
      avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundType=gradientLinear`,
    };
    writeUsers([...users, newUser]);
    writeSession(newUser);
    onSuccess(newUser);
  };

  return (
    <div className="space-y-3">
      <Input placeholder="Nombre completo" value={name} onChange={e => setName(e.target.value)} />
      <Input placeholder="Usuario" value={username} onChange={e => setUsername(e.target.value)} />
      <Input type="password" placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)} />
      <Input placeholder="Ciudad (opcional)" value={city} onChange={e => setCity(e.target.value)} />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <Button onClick={handleRegister} className="w-full rounded-2xl"><UserRoundPlus className="h-4 w-4 mr-2"/>Crear cuenta</Button>
    </div>
  );
}

function PromoPanel() {
  return (
    <Card className="rounded-2xl h-full shadow-lg overflow-hidden">
      <CardHeader>
        <CardTitle>Conecta con cualquiera, en cualquier lugar</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="text-slate-600 space-y-2 text-sm">
          <li>• Registro e inicio de sesión rápidos.</li>
          <li>• Perfiles personalizables con foto, bio y ciudad.</li>
          <li>• Búsqueda de personas registradas.</li>
          <li>• Mensajería privada en tiempo real (en demo local persistente).</li>
        </ul>
        <Separator className="my-4"/>
        <p className="text-xs text-slate-500">Este demo guarda datos en tu navegador. Para llevarlo a producción, conecta una base de datos y autenticación seguras.</p>
      </CardContent>
    </Card>
  );
}

function Dashboard({ currentUser, setCurrentUser }) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const users = useMemo(() => readUsers(), [currentUser]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter(u => u.id !== currentUser.id && (
      u.name.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      (u.city || "").toLowerCase().includes(q)
    ));
  }, [users, currentUser, query]);

  return (
    <div className="grid lg:grid-cols-[340px,1fr] gap-6">
      <Card className="rounded-2xl shadow-md">
        <CardHeader className="pb-3">
          <CardTitle>Tu perfil</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileEditor user={currentUser} onUpdate={(u) => { 
            const all = readUsers().map(x => x.id === u.id ? u : x);
            writeUsers(all);
            writeSession(u);
            setCurrentUser(u);
          }} />
        </CardContent>
      </Card>

      <div className="space-y-6">
        <Card className="rounded-2xl shadow-md">
          <CardHeader className="pb-3">
            <CardTitle>Búsqueda de personas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2 mb-4">
              <div className="relative flex-1">
                <Input placeholder="Buscar por nombre, usuario o ciudad…" value={query} onChange={e => setQuery(e.target.value)} className="pl-9" />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              </div>
            </div>
            <ScrollArea className="h-44 pr-3">
              <div className="space-y-2">
                {filtered.length === 0 && (
                  <p className="text-sm text-slate-500">No hay resultados.</p>
                )}
                {filtered.map(u => (
                  <div key={u.id} className={`p-2 rounded-xl hover:bg-slate-50 cursor-pointer flex items-center gap-3 border ${selected?.id===u.id?"border-indigo-200 bg-indigo-50":"border-transparent"}`} onClick={() => setSelected(u)}>
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={u.avatar} />
                      <AvatarFallback>{initials(u.name)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{u.name}</div>
                      <div className="text-xs text-slate-500 truncate">@{u.username}{u.city?` · ${u.city}`:""}</div>
                    </div>
                    <Button size="sm" variant="outline" className="rounded-xl">Chatear</Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-md">
          <CardHeader className="pb-3">
            <CardTitle>Mensajes</CardTitle>
          </CardHeader>
          <CardContent>
            {selected ? (
              <ChatWindow me={currentUser} other={selected} />
            ) : (
              <div className="text-sm text-slate-500">Selecciona a alguien en la lista para empezar a conversar.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProfileEditor({ user, onUpdate }) {
  const [name, setName] = useState(user.name || "");
  const [city, setCity] = useState(user.city || "");
  const [bio, setBio] = useState(user.bio || "");
  const [avatar, setAvatar] = useState(user.avatar || "");

  const update = () => {
    onUpdate({ ...user, name, city, bio, avatar });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Avatar className="h-12 w-12">
          <AvatarImage src={avatar} />
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
        <div className="grid gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="rounded-xl"><PencilLine className="h-4 w-4 mr-2"/>Cambiar foto</Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader>
                <DialogTitle>URL de la imagen</DialogTitle>
              </DialogHeader>
              <Input placeholder="https://…" value={avatar} onChange={e=>setAvatar(e.target.value)} />
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div className="grid gap-2">
        <label className="text-sm text-slate-600">Nombre</label>
        <Input value={name} onChange={e => setName(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <label className="text-sm text-slate-600">Ciudad</label>
        <Input value={city} onChange={e => setCity(e.target.value)} />
      </div>
      <div className="grid gap-2">
        <label className="text-sm text-slate-600">Bio</label>
        <Textarea rows={3} value={bio} onChange={e => setBio(e.target.value)} />
      </div>
      <Button className="rounded-2xl" onClick={update}>Guardar cambios</Button>
    </div>
  );
}

function ChatWindow({ me, other }) {
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState(() => readThread(me.id, other.id));
  const endRef = useRef(null);

  useEffect(() => {
    // Simular "tiempo real" con un interval que revisa storage
    const int = setInterval(() => setMsgs(readThread(me.id, other.id)), 700);
    return () => clearInterval(int);
  }, [me.id, other.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const send = () => {
    if (!text.trim()) return;
    const list = readThread(me.id, other.id);
    const m = { id: uid(), from: me.id, to: other.id, text: text.trim(), ts: Date.now() };
    const next = [...list, m];
    writeThread(me.id, other.id, next);
    setText("");
    setMsgs(next);
  };

  return (
    <div className="grid grid-rows-[1fr,auto] h-[420px]">
      <ScrollArea className="pr-3">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Avatar className="h-6 w-6"><AvatarImage src={other.avatar}/><AvatarFallback>{initials(other.name)}</AvatarFallback></Avatar>
            <div>
              Conversación con <span className="font-medium">{other.name}</span>
            </div>
          </div>
          <Separator />
          {msgs.map(m => (
            <div key={m.id} className={`flex ${m.from===me.id?"justify-end":"justify-start"}`}>
              <div className={`max-w-[70%] rounded-2xl px-3 py-2 shadow ${m.from===me.id?"bg-indigo-600 text-white":"bg-white"}`}>
                <div className="text-sm whitespace-pre-wrap break-words">{m.text}</div>
                <div className={`text-[10px] mt-1 ${m.from===me.id?"text-indigo-100":"text-slate-400"}`}>{formatTime(m.ts)}</div>
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      </ScrollArea>
      <div className="flex gap-2 mt-3">
        <Input placeholder="Escribe un mensaje…" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }}} />
        <Button onClick={send} className="rounded-2xl"><Send className="h-4 w-4 mr-1"/>Enviar</Button>
      </div>
    </div>
  );
}

// Helpers
function initials(name="?") {
  const parts = name.split(/\s+/).filter(Boolean);
  return (parts[0]?.[0]||"?") + (parts[1]?.[0]||"");
}
function formatTime(ts) {
  const d = new Date(ts);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

/* ==========================
   GUIA PARA CONECTAR BACKEND
   ==========================

1) Autenticación (opciones):
   - Supabase Auth: @supabase/supabase-js (signup, signInWithPassword).
   - Firebase Auth: import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth".

2) Base de datos y mensajes:
   - Supabase (PostgreSQL + RLS) con tablas: profiles(id, name, city, bio, avatar), messages(id, from, to, text, created_at).
   - Firebase Firestore (colecciones: users, threads/{pairId}/messages).

3) Reemplaza readUsers/writeUsers y readThread/writeThread por llamadas a tu API.

4) Tiempo real:
   - Supabase: canal de realtime suscrito a la tabla messages.
   - Firestore: onSnapshot a la colección de mensajes del hilo.

5) Seguridad:
   - Nunca guardes contraseñas en texto plano. Usa bcrypt en el servidor.
   - Implementa reglas de seguridad (RLS o reglas de Firestore) para que cada usuario solo lea/escriba lo suyo.

*/
