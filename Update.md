# WinterShield update - 19 December 2026

## Completed

- Added live Open-Meteo weather and CAMS air-quality services for browser-selected locations.
- Added 25 km bounding-box fetching for current conditions, hourly trends, AQI history, visibility, and map overlays.
- Added precise place search using Open-Meteo geocoding.
- Added a five-place location watchlist with live conditions and alerts inside each boundary.
- Added a structured OpenStreetMap NGO/support database with nearest-service matching for emergency alerts.
- Added a shared alert-to-request-to-NGO resolver used across compact alert lists, the full Alerts page, and ColdSOS request cards.
- Added local backend endpoints for `/weather`, `/places`, `/ngos`, and `/health`.
- Added AWS SAM routes for weather and place search.
- Connected live values across Overview, FogSOS, AirGuard, AgriFog, ColdSOS, Alerts, and Settings.
- Removed profile/account UI and account-related fields.
- Removed the map's empty-marker overlay and cleaned the Overview section order.
- Updated source labels so live model data and demonstration data are clearly distinguished.
- Added a branded WinterShield loading screen featuring an animated logo, loading indicator, and project tagline.
- Created a reusable WinterShield logo asset and integrated it into the application sidebar.
- Updated the application favicon to maintain consistent WinterShield branding.


## Validation

- Frontend production build passed.
- Backend JavaScript syntax checks passed.
- Browser route checks passed for Overview, FogSOS, AgriFog, AirGuard, ColdSOS, Alerts, and Settings.
- Live weather/AQI endpoint returned 336 hourly weather points and 336 hourly AQI points.
- Place search, watchlist add flow, NGO lookup, and alert-boundary matching passed.
- Emergency alert NGO support passed on Overview, Alerts, and ColdSOS.
- Git diff whitespace check passed.
- Frontend production build passed after the branding updates.
- Loading screen, sidebar logo, and favicon verified in the browser.
