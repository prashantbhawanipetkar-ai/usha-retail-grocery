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
- Only products explicitly verified as pure vegetarian may be published.
- Ambiguous products must remain unpublished until the store confirms their ingredients.
- Do not include Fresh Produce or Kitchen & Household Essentials.
- The WhatsApp destination must be editable in admin settings, not embedded in page code.
- Admin product/category management must be protected by secure authentication.

## Technical direction
- Next.js application, deployed through Vercel.
- PostgreSQL data model managed with Prisma.
- Shared catalogue, store settings, admin accounts, and shopping-list records.
- Catalogue API returns only active categories and active products marked vegetarian-verified.
- Server-side validation, rate limiting, and backups are required before production launch.
- No browser-only localStorage as the production data store.

## Development status
- Initial customer-facing preview exists, but currently uses illustrative sample products.
- PostgreSQL schema, initial database migration, and read-only vegetarian-verified catalogue API have been added.
- Database is not connected yet; no live catalogue has been imported.
- Admin authentication/dashboard, shopping-list persistence, WhatsApp settings, and full catalogue import remain to be implemented.
- The real store aisle photo can be added later; it does not block development.
- Preview must be reviewed by the store owner before production launch.
