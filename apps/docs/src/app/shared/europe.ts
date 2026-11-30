/** European time zones that are not named Europe/…: islands, and cities of Cyprus and Spain. */
const EUROPE_ELSEWHERE = [
  'Africa/Ceuta',
  'America/Cayenne',
  'America/Guadeloupe',
  'America/Marigot',
  'America/Martinique',
  'Arctic/Longyearbyen',
  'Asia/Famagusta',
  'Asia/Nicosia',
  'Atlantic/Azores',
  'Atlantic/Canary',
  'Atlantic/Faroe',
  'Atlantic/Madeira',
  'Atlantic/Reykjavik',
  'Indian/Mayotte',
  'Indian/Reunion',
];

/**
 * Whether to ask first: in Europe, and when the zone is hidden (UTC, GMT, CET…).
 * ponytail: the time zone stands in for the country; a lookup by address would need a server.
 */
export function asksFirst(zone: string): boolean {
  return (
    !zone.includes('/') ||
    /^(Europe|Etc)\//.test(zone) ||
    EUROPE_ELSEWHERE.includes(zone)
  );
}
