// Demo timestamps are generated relative to page load so freshness labels
// stay meaningful. They are clearly labelled as demonstration data in the UI.
export const LOADED_AT = Date.now();
export const ago = (minutes) => new Date(LOADED_AT - minutes * 60_000).toISOString();
