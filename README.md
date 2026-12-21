# Mannsafar

An editorial therapist portfolio built with Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, and Prisma.

## Local setup

1. Install dependencies with `npm install`.
2. Create a PostgreSQL database and copy `.env.example` to `.env`.
3. Set `DATABASE_URL` to the database connection string, then choose a valid `ADMIN_EMAIL` and an `ADMIN_PASSWORD` of at least 16 characters.
4. Apply the checked-in migrations and create the initial admin/content records:

   ```bash
   npm run db:deploy
   npm run db:seed
   ```

5. Start the website with `npm run dev`, then sign in at `/admin/login`.

The seed adds starter website copy, services, journal entries, and FAQs. It does not invent therapist credentials or testimonials. It is safe to rerun: existing content and an existing administrator password are not overwritten. To create a database migration while developing, use `npm run db:migrate -- --name describe_the_change`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection used by Prisma |
| `ADMIN_EMAIL` | For initial seed | Email for the first admin account |
| `ADMIN_PASSWORD` | For initial seed | Initial password; at least 16 characters |
| `CLOUDINARY_CLOUD_NAME` | No | Enables image uploads when set with the API key and secret |
| `CLOUDINARY_API_KEY` | No | Cloudinary upload credentials |
| `CLOUDINARY_API_SECRET` | No | Cloudinary upload credentials; keep secret |

Image uploads remain disabled unless all three Cloudinary variables are configured. Never expose the API secret to browser code.

## Database-backed content and administration

Public content is read from PostgreSQL; update it in the admin area rather than editing runtime content arrays. The database contains administrator/session records, therapist profile and qualifications, services, blog posts/categories, testimonials and consent status, contact messages, site settings, public page content, FAQs, and availability rules/exceptions.

Admin CRUD APIs and pages require an authenticated administrator session. Contact form submissions are validated and saved as private database messages; the site does not send email notifications. Use `npm run db:studio` to inspect the database locally.

## Public routes

- `/` — Home
- `/about` — About
- `/services` and `/services/[slug]` — Services and service details
- `/booking` — Booking preview
- `/blog` and `/blog/[slug]` — Journal and articles
- `/testimonials` — Client reflections
- `/contact` — Contact form
- `/privacy` — Privacy policy
- `/terms` — Terms and conditions

Public routes live in `src/app/(public)/`; shared page sections are in `src/components/`. The protected dashboard is at `/admin`.

## Booking and production readiness

The booking interface is illustrative only: sample dates and time slots are not live availability, and no appointment is submitted or reserved. There is no Google Calendar or payment integration. Review the seeded legal copy, contact retention practices, therapist profile, and all public content for your practice and jurisdiction before launch.

The Mannsafar portrait and campaign images are prepared from the supplied source images and served from `public/images/portraits/` and `public/images/campaigns/`. Original Instagram screenshots are kept outside the public asset directory.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```
