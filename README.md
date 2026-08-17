# ThePsychol — Plateforme événementielle

Site vitrine + billetterie + réservation de créneaux + back-office admin pour
**ThePsychol**, conçu comme une plateforme réutilisable multi-événements.
Livré avec le premier événement déjà configuré : **Art'mosphere
Thérapeutique** (1er anniversaire de ThePsychol, samedi 12 septembre 2026,
Cocody Riviera 3 — Cité Alabra, Abidjan).

## Stack

- **Front-end** : Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Back-end** : Next.js Route Handlers + Server Actions
- **Base de données** : PostgreSQL ([Neon](https://neon.tech) recommandé — gratuit, inscription simple, aucune vérification d'identité requise) via Prisma ORM
- **Auth admin** : connexion "maison" (e-mail + mot de passe haché avec bcrypt, session signée en cookie httpOnly) — aucun service externe requis
- **Paiement** : **manuel**. Le participant paie par mobile money (Orange Money, MTN MoMo, Moov Money) ou Wave directement vers votre numéro, puis le signale sur le site ; l'admin vérifie et valide à la main. Aucune passerelle de paiement (pas d'inscription marchand à faire, pas de KYC).
- **E-mails** : Resend, templates HTML aux couleurs de la marque
- **Hébergement** : Vercel (front + API) + Neon (DB)

> Pourquoi pas Supabase/CinetPay ? Ce sont d'excellentes options si leur
> inscription se passe bien pour vous, mais ce projet a été adapté pour
> fonctionner **sans elles** (problèmes d'inscription rencontrés). Rien
> n'empêche de les réintroduire plus tard si besoin — voir la section
> "Réintroduire une passerelle de paiement" plus bas.

## Démarrage

### 1. Prérequis

- Node.js 20+
- Un compte [Neon](https://neon.tech) (base PostgreSQL gratuite)
- Un compte [Resend](https://resend.com) (envoi d'e-mails)

### 2. Créer la base de données (Neon)

1. Allez sur [neon.tech](https://neon.tech) → **Sign up** (connexion possible avec un compte Google ou GitHub, aucun document d'identité demandé).
2. **Create a project** → donnez-lui un nom (ex. `thepsychol-events`) → choisissez une région proche (Europe recommandé).
3. Sur le tableau de bord du projet, onglet **Connection string** :
   - copiez la chaîne **"Pooled connection"** → c'est votre `DATABASE_URL`
   - cochez/décochez l'option pooling pour obtenir la **"Direct connection"** → c'est votre `DIRECT_URL`
   - les deux ressemblent à `postgresql://user:password@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require` (le pooled a en plus `-pooler` dans le nom d'hôte).

### 3. Installation

```bash
npm install
cp .env.example .env
```

Renseignez dans `.env` :
- `DATABASE_URL` et `DIRECT_URL` (étape précédente)
- `SESSION_SECRET` : générez une valeur aléatoire avec `openssl rand -base64 48`
- `RESEND_API_KEY` et `EMAIL_FROM` (créez une clé API sur [resend.com](https://resend.com))
- `NEXT_PUBLIC_BASE_URL` (laissez `http://localhost:3000` en local)

### 4. Base de données

```bash
npx prisma migrate dev --name init
npm run db:seed
```

Le seed insère l'événement **Art'mosphere Thérapeutique**, ses 5
intervenants et ses 5 formules de pass — le site est immédiatement
démontrable et publiable.

### 5. Comptes admin

Le back-office (`/admin`) est protégé par une connexion maison (pas de
service externe). Créez au moins un compte avec le script fourni :

```bash
npx tsx scripts/creer-admin.ts "Israël IRIE" israel@yeshcom.ci "MotDePasseSolide!" SUPER_ADMIN
npx tsx scripts/creer-admin.ts "Équipe ThePsychol" equipe@thepsychol.com "MotDePasseSolide!" ADMIN
```

Le mot de passe doit faire au moins 8 caractères. Vous pouvez relancer la
commande à tout moment avec un nouveau mot de passe pour le réinitialiser
(le script fait un upsert par e-mail).

### 6. Lancer le site

```bash
npm run dev
```

- Vitrine : http://localhost:3000
- Événement : http://localhost:3000/evenements/art-mosphere-therapeutique
- Admin : http://localhost:3000/admin/login

## Paiement — parcours manuel, étape par étape

1. Le participant remplit le formulaire d'inscription (`/evenements/[slug]/inscription`) → une inscription est créée en base avec le statut `EN_ATTENTE_PAIEMENT`, et reçoit un e-mail avec le lien vers la page de paiement.
2. Sur `/evenements/[slug]/paiement?reference=...`, le site affiche :
   - le montant exact à payer,
   - le numéro à créditer via Orange Money / MTN MoMo / Moov Money / Wave (repris du champ `contacts.telephone_whatsapp` de l'événement, modifiable dans `/admin/evenements`),
   - un formulaire pour indiquer le moyen utilisé et, si possible, la référence de la transaction.
3. Le participant clique sur **« J'ai effectué le paiement »** → l'inscription passe à `PAYE_A_VALIDER`, un e-mail confirme la bonne réception de la déclaration.
4. **Vous vérifiez manuellement** (relevé Orange Money/MoMo/Moov/Wave, ou capture d'écran envoyée par WhatsApp) que l'argent est bien arrivé.
5. Depuis `/admin/inscriptions`, filtrez sur "Payé — à valider" :
   - **Valider** → l'inscription passe à `CONFIRME`, un créneau peut être attribué au passage, un e-mail de confirmation définitive part automatiquement.
   - **Refuser** (motif obligatoire) → l'inscription passe à `REFUSE`, un e-mail explique le motif.

Aucune clé API, aucun compte marchand, aucune vérification d'identité côté
plateforme de paiement n'est nécessaire pour ce parcours.

### Réintroduire une passerelle de paiement (optionnel, plus tard)

Si vous parvenez à ouvrir un compte CinetPay (ou PayDunya/Flutterwave/Wave
Business) par la suite, l'architecture s'y prête : il suffit de recréer un
`lib/<passerelle>.ts` (initialisation + vérification de transaction), une
route `/api/webhooks/<passerelle>` qui met à jour `Paiement`/`Inscription`,
et de remplacer le composant `components/DeclarationPaiement.tsx` par un
bouton de redirection vers la passerelle — le reste du parcours (statuts,
e-mails, admin) ne change pas.

## Réservation de créneaux

Deux modes cohabitent, activables par événement (`Evenement.modeCreneaux`) :

- **`MANUEL`** (activé pour Art'mosphere Thérapeutique) : le participant est
  simplement enregistré comme demandeur d'écoute ou de consultation ; l'admin
  attribue le créneau depuis `/admin/inscriptions` au moment de la validation.
- **`LIBRE_SERVICE`** : le code est prêt (modèle `Creneau`, capacité,
  décrémentation des places) pour un calendrier en self-service où le
  participant choisit directement son horaire. Activez-le en changeant le
  mode sur l'événement depuis `/admin/evenements/[id]` — le verrouillage
  temporaire de créneau (15 min) et le calendrier public restent à finaliser
  côté UI pour ce mode.

## Rappels J-2

Un job (`/api/cron/rappels`, protégé par `CRON_SECRET`) envoie un rappel aux
inscriptions confirmées des événements ayant lieu dans 2 jours. Il est
déclenché quotidiennement via `vercel.json` (cron Vercel).

## Charte graphique

- Vert forêt `#1B4332` → `#2D6A4F` (dégradés de fond)
- Or/jaune `#D4A017` → `#F1C40F` (accents, tarifs, CTA)
- Les textures/confettis sont générés en CSS (pas d'import des visuels
  d'affiche originaux, pour des raisons de droits).

## Déploiement

1. Déployez sur Vercel, connectez le dépôt.
2. Renseignez les variables d'environnement (voir `.env.example`) dans les
   paramètres du projet Vercel — utilisez la base Neon de production (créez
   un second projet Neon, ou une branche Neon dédiée à la prod).
3. Exécutez les migrations Prisma contre la base de production
   (`npx prisma migrate deploy`) puis le seed si besoin.
4. Créez vos comptes admin avec `scripts/creer-admin.ts` en pointant sur les
   variables de production (`DATABASE_URL` de prod dans votre `.env` local
   le temps de lancer la commande, ou exécutez-la depuis un shell Vercel).

## Sécurité des dépendances

`npm audit` signale des vulnérabilités connues sur `next`/`postcss`/`glob`
dont le correctif complet nécessite Next.js 16 (changement majeur, hors
périmètre "Next.js 14" imposé par la spec). Le projet reste sur le dernier
patch de la branche 14.x (`14.2.35`) ; réévaluez une migration vers Next 15/16
lors d'une prochaine itération.
