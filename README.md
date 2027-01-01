# s2-team-sees · Section 2 · Group 11
Live: https://s2-team-sees.web.app
| Matric | Role | Shop | Feature | Branch | Folder |
|---|---|---|---|---|---|
| 2413411 | Setup lead | The View | Allergens and halal info | allergens-and-halal | src/features/allergens-and-halal |
| 2417645 | Member | Leblanc | Easy Ordering | feature-easy-ordering | src/features/easy-ordering |
| 2415599 | Member | Kafe Mahallah Zubair | Opening hours and sold out | feature-opening-hours | src/features/opening-hours |
| 2410589 | Member | Kedai Makan Pantai Timur | Favourites | feature-favourites | src/features/favourites |
| 2415665 | Member | Panda | Rating and Review | rating-review | src/features/rating_review |

## Offline behaviour (v1.1)

| What | Handled by | Strategy / behaviour | Owner |
| --- | --- | --- | --- |
| App shell (HTML, JS, CSS, icons) | Precache | Precache | Setup lead |
| Page URLs (/shop/:id, /orders) | navigateFallback | index.html | Setup lead |
| /__/auth/ (Google sign-in) | Denylist | Network only | Setup lead |
| Menu photos | menu-images | CacheFirst | Setup lead |
| Firestore data | Firestore cache | Cached reads, queued writes | Setup lead |
| Allergens & halal data | allergens-data | StaleWhileRevalidate | 2413411 |
| Allergens & halal screen | Firestore cache | Saved copy, offline notes | 2413411
| Opening hours and sold out data | opening-hours-data | StaleWhileRevalidate for /data/opening-hours.json | 2415599 |
| Opening hours and sold out screen | Firestore cache | Saved hours and availability, queued vendor edits with Waiting to send, online checkout only | 2415599 |
