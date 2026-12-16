# USHA RETAIL — The Grocery Store

A premium, pure-vegetarian Indian grocery shopping website.

## Customer experience
- Browse and search the grocery catalogue without creating an account.
- Add products and quantities to a shopping list.
- Optionally add a preferred brand or product note per item.
- Enter a name and mobile number, then choose home delivery or store pickup.
- Send the completed list to the store's WhatsApp number.
- No displayed product prices and no online payments.

## Store rules
- English-only customer interface.
- Pure vegetarian products only; verify ambiguous frozen products before publishing.
- Do not include Fresh Produce or Kitchen & Household Essentials.
- The WhatsApp destination must be editable in the admin settings.
- Admin product/category management must be protected by secure authentication.

## Technical direction
- Next.js application, deployed through Vercel.
- Managed PostgreSQL database for shared catalogue and orders/lists.
- Secure admin authentication, server-side validation, rate limiting, and backups.
- No browser-only localStorage as the production data store.

## Development status
Initial repository setup. Customer-facing preview comes before production launch. The real store aisle photo and final logo assets must be supplied/confirmed before the homepage is considered complete.
