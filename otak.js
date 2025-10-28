const axios = require('axios');
const cheerio = require('cheerio');

class OtakAI {
  constructor() {
    this.memory = new Map();
    this.knowledge = [];
    this.userInteractions = [];
    this.searchEngines = [
      { name: 'Google', url: 'https://www.google.com/search?q=' },
      { name: 'DuckDuckGo', url: 'https://html.duckduckgo.com/html/?q=' }
    ];
  }

  // Belajar dari chat user
  belajarDariUser(userId, message, response) {
    this.userInteractions.push({
      userId,
      message,
      response,
      timestamp: Date.now()
    });

    // Simpan pattern percakapan
    const keywords = this.extractKeywords(message);
    keywords.forEach(keyword => {
      if (!this.memory.has(keyword)) {
        this.memory.set(keyword, []);
      }
      this.memory.get(keyword).push({
        context: message,
        response: response,
        count: 1
      });
    });

    // Batasi memory agar tidak terlalu besar
    if (this.userInteractions.length > 1000) {
      this.userInteractions.shift();
    }
  }

  // Extract keywords dari text
  extractKeywords(text) {
    const stopWords = ['yang', 'adalah', 'dari', 'untuk', 'dengan', 'pada', 'di', 'ke', 'ini', 'itu', 'dan', 'atau', 'the', 'is', 'at', 'which', 'on', 'a', 'an'];
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.includes(word));
    return [...new Set(words)];
  }

  // Cari informasi dari internet
  async cariDiInternet(query) {
    try {
      console.log(`🔍 Mencari: "${query}" di internet...`);
      
      // Coba DuckDuckGo dulu (lebih mudah di-scrape)
      const duckUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
      
      try {
        const response = await axios.get(duckUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          },
          timeout: 10000
        });

        const $ = cheerio.load(response.data);
        const results = [];

        // Extract hasil pencarian dari DuckDuckGo
        $('.result__body').each((i, elem) => {
          if (i < 5) {
            const title = $(elem).find('.result__title').text().trim();
            const snippet = $(elem).find('.result__snippet').text().trim();
            if (title && snippet) {
              results.push({ title, snippet });
            }
          }
        });

        if (results.length > 0) {
          console.log(`✅ Ditemukan ${results.length} hasil dari DuckDuckGo`);
          return this.prosesHasilPencarian(results, query);
        }
      } catch (duckError) {
        console.log('⚠️ DuckDuckGo gagal, coba metode lain...');
      }

      // Fallback: gunakan pengetahuan yang sudah dipelajari
      return this.cariDiMemory(query);

    } catch (error) {
      console.error('❌ Error saat mencari di internet:', error.message);
      return this.cariDiMemory(query);
    }
  }

  // Proses hasil pencarian
  prosesHasilPencarian(results, query) {
    let knowledge = `Berdasarkan pencarian tentang "${query}":\n\n`;
    
    results.forEach((result, index) => {
      knowledge += `${index + 1}. ${result.title}\n${result.snippet}\n\n`;
      
      // Simpan ke knowledge base
      this.knowledge.push({
        query,
        title: result.title,
        content: result.snippet,
        timestamp: Date.now()
      });
    });

    // Batasi knowledge base
    if (this.knowledge.length > 500) {
      this.knowledge = this.knowledge.slice(-500);
    }

    return knowledge.trim();
  }

  // Cari di memory/knowledge base
  cariDiMemory(query) {
    const keywords = this.extractKeywords(query);
    const relevantKnowledge = [];

    // Cari di knowledge base
    this.knowledge.forEach(item => {
      const itemKeywords = this.extractKeywords(item.query + ' ' + item.content);
      const matchCount = keywords.filter(k => itemKeywords.includes(k)).length;
      if (matchCount > 0) {
        relevantKnowledge.push({ ...item, relevance: matchCount });
      }
    });

    // Cari di memory percakapan
    keywords.forEach(keyword => {
      if (this.memory.has(keyword)) {
        const memories = this.memory.get(keyword);
        memories.forEach(mem => {
          relevantKnowledge.push({
            content: mem.response,
            relevance: mem.count
          });
        });
      }
    });

    if (relevantKnowledge.length > 0) {
      // Sort by relevance
      relevantKnowledge.sort((a, b) => b.relevance - a.relevance);
      
      let response = 'Berdasarkan yang saya pelajari:\n\n';
      relevantKnowledge.slice(0, 3).forEach((item, index) => {
        response += `${index + 1}. ${item.content}\n\n`;
      });
      
      return response.trim();
    }

    return null;
  }

  // Generate response berdasarkan context
  async generateResponse(message, userId) {
    const lowerMessage = message.toLowerCase();

    // Deteksi jenis pertanyaan
    if (lowerMessage.includes('apa itu') || lowerMessage.includes('what is') || 
        lowerMessage.includes('siapa') || lowerMessage.includes('who is') ||
        lowerMessage.includes('bagaimana') || lowerMessage.includes('how to') ||
        lowerMessage.includes('kenapa') || lowerMessage.includes('why')) {
      
      // Cari di internet untuk pertanyaan informatif
      const searchResult = await this.cariDiInternet(message);
      if (searchResult) {
        return searchResult;
      }
    }

    // Cek memory untuk pattern yang mirip
    const memoryResult = this.cariDiMemory(message);
    if (memoryResult) {
      return memoryResult;
    }

    // Response default dengan personality
    const defaultResponses = [
      'Hmm, menarik... Bisa jelasin lebih detail?',
      'Gw belum punya info lengkap tentang itu. Coba tanya yang lain?',
      'Interesting question! Gw lagi belajar tentang itu.',
      'Gw masih belajar nih. Bisa kasih tau gw lebih banyak?',
      'Belum nemu jawabannya, tapi gw akan inget pertanyaan lu!'
    ];

    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  }

  // Get statistics
  getStats() {
    return {
      totalInteractions: this.userInteractions.length,
      knowledgeBase: this.knowledge.length,
      memorySize: this.memory.size,
      uniqueUsers: new Set(this.userInteractions.map(i => i.userId)).size
    };
  }

  // Save knowledge to file (optional)
  exportKnowledge() {
    return {
      memory: Array.from(this.memory.entries()),
      knowledge: this.knowledge,
      interactions: this.userInteractions.slice(-100) // Last 100 interactions
    };
  }

  // Load knowledge from file (optional)
  importKnowledge(data) {
    if (data.memory) {
      this.memory = new Map(data.memory);
    }
    if (data.knowledge) {
      this.knowledge = data.knowledge;
    }
    if (data.interactions) {
      this.userInteractions = data.interactions;
    }
  }
}

module.exports = OtakAI;
