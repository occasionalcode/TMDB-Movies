# Changelog

## [1.3.0] - 2026-12-22

### Added
- Progressive Web App (PWA) support — the app is now installable on Android, iOS, and desktop.
- `vite-plugin-pwa` integrated into the Vite build pipeline with auto-updating service worker (`registerType: autoUpdate`).
- Workbox service worker with runtime caching strategies: NetworkFirst for TMDB API calls (24h cache fallback), CacheFirst for TMDB images (30-day cache).
- Full icon set generated from the app logo: `favicon.ico`, `pwa-64x64.png`, `pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png`, `apple-touch-icon-180x180.png`.
- `manifest.webmanifest` with app name, theme color `#030712`, standalone display mode, and all icon sizes.
- `generate-pwa-assets` npm script for regenerating all PWA icon sizes from `public/logo.svg` via `@vite-pwa/assets-generator`.
- `index.html` updated with `<meta name="theme-color">`, `<meta name="description">`, apple-touch-icon link, and `favicon.ico` link.

### Changed
- Updated app logo to the straw hat icon; re-ran `generate-pwa-assets` to propagate the new logo to all PWA icon sizes and the service worker precache manifest.

## [1.2.0] - 2026-12-22

### Added
- "Discover More" infinite-scroll section below "More Like This" on `MovieInfo` and `TVInfo` detail pages, filtered by the same genres as the current title and lazy-loading additional pages as the user scrolls.
- Floating "Back to Top" button on detail pages — fixed position, visible only when the Discover More section enters the viewport, with smooth scroll and a slide-in CSS transition.
- Ratings (⭐ X.X) added to all card components (`MovieCards`, `TVCards`) displayed below the poster alongside the release year.

### Changed
- Unified all movie and TV card components across carousels, Explore, and Search pages into a consistent format: full-width `aspect-[2/3]` poster with rounded corners, hover scale + play button overlay, and title / year / star rating displayed below the image. Removed the old fixed `w-64` width and absolute-positioned title overlay.
- Replaced `% Match` rating display with `⭐ X.X` star format in `MovieInfo` and `TVInfo` hero sections for consistency.
- "Back to Top" button styled red (`bg-red-500`) with white text; circle on mobile, labeled pill on desktop.
- "Discover More" section header changed to left-aligned, matching the "More Like This" heading style.
- "More Like This" and "Discover More" grids now use 3 columns on mobile (up from 2), stepping to 4 → 5 → 6 on larger screens.
- Hero content on `MovieInfo` and `TVInfo` detail pages is now fully centered on mobile (metadata badges, overview text, and action buttons), left-aligned on `md+`.
- Added `window.scrollTo({ top: 0 })` on every page navigation: movie/TV detail pages, watch pages, Explore, Search, and dashboard routes.
- Fixed TMDB continuous episode numbering bugs in `WatchTVDashboard` — all four episode-index comparisons now use `findIndex` against `episode_number` instead of raw arithmetic, correcting navigation, progress bar percentage, and range pill highlighting for shows like One Piece where episode numbers don't start at 1.
- Fixed infinite scroll prematurely incrementing pages before genre-filtered data had loaded — replaced `IntersectionObserver` with a stable `window` scroll handler using mutable refs (`discoverPageRef`, `discoverReadyRef`, `discoverLoadingRef`) to avoid stale closures entirely.

## [1.1.0] - 2026-05-18

### Added
- Sleek, "Coming Soon" temporary popover tooltips on "Add to List", "Like", and "Dislike" action buttons in `MovieInfo` and `TVInfo` that auto-dismiss after 2 seconds.
- Interactive "Watch" preview section below the main hero in `MovieInfo` with a clickable backdrop thumbnail.
- TV show Play button now explicitly reads "Play S1:E1" to show where the streaming starts.

### Changed
- Complete overhaul of the `MovieInfo` and `TVInfo` detail pages into a premium Netflix-style layout with large immersive backdrops, overlaid gradients, and re-integrated vertical portrait posters.
- Fully responsive layout centering for info pages: centered column on mobile (`< md`), left-aligned side-by-side on tablet (`md+`), and right-aligned supplementary metadata sidebars on desktop.
- Constrained the video player size on laptop devices in both Movie and TV watch dashboards by allocating a fixed sidebar width (`lg:w-80 lg:shrink-0`) and utilizing flexible width for the player column.
- Removed floating close button (`X`) and backdrop volume overlay (`Volume`) from the info headers for a cleaner, unified presentation.

## [1.0.0] - 2026-05-15

### Chore
- Updated CategoryCarousel to be more responsive 

### Added

- Separate Movies and TV Shows sections with dedicated Home, Explore, and Search pages
- TV Home dashboard with a featured show banner and genre-based carousels
- TV Explore page with a genre filter dialog powered by TMDB TV genres
- TV Search page with debounced search input, results count, and pagination
- Universal Search page (`/search`) that searches both Movies and TV Shows simultaneously
- Multi-search results with Movie/TV badges on each result card
- `TVBanner` component for featured TV content
- `TVCategories` component for horizontal TV genre browsing
- Animated mobile sidebar drawer with staggered navigation animations, backdrop blur, icon-labelled links, active route highlighting, and a pinned Browse toggle

### Changed

- Navbar redesigned with Movies and TV section tabs that highlight based on the current route
- Navigation links now dynamically switch based on the active section
- Movies routes moved to `/movies`, `/movies/explore`, and `/movies/search`
- TV routes updated to `/tv`, `/tv/explore`, and `/tv/search`
- Root route (`/`) now redirects to `/movies`
- Search page input now centers vertically when idle and animates to the top when results appear
- Movies/TV section toggle hidden on the search page since search now covers both content types
- Applied a `1440px` max-width constraint across content areas for better readability on large screens
- Hero banners, `MovieInfo`, and `TVInfo` remain full-width for a cinematic layout
- Hero banner updated to use `h-dvh` with a `min-h-[600px]` fallback to prevent collapsing on short screens
- Hero text content aligned within the `1440px` layout grid while preserving full-bleed background images

## [0.2.0] - 2025

### Added

- Responsive navbar with mobile hamburger menu
- Pagination across movie and TV listing pages
- TMDB API data fetching hooks with React Query (stale-while-revalidate, infinite cache)
- TV Shows browsing with `DiscoverTV` component
- TV show detail page with season/episode selector
- TV episode watch page with season dropdown and episode buttons
- Multiple streaming providers (VidsrcCC, VidsrcTO, Embed, VidsrcVIP, Vidjoy)
- HLS streaming support via VideoPlayer component
- Movie genre filter dialog on Explore page
- Search params persisted in the URL for shareable links

### Changed

- Refactored component exports to barrel pattern
- Improved dashboard UI with genre category carousels

## [0.1.0] - 2025

### Added

- Initial TMDB Movies app
- Movie home dashboard with banner and category carousels
- Movie detail page (`/movieInfo/$movieId`)
- Movie watch page (`/watch/$movieId`) with iframe stream providers
- Movie search with debounced input
- Movie explore/discover page
- TanStack Router file-based routing
- TanStack Query for data fetching
- Tailwind CSS styling with dark theme (`#020713` background)
