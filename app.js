/* ==========================================
   DASHBOARD FRONTEND CONTROLLER
   ========================================== */

// --- Service Worker Registration for PWA ---
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('Service Worker registered successfully:', reg.scope))
      .catch(err => console.log('Service Worker registration failed:', err));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const clockTime = document.getElementById('clock-time');
  const clockDate = document.getElementById('clock-date');
  const clockGreeting = document.getElementById('clock-greeting');

  const todoForm = document.getElementById('todo-form');
  const todoInput = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');
  const todoProgress = document.getElementById('todo-progress');
  const todoProgressBar = document.getElementById('todo-progress-bar');

  const memoTextarea = document.getElementById('memo-textarea');
  const memoCharCount = document.getElementById('memo-char-count');
  const memoSaveStatus = document.getElementById('memo-save-status');
  const memoColorBtns = document.querySelectorAll('.memo-color-btn');
  const memoWidgetCard = document.getElementById('memo-widget-card');

  const linksGrid = document.getElementById('links-grid');
  const addLinkBtn = document.getElementById('add-link-btn');
  const linkModal = document.getElementById('link-modal');
  const linkForm = document.getElementById('link-form');
  const linkTitleInput = document.getElementById('link-title');
  const linkUrlInput = document.getElementById('link-url');
  const modalCancelBtn = document.getElementById('modal-cancel-btn');

  const themeBtns = document.querySelectorAll('.theme-btn');

  // --- 1. Dynamic Clock, Date & Greeting System ---
  function updateClock() {
    const now = new Date();
    
    // Time format: HH:MM:SS
    const hrs = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    const secs = String(now.getSeconds()).padStart(2, '0');
    clockTime.textContent = `${hrs}:${mins}:${secs}`;
    
    // Japanese Date format
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    const day = days[now.getDay()];
    clockDate.textContent = `${year}年${month}月${date}日 (${day})`;

    // Dynamic Greetings
    const hourInt = now.getHours();
    let greeting = 'こんにちは、素晴らしい一日を！';
    if (hourInt >= 5 && hourInt < 11) {
      greeting = 'おはようございます、素晴らしい朝ですね！';
    } else if (hourInt >= 11 && hourInt < 17) {
      greeting = 'こんにちは、午後も素晴らしい時間を！';
    } else if (hourInt >= 17 && hourInt < 22) {
      greeting = 'お疲れ様です、心地よい夕べをお過ごしください。';
    } else {
      greeting = 'こんばんは、穏やかな夜をお過ごしください。';
    }
    clockGreeting.textContent = greeting;
  }
  
  // Start clock immediately and set interval
  updateClock();
  setInterval(updateClock, 1000);

  // --- 2. Interactive ToDo List System ---
  let todos = JSON.parse(localStorage.getItem('wao_dashboard_todos')) || [
    { id: 1, text: 'ダッシュボードをカスタマイズする', completed: false },
    { id: 2, text: '今日のメモを記録する', completed: false }
  ];

  function saveTodos() {
    localStorage.setItem('wao_dashboard_todos', JSON.stringify(todos));
    renderTodos();
  }

  function renderTodos() {
    todoList.innerHTML = '';
    let completedCount = 0;

    todos.forEach(todo => {
      if (todo.completed) completedCount++;

      const li = document.createElement('li');
      li.className = 'todo-item';
      
      const label = document.createElement('label');
      label.className = 'todo-checkbox-label';
      
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'todo-checkbox';
      checkbox.checked = todo.completed;
      checkbox.addEventListener('change', () => {
        todo.completed = checkbox.checked;
        saveTodos();
      });

      const span = document.createElement('span');
      span.className = 'todo-text';
      span.textContent = todo.text;

      label.appendChild(checkbox);
      label.appendChild(span);

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'todo-delete-btn';
      deleteBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
      `;
      deleteBtn.addEventListener('click', () => {
        todos = todos.filter(t => t.id !== todo.id);
        saveTodos();
      });

      li.appendChild(label);
      li.appendChild(deleteBtn);
      todoList.appendChild(li);
    });

    // Update Progress
    const totalCount = todos.length;
    todoProgress.textContent = `${completedCount}/${totalCount} 完了`;
    const percent = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
    todoProgressBar.style.width = `${percent}%`;
  }

  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    if (!text) return;

    todos.push({
      id: Date.now(),
      text: text,
      completed: false
    });

    todoInput.value = '';
    saveTodos();
  });

  // Initial render
  renderTodos();

  // --- 3. Notepad / Memo Pad Widget System ---
  let memoContent = localStorage.getItem('wao_dashboard_note') || '';
  let selectedMemoColor = localStorage.getItem('wao_dashboard_note_color') || 'default';
  
  memoTextarea.value = memoContent;
  memoCharCount.textContent = `${memoContent.length} 文字`;
  memoWidgetCard.setAttribute('data-note-color', selectedMemoColor);

  // Update color controls active class
  memoColorBtns.forEach(btn => {
    if (btn.getAttribute('data-color') === selectedMemoColor) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Auto-saving Memo with Debounce visual effect
  let saveTimeout;
  memoTextarea.addEventListener('input', () => {
    const text = memoTextarea.value;
    memoCharCount.textContent = `${text.length} 文字`;
    memoSaveStatus.textContent = '保存中...';

    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      localStorage.setItem('wao_dashboard_note', text);
      memoSaveStatus.textContent = '自動保存されました';
    }, 800);
  });

  // Sticky Note Color Picker
  memoColorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      memoColorBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const color = btn.getAttribute('data-color');
      selectedMemoColor = color;
      localStorage.setItem('wao_dashboard_note_color', color);
      memoWidgetCard.setAttribute('data-note-color', color);
    });
  });

  // --- 4. Custom Quick Links Widget ---
  let links = JSON.parse(localStorage.getItem('wao_dashboard_links')) || [
    { id: 1, title: 'Google', url: 'https://google.com' },
    { id: 2, title: 'YouTube', url: 'https://youtube.com' },
    { id: 3, title: 'GitHub', url: 'https://github.com' },
    { id: 4, title: 'Yahoo!', url: 'https://yahoo.co.jp' }
  ];

  function saveLinks() {
    localStorage.setItem('wao_dashboard_links', JSON.stringify(links));
    renderLinks();
  }

  function getDomain(url) {
    try {
      const parsed = new URL(url);
      return parsed.hostname.replace('www.', '');
    } catch {
      return 'link';
    }
  }

  function renderLinks() {
    linksGrid.innerHTML = '';
    
    links.forEach(link => {
      const wrapper = document.createElement('div');
      wrapper.className = 'link-item-wrapper';

      const card = document.createElement('a');
      card.href = link.url;
      card.target = '_blank';
      card.className = 'link-card';

      const info = document.createElement('div');
      info.className = 'link-info';

      const titleSpan = document.createElement('span');
      titleSpan.className = 'link-title';
      titleSpan.textContent = link.title;

      const hostSpan = document.createElement('span');
      hostSpan.className = 'link-host';
      hostSpan.textContent = getDomain(link.url);

      info.appendChild(titleSpan);
      info.appendChild(hostSpan);

      const arrow = document.createElement('div');
      arrow.className = 'link-arrow';
      arrow.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
      `;

      card.appendChild(info);
      card.appendChild(arrow);

      // Delete Badge
      const deleteBadge = document.createElement('button');
      deleteBadge.className = 'link-delete-badge';
      deleteBadge.innerHTML = '✕';
      deleteBadge.title = '削除';
      deleteBadge.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        links = links.filter(l => l.id !== link.id);
        saveLinks();
      });

      wrapper.appendChild(card);
      wrapper.appendChild(deleteBadge);
      linksGrid.appendChild(wrapper);
    });
  }

  // Modal control
  addLinkBtn.addEventListener('click', () => {
    linkModal.classList.remove('hidden');
    linkTitleInput.focus();
  });

  function closeModal() {
    linkModal.classList.add('hidden');
    linkForm.reset();
  }

  modalCancelBtn.addEventListener('click', closeModal);
  
  // Close modal when clicking background overlay
  linkModal.addEventListener('click', (e) => {
    if (e.target === linkModal) closeModal();
  });

  linkForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = linkTitleInput.value.trim();
    let url = linkUrlInput.value.trim();

    if (!title || !url) return;

    // Automatically prepend https:// if missing
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    links.push({
      id: Date.now(),
      title: title,
      url: url
    });

    closeModal();
    saveLinks();
  });

  // Initial render
  renderLinks();

  // --- 5. Custom Dynamic Theme Switcher ---
  let selectedTheme = localStorage.getItem('wao_dashboard_theme') || 'aurora';
  
  function applyTheme(theme) {
    document.body.className = ''; // Reset classes
    document.body.classList.add(`theme-${theme}`);
    
    // Update Theme Buttons Active State
    themeBtns.forEach(btn => {
      if (btn.getAttribute('data-theme') === theme) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    localStorage.setItem('wao_dashboard_theme', theme);
  }

  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-theme');
      applyTheme(theme);
    });
  });

  // Apply initial theme
  applyTheme(selectedTheme);

  // --- 6. Aesthetic Interactive Weather Simulator ---
  const weatherStates = [
    { temp: 24, desc: '快晴', precip: '10%', humidity: '45%', svg: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>' },
    { temp: 20, desc: '曇り', precip: '20%', humidity: '60%', svg: '<path d="M17.5 19A3.5 3.5 0 0 0 21 15.5c0-2.79-2.54-4.5-5-4.5-.47 0-.89.09-1.25.26a5 5 0 0 0-9.75 1.74A4.5 4.5 0 0 0 1 17.5 3.5 3.5 0 0 0 4.5 21h13Z"/>' },
    { temp: 17, desc: '雨', precip: '80%', humidity: '85%', svg: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6"/><path d="M8 14v6"/><path d="M12 16v6"/>' },
    { temp: 26, desc: '薄曇り', precip: '15%', humidity: '50%', svg: '<path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128 4.5 4.5 0 0 0-6.067 5.688A3.5 3.5 0 0 0 4.5 21h11.4a3.5 3.5 0 0 0 .047-7.35Z"/>' }
  ];

  let currentWeatherIndex = 0;
  const weatherTemp = document.getElementById('weather-temp');
  const weatherIconDynamic = document.getElementById('weather-icon-dynamic');
  const weatherDesc = document.getElementById('weather-desc');
  const weatherPrecip = document.getElementById('weather-precip');
  const weatherHumidity = document.getElementById('weather-humidity');

  function updateWeatherUI(index) {
    const state = weatherStates[index];
    weatherTemp.textContent = `${state.temp}°C`;
    weatherDesc.textContent = state.desc;
    weatherPrecip.textContent = state.precip;
    weatherHumidity.textContent = state.humidity;
    
    // Animate transition elegantly
    weatherIconDynamic.style.transform = 'scale(0.5)';
    weatherIconDynamic.style.opacity = '0';
    
    setTimeout(() => {
      weatherIconDynamic.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="weather-svg">${state.svg}</svg>
      `;
      weatherIconDynamic.style.transform = 'scale(1)';
      weatherIconDynamic.style.opacity = '1';
    }, 200);
  }

  // Allow clicking on weather widget header or icon to change weather (easter egg)
  const weatherCard = document.querySelector('.weather-widget');
  weatherCard.style.cursor = 'pointer';
  weatherCard.addEventListener('click', () => {
    currentWeatherIndex = (currentWeatherIndex + 1) % weatherStates.length;
    updateWeatherUI(currentWeatherIndex);
  });

  // Randomize initial weather state a bit
  currentWeatherIndex = Math.floor(Math.random() * weatherStates.length);
  updateWeatherUI(currentWeatherIndex);
});
