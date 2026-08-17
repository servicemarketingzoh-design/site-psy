# ThePsychol — Plateforme événementielle

Site vitrine + billetterie + réservation de créneaux + back-office admin pour
**ThePsychol**, conçu comme une plateforme réutilisable multi-événements.
Livré avec le premier événement déjà configuré : **Art'mosphere
Thérapeutique** (1er anniversaire de ThePsychol, samedi 12 septembre 2026,
Cocody Riviera 3 — Cité Alabra, Abidjan).

## Stack

- **Front-end** : Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Back-end** : Next.js Route Handlers + Server Actions
- **Base de données** : PostgreSQL (Supabase) via Prisma ORM
- **Auth admin** : Supabase Auth (email/mot de passe), protégée par middleware
- **Paiement** : CinetPay (Orange Money, MTN MoMo, Moov Money, carte bancaire)
- **E-mails** : Resend, templates HTML aux couleurs de la marque
- **Hébergement** : Vercel (front + API) + Supabase (DB + auth)

## Démarrage

### 1. Prérequis

- Node.js 20+
- Un projet [Supabase](https://supabase.com) (base PostgreSQL + Auth)
- Un compte [CinetPay](https://cinetpay.com) (site marchand)
- Un compte [Resend](https://resend.com) (envoi d'e-mails)

### 2. Installation

```bash
npm install
cp .env.example .env
# renseigner .env avec vos identifiants Supabase / CinetPay / Resend
```

### 3. Base de données

```bash
npx prisma migrate dev --name init
npm run db:seed
```

Le seed insère l'événement **Art'mosphere Thérapeutique**, ses 5
intervenants et ses 5 formules de pass — le site est immédiatement
démontrable et publiable.

### 4. Comptes admin

Le back-office (`/admin`) est protégé par Supabase Auth. Créez au moins un
compte avec le script fourni (nécessite `SUPABASE_SERVICE_ROLE_KEY`) :

```bash
npx tsx scripts/creer-admin.ts "Israël IRIE" israel@yeshcom.ci "MotDePasseSolide!" SUPER_ADMIN
npx tsx scripts/creer-admin.ts "Équipe ThePsychol" equipe@thepsychol.com "MotDePasseSolide!" ADMIN
```

### 5. Lancer le site

```bash
npm run dev
```

- Vitrine : http://localhost:3000
- Événement : http://localhost:3000/evenements/art-mosphere-therapeutique
- Admin : http://localhost:3000/admin/login

## Paiement CinetPay

- L'initialisation se fait côté serveur (`lib/cinetpay.ts`), jamais depuis le
  navigateur (la clé API n'est jamais exposée).
- Le webhook `/api/webhooks/cinetpay` revérifie systématiquement le statut de
  la transaction auprès de CinetPay avant de mettre à jour une inscription —
  il ne fait jamais confiance au seul payload reçu.
- En local, configurez `NEXT_PUBLIC_BASE_URL` avec un tunnel (ngrok, Cloudflare
  Tunnel...) pour que CinetPay puisse atteindre votre webhook.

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

## Sécurité des dépendances

`npm audit` signale des vulnérabilités connues sur `next`/`postcss`/`glob`
dont le correctif complet nécessite Next.js 16 (changement majeur, hors
périmètre "Next.js 14" imposé par la spec). Le projet reste sur le dernier
patch de la branche 14.x (`14.2.35`) ; réévaluez une migration vers Next 15/16
lors d'une prochaine itération.

## Déploiement

1. Déployez sur Vercel, connectez le dépôt.
2. Renseignez les variables d'environnement (voir `.env.example`) dans les
   paramètres du projet Vercel.
3. Exécutez les migrations Prisma contre la base Supabase de production
   (`npx prisma migrate deploy`) puis le seed si besoin.
4. Créez vos comptes admin avec `scripts/creer-admin.ts` en pointant sur les
   variables de production.
