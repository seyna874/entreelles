# EntreElles — version de démarrage 0.2

Cette version remplace le premier kit qui utilisait la connexion anonyme. Elle prépare une connexion par lien e-mail privé et la création du profil avec code d'invitation.

## État
- Connexion par lien magique e-mail via Supabase Auth.
- Profil : pseudonyme, pays, langue, déclaration 18+.
- Validation du code et création du profil via une fonction SQL transactionnelle.
- Interface mobile-first en français.
- Pas encore de messagerie active, traduction, administration ni contrôle fiable du genre/de l'âge. Ne pas ouvrir au public avant les contrôles de sécurité et tests.

## Préparation Supabase
1. Dans Authentication > Providers > Email, laisse Email activé et Confirm email activé.
2. Dans Authentication > URL Configuration, configure Site URL et Redirect URLs avec l'URL de développement ou de déploiement exacte. Pour les tests locaux, ajoute `http://localhost:3000/**` dans Redirect URLs.
3. Dans SQL Editor, exécute `supabase/setup_email_auth.sql` une seule fois.
4. Dans Project Settings > API, utilise Project URL et la clé publishable (ou anon publique historique). Jamais la clé secret/service_role dans le navigateur.

## Variables d'environnement
Copie `.env.example` vers `.env.local` et remplace les valeurs par l'URL et la clé publishable de ton projet Supabase.

## Lancer en développement
Node.js 20+ requis : `npm install`, puis `npm run dev`.

## Invitation de test
Crée une invitation dans SQL Editor avec un code long et unique :

```sql
insert into public.invites (code, max_uses, expires_at)
values ('REMPLACER-PAR-UN-CODE-LONG', 1, now() + interval '30 days');
```

Ne partage pas ce code publiquement.

## Important
- Le lien de connexion e-mail est privé. Les autres membres ne voient que le pseudonyme.
- Une déclaration 18+ ne constitue pas une vérification d'âge.
- Un code d'invitation ne vérifie pas le genre. Prévoir des règles claires, des signalements, blocages et une modération humaine.
- Les conversations/messages existants nécessitent des politiques RLS adaptées. Ne pas lancer publiquement avant audit des permissions et tests avec deux comptes distincts.
- HTTPS est obligatoire en production. Le starter n'implémente pas le chiffrement de bout en bout.
