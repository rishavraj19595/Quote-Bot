// === SECTION STATE MANAGEMENT & INIT ===
(() => {
  let chatHistory = JSON.parse(localStorage.getItem('quoteGPT_history')) || [];
  let favorites = JSON.parse(localStorage.getItem('quoteGPT_favorites')) || [];
  let likedQuotes = JSON.parse(localStorage.getItem('quoteGPT_liked')) || {};

  const DOM = {
    chatContainer: document.getElementById('chat-container'),
    chatForm: document.getElementById('chat-form'),
    chatInput: document.getElementById('chat-input'),
    categoryChips: document.getElementById('category-chips'),
    favoritesList: document.getElementById('favorites-list'),
    favSearch: document.getElementById('fav-search'),
    themeToggle: document.getElementById('theme-toggle'),
    clearChatBtn: document.getElementById('clear-chat-btn'),
    sidebar: document.getElementById('sidebar'),
    openSidebarBtn: document.getElementById('open-sidebar-btn'),
    closeSidebarBtn: document.getElementById('close-sidebar-btn')
  };

  const categoriesList = [
    "motivation", "sadness", "love", "success", "failure", 
    "wisdom", "courage", "friendship", "mindfulness", "humor", 
    "study", "life"
  ];

  // === SECTION BACKEND API INTEGRATION ===
  const generateQuoteWithGemini = async (input) => {
    try {
      const response = await fetch(`http://127.0.0.1:5000/generate-quote`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ input: input })
      });

      const parsed = await response.json().catch(() => null);

      if (parsed && parsed.error) return parsed; // Display server error message

      if (!response.ok) {
        throw new Error("Failed to fetch from backend");
      }

      parsed.id = Date.now(); // Generate unique ID
      return parsed;

    } catch (e) {
      console.error(e);
      return {
        error: true,
        text: "Failed to connect to the local server. Make sure it's running on port 5000.",
        author: "System",
        category: "error"
      };
    }
  };

  // === SECTION CHAT ENGINE ===
  const scrollToBottom = () => {
    DOM.chatContainer.scrollTo({
      top: DOM.chatContainer.scrollHeight,
      behavior: 'smooth'
    });
  };

  const saveHistory = () => {
    localStorage.setItem('quoteGPT_history', JSON.stringify(chatHistory));
  };

  const renderUserMessage = (text) => {
    const div = document.createElement('div');
    div.className = 'message user-message';
    div.innerHTML = `<div class="bubble">${text}</div>`;
    DOM.chatContainer.appendChild(div);
    scrollToBottom();
  };

  const createBotMessageHTML = (quote) => {
    if (!quote) return `<div class="bubble">I couldn't find a quote for that right now.</div>`;

    const isSaved = favorites.some(f => f.id === quote.id);

    return `
      <div class="bubble">
        <span class="badge">${quote.category}</span>
        <blockquote class="quote-text">"${quote.text}"</blockquote>
        <div class="quote-author">— ${quote.author}</div>
        <div class="bot-actions">
          <button class="bot-btn save-btn" data-id="${quote.id}" data-text="${quote.text.replace(/"/g, '&quot;')}" data-author="${quote.author}">
            ${isSaved ? '✅ Saved' : '💙 Save'}
          </button>
          <button class="bot-btn share-btn" data-text="${quote.text.replace(/"/g, '&quot;')}" data-author="${quote.author}">
            🔗 Share
          </button>
          <button class="bot-btn rate-btn ${likedQuotes[quote.id] === 'up' ? 'liked' : ''}" data-id="${quote.id}" data-rate="up">👍</button>
          <button class="bot-btn rate-btn ${likedQuotes[quote.id] === 'down' ? 'liked' : ''}" data-id="${quote.id}" data-rate="down">👎</button>
        </div>
      </div>
    `;
  };

  const renderBotMessage = (contentHTML) => {
    const div = document.createElement('div');
    div.className = 'message bot-message';
    div.innerHTML = contentHTML;
    DOM.chatContainer.appendChild(div);
    attachBotActionListeners(div);
    scrollToBottom();
  };

  const renderTypingIndicator = () => {
    const div = document.createElement('div');
    div.className = 'message bot-message typing-msg';
    div.innerHTML = `
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;
    DOM.chatContainer.appendChild(div);
    scrollToBottom();
    return div;
  };

  const handleUserInput = async (input) => {
    if (!input.trim() || input.length < 3) return;

    // Render user message
    renderUserMessage(input);
    chatHistory.push({ role: 'user', content: input });
    saveHistory();
    DOM.chatInput.value = '';

    // Show typing
    const typingIndicator = renderTypingIndicator();

    const quote = await generateQuoteWithGemini(input);
    
    typingIndicator.remove();
    
    if (quote && quote.error) {
       // Display error without saving functionality
       const botHTML = `<div class="bubble">${quote.text}</div>`;
       renderBotMessage(botHTML);
       return;
    }

    const botHTML = createBotMessageHTML(quote);
    renderBotMessage(botHTML);
    chatHistory.push({ role: 'bot', contentHTML: botHTML });
    saveHistory();
  };

  // === SECTION ADVANCED FEATURES & LISTENERS ===
  const attachBotActionListeners = (container) => {
    const saveBtn = container.querySelector('.save-btn');
    const shareBtn = container.querySelector('.share-btn');
    const rateBtns = container.querySelectorAll('.rate-btn');

    if (saveBtn) {
      saveBtn.addEventListener('click', (e) => {
        const id = parseInt(e.currentTarget.dataset.id);
        const text = e.currentTarget.dataset.text;
        const author = e.currentTarget.dataset.author;
        
        const existingIndex = favorites.findIndex(f => f.id === id);
        if (existingIndex === -1) {
          favorites.push({ id, text, author });
          localStorage.setItem('quoteGPT_favorites', JSON.stringify(favorites));
          renderFavorites();
          e.currentTarget.textContent = "✅ Saved";
        } else {
          favorites.splice(existingIndex, 1);
          localStorage.setItem('quoteGPT_favorites', JSON.stringify(favorites));
          renderFavorites();
          e.currentTarget.textContent = "💙 Save";
        }
      });
    }

    if (shareBtn) {
      shareBtn.addEventListener('click', (e) => {
        const text = e.currentTarget.dataset.text;
        const author = e.currentTarget.dataset.author;
        const shareText = `"${text}" — ${author} | via QuoteGPT`;
        navigator.clipboard.writeText(shareText).then(() => {
          const original = e.currentTarget.innerHTML;
          e.currentTarget.innerHTML = "📋 Copied!";
          setTimeout(() => e.currentTarget.innerHTML = original, 2000);
        });
      });
    }

    rateBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.currentTarget.dataset.id);
        const rate = e.currentTarget.dataset.rate;
        likedQuotes[id] = rate;
        localStorage.setItem('quoteGPT_liked', JSON.stringify(likedQuotes));
        
        // Visual toggle
        container.querySelectorAll('.rate-btn').forEach(b => b.classList.remove('liked'));
        e.currentTarget.classList.add('liked');
      });
    });
  };

  const renderFavorites = (filterText = '') => {
    DOM.favoritesList.innerHTML = '';
    const filtered = favorites.filter(f => 
      f.text.toLowerCase().includes(filterText.toLowerCase()) || 
      f.author.toLowerCase().includes(filterText.toLowerCase())
    );

    if (filtered.length === 0) {
      DOM.favoritesList.innerHTML = `<li style="text-align:center; color:var(--text-secondary);">No favorites found.</li>`;
      return;
    }

    filtered.forEach(f => {
      const li = document.createElement('li');
      
      const span = document.createElement('span');
      span.className = 'fav-text';
      span.textContent = `"${f.text}" — ${f.author}`;
      span.title = `"${f.text}" — ${f.author}`;
      span.addEventListener('click', () => {
        navigator.clipboard.writeText(`"${f.text}" — ${f.author}`);
        alert('Quote copied to clipboard!');
      });

      const removeBtn = document.createElement('button');
      removeBtn.className = 'remove-fav-btn';
      removeBtn.innerHTML = '&times;';
      removeBtn.title = 'Remove favorite';
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        favorites = favorites.filter(fav => fav.id !== f.id);
        localStorage.setItem('quoteGPT_favorites', JSON.stringify(favorites));
        renderFavorites();
        
        // Also update any visible "Saved" buttons in the chat
        const btns = DOM.chatContainer.querySelectorAll(`.save-btn[data-id="${f.id}"]`);
        btns.forEach(btn => btn.textContent = "💙 Save");
      });

      li.appendChild(span);
      li.appendChild(removeBtn);
      DOM.favoritesList.appendChild(li);
    });
  };

  const loadInitialState = async () => {

    // Load Theme
    const isDark = localStorage.getItem('quoteGPT_theme') === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.getElementById('theme-icon').textContent = '☀️';
    }

    // Populate Categories
    categoriesList.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'chip';
      btn.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
      btn.addEventListener('click', () => {
        handleUserInput(`Give me a quote about ${cat}`);
        if(window.innerWidth <= 768) DOM.sidebar.classList.remove('open');
      });
      DOM.categoryChips.appendChild(btn);
    });

    renderFavorites();

    // Load Chat History
    if (chatHistory.length > 0) {
      chatHistory.forEach(msg => {
        if (msg.role === 'user') {
          renderUserMessage(msg.content);
        } else {
          renderBotMessage(msg.contentHTML);
        }
      });
    } else {
      // Intro message
      renderBotMessage(`
        <div class="bubble">
          Hello! I'm QuoteGPT. Tell me how you're feeling or what you need inspiration for — and I'll find the perfect quote for you. Try picking a category or typing something like "I feel sad today".
        </div>
      `);
    }
  };

  // === SECTION EVENT LISTENERS ===
  DOM.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserInput(DOM.chatInput.value);
  });

  DOM.clearChatBtn.addEventListener('click', () => {
    chatHistory = [];
    localStorage.removeItem('quoteGPT_history');
    DOM.chatContainer.innerHTML = '';
    renderBotMessage(`
      <div class="bubble">
        Hello! I'm QuoteGPT. Tell me how you're feeling or what you need inspiration for — and I'll find the perfect quote for you.
      </div>
    `);
  });

  DOM.themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'light');
      document.getElementById('theme-icon').textContent = '🌙';
      localStorage.setItem('quoteGPT_theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.getElementById('theme-icon').textContent = '☀️';
      localStorage.setItem('quoteGPT_theme', 'dark');
    }
  });

  DOM.favSearch.addEventListener('input', (e) => {
    renderFavorites(e.target.value);
  });

  DOM.openSidebarBtn.addEventListener('click', () => {
    DOM.sidebar.classList.add('open');
  });

  DOM.closeSidebarBtn.addEventListener('click', () => {
    DOM.sidebar.classList.remove('open');
  });

  // Init
  loadInitialState();

})();
