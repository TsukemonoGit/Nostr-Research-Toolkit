import fs from 'fs';

const inputFile = process.argv[2] || 'search_results.json';
const outputFile = 'ai_prompt.txt';

if (!fs.existsSync(inputFile)) {
  console.error(`Error: ${inputFile} not found.`);
  process.exit(1);
}

const events = JSON.parse(fs.readFileSync(inputFile, 'utf8'));

let prompt = "以下のNostrの投稿ログを要約し、主要なトピック、ユニークなエピソード、議論の流れを整理してください。引用には 'nostr:nevent...' 形式を使用してください。\n\n";

events.forEach((e, i) => {
  prompt += `---
[${i + 1}] 時刻: ${e.created_at}
ユーザーID: ${e.pubkey}
イベントID: ${e.id}
内容:
${e.content}
--- \n\n`;
});

fs.writeFileSync(outputFile, prompt);
console.log(`AI prompt generated in ${outputFile} using ${events.length} events.`);
