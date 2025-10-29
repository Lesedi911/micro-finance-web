import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import './index.css';
import { login, register, getMe, createLoan, listLoans } from './lib/api';
import React from 'react';

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <header className="bg-primary text-white">
        <div className="max-w-5xl mx-auto p-4 flex items-center justify-between">
          <Link to="/" className="font-semibold text-lg">LediGlow Finance</Link>
          <nav className="space-x-4 text-sm">
            <Link to="/about">About</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/login" className="btn-primary">Sign in</Link>
          </nav>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-4">{children}</main>
      <footer className="text-center p-6 text-sm text-gray-500">© {new Date().getFullYear()} LediGlow Finance</footer>
    </div>
  );
}

function Landing() {
  return (
    <Layout>
      <div className="grid md:grid-cols-2 gap-6 items-center">
        <div>
          <h1 className="text-3xl font-bold mb-4">Small loans, big possibilities.</h1>
          <p className="mb-6">Apply online in minutes. Transparent terms. Trusted support.</p>
          <Link to="/register" className="btn-primary">Get Started</Link>
        </div>
        <div className="card">Secure. Compliant. Mobile-first.</div>
      </div>
    </Layout>
  );
}

function Register() {
  const nav = useNavigate();
  const [form, setForm] = React.useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = React.useState('');
  return (
    <Layout>
      <div className="card max-w-md mx-auto">
        <h2 className="text-xl font-semibold mb-4">Create account</h2>
        <div className="space-y-3">
          <input className="w-full border p-2" placeholder="Name" value={form.name} onChange={e=>setForm({...form, name:e.target.value})}/>
          <input className="w-full border p-2" placeholder="Email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/>
          <input className="w-full border p-2" type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form, password:e.target.value})}/>
          <button className="btn-primary w-full" onClick={async ()=>{
            const res = await register(form);
            setMsg('Registered. Check email to verify.');
            setTimeout(()=> nav('/login'), 1000);
          }}>Register</button>
          {msg && <p className="text-green-600 text-sm">{msg}</p>}
        </div>
      </div>
    </Layout>
  );
}

function Login() {
  const nav = useNavigate();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [err, setErr] = React.useState('');
  return (
    <Layout>
      <div className="card max-w-md mx-auto">
        <h2 className="text-xl font-semibold mb-4">Sign in</h2>
        <div className="space-y-3">
          <input className="w-full border p-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input className="w-full border p-2" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
          <button className="btn-primary w-full" onClick={async ()=>{
            try {
              await login(email, password);
              nav('/dashboard');
            } catch (e:any) {
              setErr(e?.response?.data?.error || 'Login failed');
            }
          }}>Login</button>
          {err && <p className="text-red-600 text-sm">{err}</p>}
        </div>
      </div>
    </Layout>
  );
}

function useAuthGuard() {
  const has = !!localStorage.getItem('accessToken');
  return has;
}

function Dashboard() {
  if (!useAuthGuard()) return <Navigate to="/login" replace />;
  const [me, setMe] = React.useState<any>(null);
  const [loans, setLoans] = React.useState<any[]>([]);
  React.useEffect(()=>{(async()=>{ setMe(await getMe()); setLoans(await listLoans()); })();},[]);
  return (
    <Layout>
      <h2 className="text-xl font-semibold mb-4">Welcome{me?.name ? `, ${me.name}` : ''}</h2>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card md:col-span-2">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold">Your Loans</h3>
            <Link to="/apply" className="btn-primary">Apply</Link>
          </div>
          <div className="space-y-2">
            {loans.map((l)=> (
              <div key={l.id} className="border p-2 rounded flex justify-between">
                <div>#{l.id.slice(0,6)} — ${'{'}l.amount{'}'} — { '{'}l.status{'}' }</div>
                <div>{new Date(l.createdAt).toLocaleDateString()}</div>
              </div>
            ))}
            {!loans.length && <p className="text-sm text-gray-500">No loans yet.</p>}
          </div>
        </div>
        <div className="card">
          <h3 className="font-semibold mb-2">Profile</h3>
          <div className="text-sm space-y-1">
            <div>Email: {me?.email}</div>
            <div>Verified: {me?.emailVerifiedAt ? 'Yes' : 'No'}</div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function ApplyLoan() {
  if (!useAuthGuard()) return <Navigate to="/login" replace />;
  const [form, setForm] = React.useState({ amount: 200, termMonths: 6, purpose: 'Working capital' });
  const [msg, setMsg] = React.useState('');
  const nav = useNavigate();
  return (
    <Layout>
      <div className="card max-w-md mx-auto">
        <h2 className="text-xl font-semibold mb-4">Apply for a Loan</h2>
        <div className="space-y-3">
          <input className="w-full border p-2" type="number" placeholder="Amount" value={form.amount} onChange={e=>setForm({...form, amount:Number(e.target.value)})}/>
          <input className="w-full border p-2" type="number" placeholder="Term (months)" value={form.termMonths} onChange={e=>setForm({...form, termMonths:Number(e.target.value)})}/>
          <input className="w-full border p-2" placeholder="Purpose" value={form.purpose} onChange={e=>setForm({...form, purpose:e.target.value})}/>
          <button className="btn-primary w-full" onClick={async ()=>{
            try {
              await createLoan(form as any);
              setMsg('Application submitted');
              setTimeout(()=> nav('/dashboard'), 1000);
            } catch (e:any) {
              setMsg(e?.response?.data?.error || 'Failed');
            }
          }}>Submit</button>
          {msg && <p className="text-sm">{msg}</p>}
        </div>
      </div>
    </Layout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/apply" element={<ApplyLoan />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
