# Easy ordering (OKU)

Large text, high contrast, and one-tap reorder for CampusEats.

Everything for this feature is in this folder and wired into the app.

## What is included

| File | Purpose |
| --- | --- |
| `EasyOrderingProvider.jsx` | Subscribes to the signed-in user's settings, applies large-text/high-contrast attributes to `<html>`, and saves changes optimistically. |
| `settings.js` | Firestore read/write helpers for `users/{uid}/settings/preferences`. |
| `EasyOrderingSettings.jsx` | Accessible settings card with two labelled switches and save/error feedback. |
| `EasyOrderingPage.jsx` | Route wrapper for the settings card. |
| `ReorderButton.jsx` | One-tap reorder button for an order; adds every quantity to the cart and opens `/cart`. |
| `reorder.js` | Checks the order against the vendor's current menu, uses current prices, and reports unavailable/removed items. |
| `easy-ordering.css` | 125% text scaling, high-contrast overrides, focus outlines, and styles for the new UI. |
| `firestore.rules.snippet` | Reference copy of the owner-only rule (the same block is now in `firestore.rules`). |
| `__tests__/` | 32 Vitest tests covering the service, provider, settings UI, reorder logic, and button. |

## Stored data and privacy

Preferences live at:

```text
users/{uid}/settings/preferences
```

```json
{
  "largeText": false,
  "highContrast": false,
  "updatedAt": "<server timestamp>"
}
```

The document is only subscribed to while that user is signed in. Switching
accounts immediately restores the defaults until the new account's snapshot
arrives, so one user's settings never carry over to another.

The owner-only rule is now in `firestore.rules`:

```rules
match /users/{uid}/settings/{settingId} {
  allow read, write: if isUser(uid);
}
```

Deploy it to your Firebase project before testing:

```bash
firebase deploy --only firestore:rules
```

This allows only the signed-in owner to read or write their settings. Without
the deployed rule, Firestore rejects the reads and writes.

## Integration (already applied)

- `src/App.jsx` imports `EasyOrderingProvider` and `EasyOrderingPage`, wraps the
  routes in the provider inside `AuthProvider`, and adds the protected
  `/settings` route.
- `src/components/Header.jsx` has an **Accessibility** link to `/settings`.
- `src/pages/OrdersPage.jsx` renders `<ReorderButton order={order} />` on every
  order card.
- `firestore.rules` has the owner-only `/users/{uid}/settings/{settingId}` rule.

## Behaviour notes

- **Large text** sets `font-size: 125%` on `<html>` and makes buttons, inputs,
  helper text, and compact labels inherit/use readable sizes too.
- **High contrast** switches to black text on white surfaces, dark green
  controls, stronger borders, clearer disabled/focus states, and higher-contrast
  status/error colours.
- **One-tap reorder** fetches the vendor's current menu first. It re-adds the
  original quantities at today's prices, skips sold-out/removed items, and
  merges into any items already in the cart. If anything was skipped, it stays
  on the page, explains what was skipped, and shows a **View cart** link.
- Writes are queued so rapid switch clicks are saved in order; a failed save
  rolls the switch back to the last confirmed value and shows an error.

## Checks run

```bash
npm run test:run
npx eslint src/features/easy-ordering src/App.jsx src/components/Header.jsx src/pages/OrdersPage.jsx
npm run build
```

All pass: 32 tests for this feature, the changed files lint clean, and the
production build succeeds. Running `npx eslint .` still reports
pre-existing errors in `src/hooks/useVendors.js` and
`src/hooks/useSubscription.js`, which were not changed for this feature.
