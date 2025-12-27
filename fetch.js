import { SimplePool } from 'nostr-tools';
import fs from 'fs';
import { WebSocket } from 'ws';

global.WebSocket = WebSocket;

// Load Configuration
const loadConfig = () => {
  let config = { relays: ['wss://yabu.me', 'wss://relay-jp.nostr.wirednet.jp'] };
  try {
    if (fs.existsSync('config.json')) {
      const fileData = JSON.parse(fs.readFileSync('config.json', 'utf8'));
      if (fileData.relays) config.relays = fileData.relays;
    }
  } catch (err) {
    console.warn('Warning: error reading config.json, using defaults.');
  }
  return config;
};

const defaultConfig = loadConfig();

// Argument Parsing
const args = process.argv.slice(2);
let hoursToFetch = 24;
let relays = defaultConfig.relays;

if (args.length > 0) {
  if (!isNaN(parseInt(args[0]))) {
    hoursToFetch = parseInt(args[0]);
    // Check if subsequent args are relays
    if (args.length > 1 && args[1].startsWith('wss://')) {
      relays = args.slice(1);
    }
  } else if (args[0].startsWith('wss://')) {
    relays = args;
  }
}

const CONFIG = {
  relays: relays,
  hoursToFetch: hoursToFetch,
  outputFile: 'events.json',
};

console.log(`Config: Fetching ${CONFIG.hoursToFetch} hours from ${CONFIG.relays.join(', ')}`);

const pool = new SimplePool();
const now = Math.floor(Date.now() / 1000);

async function run() {
  const allEvents = new Map();
  
  for (let i = 0; i < CONFIG.hoursToFetch; i++) {
    const until = now - (i * 60 * 60);
    const since = now - ((i + 1) * 60 * 60);
    
    console.log(`Fetching chunk ${i + 1}/${CONFIG.hoursToFetch}: ${new Date(since * 1000).toLocaleString()} to ${new Date(until * 1000).toLocaleString()}...`);
    
    try {
      const events = await pool.querySync(CONFIG.relays, {
        kinds: [1],
        since: since,
        until: until
      });
      
      console.log(`  Received ${events.length} events.`);
      events.forEach(e => allEvents.set(e.id, e));
    } catch (err) {
      console.error(`  Error in chunk ${i + 1}:`, err);
    }
  }

  const uniqueEvents = Array.from(allEvents.values());
  console.log(`Total unique events collected: ${uniqueEvents.length}`);

  fs.writeFileSync(CONFIG.outputFile, JSON.stringify(uniqueEvents, null, 2));
  console.log(`Saved to ${CONFIG.outputFile}`);
  
  pool.close(CONFIG.relays);
  process.exit(0);
}

run();

setTimeout(() => {
    console.log("Global timeout reached, exiting...");
    process.exit(1);
}, 600000); // 10 minutes
