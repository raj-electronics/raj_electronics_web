# Raj Electronics

A responsive product catalogue for a physical electronics shop. Visitors can browse products, filter by category, search, and enquire by phone or WhatsApp. There are no prices, cart, checkout, or ordering flows. Administrators use Supabase Auth and database authorization to manage products, categories, images, and shop settings.

## Run locally

1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set the Supabase project URL and publishable/anon key.
4. Run `npm run dev` and open the local URL Vite prints.
5. Run `npm run typecheck` and `npm run build` to check the app and make a production bundle.

The public catalogue can render its empty state without Supabase configuration. Admin operations require a configured Supabase project.

## Supabase setup

1. Create an account at [supabase.com](https://supabase.com), then create a project and choose a database password/region.
2. In project settings, copy the Project URL and the publishable key (or legacy `anon` key). Set them as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`. These browser values are public by design; never use a service-role or secret key here.
3. Open **SQL Editor** in the Supabase dashboard, paste and run `supabase/migrations/202612180001_initial_schema.sql`. It creates tables, indexes, RLS rules, the image bucket, and Storage policies.
4. In **Authentication → Users**, add an administrator with email/password. Public sign-up is not implemented. Copy that user's UUID.
5. In SQL Editor, authorize the user with `insert into public.admin_users(user_id) values ('AUTH-USER-UUID');` replacing the sample string with the UUID. Only a trusted project owner should run this statement. Add more administrator IDs with the same owner-controlled procedure.
6. Check **Authentication → Providers** and disable the Email provider's public sign-ups if enabled. Administrators created in the dashboard still use email/password sign-in.
7. The migration creates a public `product-images` bucket, limits uploads to 5 MB and JPEG, PNG, WebP, or SVG. Public users can read images; only authorized admins can upload, update, or delete them. Product form validation allows JPEG/PNG/WebP; shop logos additionally allow SVG.
8. Add at least one category in `/admin/categories`, then create products. A published product must have an image. Shop settings contain no fabricated phone, address, or Maps URL; fill them in before relying on those contact links.

RLS is the security boundary. The admin UI also checks the current session, but the database checks `admin_users` for every privileged operation. No public policy allows a visitor to add an admin ID. `is_admin()` uses a fixed empty `search_path`, is SECURITY DEFINER to avoid RLS recursion, and is executable by client roles only as a read check.

## Netlify deployment

1. Create a GitHub repository and push this source tree.
2. In Netlify, choose **Add new site → Import an existing project** and connect the repository.
3. Use build command `npm run build` and publish directory `dist` (also defined in `netlify.toml`).
4. In Netlify site environment variables, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the same values used locally. Trigger a deploy after setting them.
5. Test the generated Netlify subdomain: browse products, refresh nested routes, sign into `/admin/login`, and verify edits as an administrator. Later GitHub pushes deploy automatically.

Do not add the Supabase service-role key to Netlify frontend variables. If using Supabase Auth redirect allow-lists, include the deployed Netlify site URL and any production custom domain.

## Routes and features

- `/` public home, featured collection, about, and contact sections.
- `/products` searchable, category-filtered public catalogue and accessible product detail dialog.
- `/contact` contact entry point.
- `/admin/login` private email/password login.
- `/admin` overview; `/admin/products`, `/admin/categories`, `/admin/settings` for management.
- `/admin/products/new` and `/admin/products/:id` for product creation/editing.

The Netlify SPA rewrite supports route refreshes. `robots.txt` excludes `/admin`. Replace the relative URLs in `public/sitemap.xml` with the final canonical HTTPS domain before production indexing.

## Notes

- Product descriptions support line breaks. No price, quantity, or commerce fields exist.
- Image files are stored in the public bucket. Product rows hold the storage object path.
- A category cannot be deleted while products reference it (`ON DELETE RESTRICT` and an admin UI explanation).
- Admin route rendering waits for a Supabase session, and all data writes remain enforced by RLS. Keep the admin authorization table and SQL editor access limited to trusted project owners.
- No product sample data or real shop contact information is included.
