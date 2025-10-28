const TelegramBot = require('node-telegram-bot-api');
const OtakAI = require('./otak');
const fs = require('fs');
const path = require('path');

// Ganti dengan token bot Telegram lu dari @BotFather
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || 'YOUR_BOT_TOKEN_HERE';

// Initialize bot
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Initialize AI Brain
const otak = new OtakAI();

// File untuk save knowledge
const KNOWLEDGE_FILE = path.join(__dirname, 'knowledge.json');

// Load knowledge saat startup
function loadKnowledge() {
  try {
    if (fs.existsSync(KNOWLEDGE_FILE)) {
      const data = JSON.parse(fs.readFileSync(KNOWLEDGE_FILE, 'utf8'));
      otak.importKnowledge(data);
      console.log('✅ Knowledge loaded successfully!');
    }
  } catch (error) {
    console.error('⚠️ Error loading knowledge:', error.message);
  }
}

// Save knowledge secara periodik
function saveKnowledge() {
  try {
    const data = otak.exportKnowledge();
    fs.writeFileSync(KNOWLEDGE_FILE, JSON.stringify(data, null, 2));
    console.log('💾 Knowledge saved!');
  } catch (error) {
    console.error('⚠️ Error saving knowledge:', error.message);
  }
}

// Auto-save setiap 5 menit
setInterval(saveKnowledge, 5 * 60 * 1000);

// Load knowledge saat startup
loadKnowledge();

console.log('🤖 Bot Telegram AI Starting...');

// Command: /start
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const welcomeMessage = `
🤖 *Halo! Gw AI Bot yang bisa belajar!*

Gw bisa:
✅ Belajar dari percakapan kita
✅ Cari informasi dari internet (Google, DuckDuckGo, dll)
✅ Inget apa yang lu ajarin ke gw
✅ Makin pinter seiring waktu

*Commands:*
/start - Mulai bot
/stats - Lihat statistik AI
/help - Bantuan
/reset - Reset memory (admin only)

Langsung aja chat gw, gw akan belajar dari lu! 🚀
  `;
  
  bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown' });
});

// Command: /help
bot.onText(/\/help/, (msg) => {
  const chatId = msg.chat.id;
  const helpMessage = `
📚 *Cara Pakai Bot AI:*

1️⃣ Tanya apa aja, gw akan cari jawabannya
2️⃣ Gw belajar dari setiap percakapan
3️⃣ Makin sering chat, makin pinter gw

*Contoh Pertanyaan:*
- "Apa itu JavaScript?"
- "Siapa presiden Indonesia?"
- "Bagaimana cara membuat bot Telegram?"
- "Kenapa langit biru?"

Gw akan cari di internet dan belajar dari jawaban yang gw kasih! 🧠
  `;
  
  bot.sendMessage(chatId, helpMessage, { parse_mode: 'Markdown' });
});

// Command: /stats
bot.onText(/\/stats/, (msg) => {
  const chatId = msg.chat.id;
  const stats = otak.getStats();
  
  const statsMessage = `
📊 *Statistik AI Brain:*

🧠 Total Interaksi: ${stats.totalInteractions}
📚 Knowledge Base: ${stats.knowledgeBase} items
💾 Memory Size: ${stats.memorySize} keywords
👥 Unique Users: ${stats.uniqueUsers}

Gw terus belajar dan berkembang! 🚀
  `;
  
  bot.sendMessage(chatId, statsMessage, { parse_mode: 'Markdown' });
});

// Command: /reset (admin only - optional)
bot.onText(/\/reset/, (msg) => {
  const chatId = msg.chat.id;
  const userId = msg.from.id;
  
  // Ganti dengan user ID admin lu
  const ADMIN_ID = 123456789; // Ganti dengan ID Telegram lu
  
  if (userId === ADMIN_ID) {
    // Reset knowledge
    if (fs.existsSync(KNOWLEDGE_FILE)) {
      fs.unlinkSync(KNOWLEDGE_FILE);
    }
    
    bot.sendMessage(chatId, '🔄 Memory AI telah direset!');
  } else {
    bot.sendMessage(chatId, '❌ Lu bukan admin!');
  }
});

// Handle semua pesan text
bot.on('message', async (msg) => {
  // Skip jika command
  if (msg.text && msg.text.startsWith('/')) {
    return;
  }

  const chatId = msg.chat.id;
  const userId = msg.from.id;
  const message = msg.text;

  if (!message) return;

  try {
    // Kirim typing action
    bot.sendChatAction(chatId, 'typing');

    console.log(`📨 Message from ${msg.from.first_name} (${userId}): ${message}`);

    // Generate response menggunakan AI
    const response = await otak.generateResponse(message, userId);

    // Kirim response
    await bot.sendMessage(chatId, response);

    // Belajar dari interaksi ini
    otak.belajarDariUser(userId, message, response);

    console.log(`✅ Response sent: ${response.substring(0, 50)}...`);

  } catch (error) {
    console.error('❌ Error handling message:', error);
    bot.sendMessage(chatId, '⚠️ Maaf, ada error. Coba lagi ya!');
  }
});

// Handle errors
bot.on('polling_error', (error) => {
  console.error('❌ Polling error:', error.message);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down...');
  saveKnowledge();
  bot.stopPolling();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down...');
  saveKnowledge();
  bot.stopPolling();
  process.exit(0);
});

console.log('✅ Bot is running! Waiting for messages...');
console.log('💡 Press Ctrl+C to stop the bot');
