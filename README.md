# Telegram AI Bot 🤖

Bot Telegram AI yang bisa belajar dari internet dan chat user!

## Features ✨

- 🧠 **AI yang Belajar**: Belajar dari setiap percakapan dengan user
- 🔍 **Web Scraping**: Cari informasi dari Google, DuckDuckGo, dan sumber lainnya
- 💾 **Persistent Memory**: Simpan knowledge dan bisa load lagi
- 📊 **Statistics**: Lihat berapa banyak yang sudah dipelajari
- 🚀 **Auto-Learning**: Makin sering dipakai, makin pinter

## File Structure 📁

- `index.js` - Bot Telegram utama (handle messages, commands)
- `otak.js` - AI Brain (learning, web scraping, memory management)
- `package.json` - Dependencies
- `knowledge.json` - Auto-generated file untuk simpan knowledge

## Setup 🛠️

1. **Install dependencies:**
```bash
npm install
```

2. **Buat bot di Telegram:**
   - Chat dengan [@BotFather](https://t.me/BotFather)
   - Ketik `/newbot` dan ikuti instruksi
   - Copy token yang dikasih

3. **Setup environment:**
   - Copy `.env.example` ke `.env`
   - Paste token bot lu ke `TELEGRAM_BOT_TOKEN`

4. **Jalankan bot:**
```bash
npm start
```

## Commands 📝

- `/start` - Mulai bot
- `/help` - Lihat bantuan
- `/stats` - Lihat statistik AI
- `/reset` - Reset memory (admin only)

## Cara Kerja 🔧

### index.js
- Handle semua message dari Telegram
- Kirim message ke `otak.js` untuk diproses
- Save knowledge secara otomatis setiap 5 menit
- Load knowledge saat startup

### otak.js
- **Learning dari User**: Simpan pattern percakapan dan keywords
- **Web Scraping**: Cari info dari DuckDuckGo (bisa ditambah source lain)
- **Memory Management**: Simpan dan retrieve knowledge
- **Smart Response**: Generate jawaban berdasarkan context

## Cara AI Belajar 🎓

1. **Dari Chat User**: 
   - Extract keywords dari pertanyaan
   - Simpan pattern pertanyaan-jawaban
   - Build memory map untuk quick retrieval

2. **Dari Internet**:
   - Scrape hasil pencarian dari search engines
   - Extract title dan snippet
   - Simpan ke knowledge base

3. **Memory System**:
   - Keyword-based indexing
   - Relevance scoring
   - Auto-cleanup untuk prevent memory overflow

## Customization 🎨

### Tambah Search Engine:
Edit `otak.js`, tambah di array `searchEngines`:
```javascript
this.searchEngines = [
  { name: 'Google', url: 'https://www.google.com/search?q=' },
  { name: 'DuckDuckGo', url: 'https://html.duckduckgo.com/html/?q=' },
  // Tambah di sini
];
```

### Ubah Personality:
Edit `defaultResponses` di `otak.js`:
```javascript
const defaultResponses = [
  'Response 1',
  'Response 2',
  // Tambah response lu
];
```

## Tips 💡

- Bot akan makin pinter seiring waktu
- Knowledge disimpan di `knowledge.json`
- Backup file `knowledge.json` secara berkala
- Untuk production, gunakan database (MongoDB, PostgreSQL, dll)

## Troubleshooting 🔧

**Bot tidak response:**
- Check token bot sudah benar
- Pastikan internet connection stabil
- Check console untuk error messages

**Web scraping gagal:**
- Beberapa website block scraping
- Bot akan fallback ke memory/knowledge base
- Bisa tambah proxy atau user-agent rotation

**Memory terlalu besar:**
- Bot auto-cleanup old data
- Bisa adjust limit di `otak.js`
- Untuk production, migrate ke database

## License 📄

ISC

---

Made with ❤️ for learning purposes
