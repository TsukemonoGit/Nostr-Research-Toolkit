import fs from 'fs';
import { formatTime } from './lib/utils.js';

// Configuration
const CONFIG = {
  dataFile: 'events.json',
  outputFile: 'search_results.json',
  keywords: process.argv.slice(2), // Take keywords from command line
};

if (CONFIG.keywords.length === 0) {
  console.log('Usage: node search.js <keyword1> <keyword2> ...');
  process.exit(1);
}

console.log(`Searching for: ${CONFIG.keywords.join(', ')}`);

const events = JSON.parse(fs.readFileSync(CONFIG.dataFile, 'utf8'));

const results = events.filter(e => {
  const content = e.content.toLowerCase();
  return CONFIG.keywords.some(kw => content.includes(kw.toLowerCase()));
});

results.sort((a, b) => b.created_at - a.created_at);

const output = results.map(e => ({
  id: e.id,
  created_at: formatTime(e.created_at),
  pubkey: e.pubkey.substring(0, 8),
  content: e.content,
  tags: e.tags
}));

fs.writeFileSync(CONFIG.outputFile, JSON.stringify(output, null, 2));
console.log(`Found ${results.length} events. Results saved to ${CONFIG.outputFile}`);
