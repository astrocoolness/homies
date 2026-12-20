# Changelog

## [Unreleased] - 2026-12-20

### Added — Modular Homies² Social Layer (`src/features/social/`)
Preserves 100% of original `astrocoolness/homies` pet-sim mechanics (photo upload/minting, stage sprites, idle animations, `k+32hex` shelf codes, Supabase shelf sync, room reels) while adding modular one-file-per-feature social capabilities on a separate branch/preview address:

- `src/features/social/types.ts`: Typed data model aligned with `homies2` (`SocialProfile`, `FriendConnection`, `SocialThread`, `SocialMessage`, `WallComment`, `HomieClaim`, `ProfileLink`, `ProfileThemeId`).
- `src/features/social/storage.ts`: Shelf-scoped persistence keyed to the active `k+32hex` `keeperId` with graceful local demo fallback when private Supabase env vars are absent.
- `src/features/social/store.ts`: Zustand `useSocial` store managing friends, Messenger threads, MySpace customization, Top Friends, guestbook wall, Homie claims, and pet-reaction events.
- `src/features/social/FriendsPanel.tsx`: Friend connections, pending requests, add-by-handle or `k+32hex` shelf code, 1-tap shelf invite copy, and live Visit Wave trigger.
- `src/features/social/MessengerPanel.tsx`: Messenger-style `# The Block` group chat + 1-on-1 DMs with 1-tap active Homie mood-card sharing.
- `src/features/social/MySpaceProfile.tsx`: Customizable MySpace-style profile with 4 themes (`Warm Cream`, `Midnight Vinyl`, `Carytown Neon`, `CRT Mint`), inline bio/status/song/links editor, Live Shelf Showcase, Top Friends, and Guestbook Wall.
- `src/features/social/ClaimHomiePanel.tsx`: 1-tap Homie Claim UX linking any hatched shelf Homie (builtin or custom photo-minted) to a deterministic `CLAIM-XXXXXXXX` social avatar identity.
- `src/features/social/SocialShell.tsx`: Non-intrusive 4-tab social workspace switched via the header `Stage | Social` pill toggle.
- `src/features/social/storage.test.ts`: Unit tests for `k+32hex` validation, handle normalization, deterministic claim codes, and shelf-scoped state seeding.

### Improved — Stage, Photo & Shelf Polish
- **Interactive pet reaction (`HomiesApp.tsx`, `styles.css`)**: Active Homie performs a celebratory `homie-visit-hop` bounce and speech callout on Stage after social waves, new friends, wall notes, or claims (respecting `prefers-reduced-motion`).
- **Shelf resilience (`SettingsSheet.tsx`)**: Added JSON backup download, live `k+32hex` format validation, and automatic social-profile re-hydration when switching shelves.
- **Photo flow (`SettingsSheet.tsx`)**: Added drag-and-drop support and ready-to-mint status copy while preserving `fitPhoto` and `mintHomie`.
