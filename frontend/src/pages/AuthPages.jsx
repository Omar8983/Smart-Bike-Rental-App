import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { messageFor } from '../api/client';

function AuthFrame({ register = false, children }) {
  return <main className="auth-page"><section className="auth-brand-panel"><Link to="/login" className="brand"><span className="brand-mark">SB</span><span>Smart<span>Bike</span></span></Link><div className="auth-promo"><div className="eyebrow">SMART BIKE RENTAL</div><h1>Move at<br/>your own pace.</h1><p>Find a bike. Unlock your next little adventure.</p><div className="bike-illustration" aria-hidden="true">🚲</div></div><div className="auth-footnote">A simpler way to get around.</div></section><section className="auth-form-panel">{children}</section></main>;
}

export function LoginPage() {
  const { login, token }=useAuth(); const navigate=useNavigate(); const location=useLocation();
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  if(token) return <Navigate to="/stations" replace/>;
  async function submit(event){event.preventDefault();setBusy(true);setError('');try{await login(email,password);navigate(location.state?.from||'/stations',{replace:true});}catch(e){setError(messageFor(e));}finally{setBusy(false);}}
  return <AuthFrame><div className="auth-card"><div className="eyebrow">WELCOME BACK</div><h2>Sign in to ride</h2><p className="muted">Your next ride is just around the corner.</p><form className="form-stack" onSubmit={submit}><label>Email address<input type="email" value={email} autoComplete="email" onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} autoComplete="current-password" onChange={e=>setPassword(e.target.value)} required/></label>{error&&<div className="form-error" role="alert">{error}</div>}<button className="button button-primary" disabled={busy}>{busy?'Signing in…':'Sign in'} <span>→</span></button></form><p className="auth-switch">New to SmartBike? <Link to="/register">Create an account</Link></p></div></AuthFrame>;
}

export function RegisterPage() {
  const { register, token }=useAuth(); const navigate=useNavigate(); const [name,setName]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');const [busy,setBusy]=useState(false);
  if(token)return <Navigate to="/stations" replace/>;
  async function submit(event){event.preventDefault();setBusy(true);setError('');try{await register({full_name:name,email,password});navigate('/stations',{replace:true});}catch(e){setError(messageFor(e));}finally{setBusy(false);}}
  return <AuthFrame register><div className="auth-card"><div className="eyebrow">GET STARTED</div><h2>Create your rider account</h2><p className="muted">A few details and you’re ready to go.</p><form className="form-stack" onSubmit={submit}><label>Full name<input value={name} autoComplete="name" onChange={e=>setName(e.target.value)} required/></label><label>Email address<input type="email" value={email} autoComplete="email" onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} minLength="8" autoComplete="new-password" onChange={e=>setPassword(e.target.value)} required/><small>Use at least 8 characters.</small></label>{error&&<div className="form-error" role="alert">{error}</div>}<button className="button button-primary" disabled={busy}>{busy?'Creating account…':'Create account'} <span>→</span></button></form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></div></AuthFrame>;
}
