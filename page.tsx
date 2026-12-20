"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

const countries = ["Sénégal", "Côte d’Ivoire", "Maroc", "France", "Canada", "Belgique", "Royaume-Uni", "États-Unis", "Portugal", "Espagne", "Autre pays"];

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [pseudo, setPseudo] = useState("");
  const [country, setCountry] = useState("Sénégal");
  const [language, setLanguage] = useState("fr");
  const [adult, setAdult] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    async function loadProfile() {
      if (!supabase || !user) { setHasProfile(false); return; }
      const { data } = await supabase.from("profiles").select("pseudonym,country,language").eq("id", user.id).maybeSingle();
      if (data) { setPseudo(data.pseudonym); setCountry(data.country); setLanguage(data.language || "fr"); setHasProfile(true); }
      else setHasProfile(false);
    }
    loadProfile();
  }, [user]);

  async function sendMagicLink() {
    if (!supabase) { setStatus("La connexion Supabase n’est pas encore configurée."); return; }
    if (!email.trim()) { setStatus("Saisis ton adresse e-mail."); return; }
    setBusy(true); setStatus("");
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: { emailRedirectTo: window.location.origin }
      });
      if (error) throw error;
      setStatus("Lien envoyé ! Ouvre l’e-mail reçu et appuie sur le lien pour revenir sur EntreElles.");
    } catch (e) { setStatus(e instanceof Error ? e.message : "Impossible d’envoyer le lien."); }
    finally { setBusy(false); }
  }

  async function createProfile() {
    if (!supabase || !user) return;
    if (!code.trim() || pseudo.trim().length < 2 || !adult) {
      setStatus("Ajoute ton code, un pseudonyme de 2 caractères minimum et confirme avoir 18 ans ou plus."); return;
    }
    setBusy(true); setStatus("");
    try {
      const { data, error } = await supabase.rpc("create_profile_with_invite", {
        invite_code: code.trim(), new_pseudonym: pseudo.trim(), new_country: country, new_language: language
      });
      if (error) throw error;
      if (data !== true) throw new Error("Invitation invalide, expirée ou déjà utilisée.");
      setHasProfile(true);
      setStatus("Ton profil est créé. Bienvenue dans EntreElles !");
    } catch (e) { setStatus(e instanceof Error ? e.message : "Une erreur est survenue."); }
    finally { setBusy(false); }
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut(); setHasProfile(false); setStatus("Tu es déconnectée.");
  }

  return <main className="page">
    <header><div className="logo">Entre<span>Elles</span></div><span className="tag">🌍 Communauté internationale</span></header>
    <section className="hero">
      <p className="eyebrow">UNE COMMUNAUTÉ · MILLE HISTOIRES</p>
      <h1>Parce qu’entre femmes,<br/>on se comprend.</h1>
      <p className="intro">Un espace de discussion écrit, bienveillant et ouvert sur le monde.</p>
      <div className="chips"><span>🌸 Pseudonyme</span><span>💬 Messages écrits</span><span>🔐 Sur invitation</span><span>🌐 Multilingue</span></div>
    </section>
    <section className="card">
      {!user ? <>
        <p className="eyebrow">CONNEXION PRIVÉE</p><h2>Retrouve ton espace</h2>
        <p className="help">Ton adresse e-mail reste privée. Les autres membres verront uniquement ton pseudonyme.</p>
        <label>Adresse e-mail privée</label><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="toi@exemple.com" autoComplete="email" />
        <button onClick={sendMagicLink} disabled={busy}>{busy ? "Envoi…" : "Recevoir mon lien de connexion"}</button>
        <p className="privacy">Nous utilisons un lien de connexion envoyé par e-mail. Ne communique jamais ce lien à quelqu’un d’autre.</p>
      </> : hasProfile ? <>
        <p className="eyebrow">TON ESPACE</p><h2>Bienvenue, {pseudo} 🌸</h2>
        <p className="help">Pays : {country} · Langue : {language.toUpperCase()}</p>
        <p className="help">Ton compte est connecté. La messagerie et la mise en relation seront ajoutées après validation complète des règles de sécurité.</p>
        <button className="secondary" onClick={signOut}>Se déconnecter</button>
      </> : <>
        <p className="eyebrow">BIENVENUE</p><h2>Créer ton espace</h2>
        <label>Code d’invitation</label><input value={code} onChange={e=>setCode(e.target.value)} placeholder="Ton code personnel" />
        <label>Pseudonyme</label><input value={pseudo} onChange={e=>setPseudo(e.target.value)} maxLength={24} placeholder="Ex. FleurDeLune" />
        <label>Ton pays</label><select value={country} onChange={e=>setCountry(e.target.value)}>{countries.map(c=><option key={c}>{c}</option>)}</select>
        <label>Langue préférée</label><select value={language} onChange={e=>setLanguage(e.target.value)}><option value="fr">Français</option><option value="en">English</option><option value="es">Español</option><option value="ar">العربية</option><option value="pt">Português</option></select>
        <label className="check"><input type="checkbox" checked={adult} onChange={e=>setAdult(e.target.checked)}/> Je confirme avoir 18 ans ou plus et accepter les règles de respect et de sécurité.</label>
        <button onClick={createProfile} disabled={busy}>{busy ? "Création…" : "Créer mon espace"}</button>
        <button className="secondary" onClick={signOut}>Changer d’adresse e-mail</button>
      </>}
      {status && <p className="status" role="status">{status}</p>}
      <p className="privacy">EntreElles est réservé aux adultes. Le pseudonyme et le code d’invitation ne vérifient pas à eux seuls le genre ou l’âge. Des règles de modération seront nécessaires avant l’ouverture au public.</p>
    </section>
    <footer>EntreElles · Une communauté à l’écoute, partout dans le monde.</footer>
  </main>;
}
