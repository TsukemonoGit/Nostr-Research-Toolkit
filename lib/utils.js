import { nip19 } from 'nostr-tools';

/**
 * Encodes an event ID as a nostr:nevent link with relay information.
 * @param {string} id - Hex event ID
 * @param {string[]} relays - Array of relay URLs
 * @returns {string} - nostr:nevent...
 */
export function toNevent(id, relays) {
  return 'nostr:' + nip19.neventEncode({ id, relays });
}

/**
 * Formats a Unix timestamp into a local string.
 * @param {number} created_at - Unix timestamp
 * @returns {string} - Formatted date string
 */
export function formatTime(created_at) {
  return new Date(created_at * 1000).toLocaleString();
}
