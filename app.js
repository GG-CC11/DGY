/* ============================================================
   校智规 · app.js — 全功能交互逻辑 + DeepSeek API接入
   ============================================================ */

// ============================================================
// 1. 全局状态
// ============================================================

const APP = {
  identity: 'student',  // student | club | sharer
  user: {
    name: '同学',
    major: '计算机科学',
    grade: '大三',
    goal: '考研',
  },
  // 课表数据：schedule[dayIndex][period] = 课程名，day0=周一...day4=周五
  schedule: JSON.parse(localStorage.getItem('user_schedule')) || null,
  apiKey: localStorage.getItem('deepseek_api_key') || 'sk-98c12a48ceea4715bc3e68c7ff29b1d5',
  weather: { text: '晴 26°C', type: 'sunny', temp: 26 },
  notifications: [],
  tasks: [],
  news: [],
  foods: [],
  resources: [],
  ugcList: [],
  taskFilter: 'all',
  newsFilter: 'all',
  foodFilters: { weather: 'all', taste: 'all', dist: 'all' },
  resFilter: 'all',
  chatHistory: [],
};

// ============================================================
// 2. 初始化数据
// ============================================================

function initData() {
  // 通知
  APP.notifications = [
    { id: 1, title: '数学建模竞赛报名截止提醒', body: '距截止还有3天，请抓紧报名！', time: '刚刚', unread: true },
    { id: 2, title: '奖学金申请通道已开放', body: '本学期奖学金申请截止 6月20日', time: '2小时前', unread: true },
    { id: 3, title: '今日学习计划提醒', body: '你今天有3个任务待完成', time: '今天 8:00', unread: true },
    { id: 4, title: '校园美食新品上架', body: '第二食堂新增麻辣香锅套餐', time: '昨天', unread: false },
  ];

  // 任务
  APP.tasks = [
    { id: 1, title: '准备英语竞赛初赛材料', deadline: '2026-06-05', priority: 'urgent', category: 'contest', done: false },
    { id: 2, title: '复习高数第五章', deadline: '2026-06-08', priority: 'normal', category: 'study', done: false },
    { id: 3, title: '提交软件工程大作业', deadline: '2026-06-10', priority: 'urgent', category: 'study', done: false },
    { id: 4, title: '参加社团纳新海选', deadline: '2026-06-12', priority: 'low', category: 'life', done: true },
    { id: 5, title: '数学建模竞赛报名', deadline: '2026-06-03', priority: 'urgent', category: 'contest', done: false },
  ];

  // 校园资讯
  APP.news = [
    { id: 1, title: '2026年全国大学生数学建模竞赛报名开始', type: 'contest', deadline: '2026-06-10', content: '报名已开放，截止6月10日，请各参赛队伍登录官网报名。奖项设国家一等奖、二等奖，含丰厚奖金。', publisher: '教务处', time: '1小时前' },
    { id: 2, title: '计算机学院就业讲座：AI时代的职场竞争力', type: 'lecture', deadline: '2026-06-07', content: '主讲嘉宾：字节跳动技术总监，分享AI时代技术人才的核心竞争力与职场发展路径。', publisher: '学生处', time: '3小时前' },
    { id: 3, title: '辩论社招新 | 逻辑·思辨·表达', type: 'club', deadline: '2026-06-15', content: '辩论社第十三届招新正式开始！欢迎热爱思辨的同学踊跃报名，加入辩论大家庭。', publisher: '辩论社', time: '昨天' },
    { id: 4, title: '2026-2027学年国家奖学金申请通知', type: 'scholarship', deadline: '2026-06-20', content: '国家奖学金申请截止6月20日，请符合条件的同学按时提交材料至学工办。', publisher: '学工部', time: '昨天' },
    { id: 5, title: '关于2026年暑假校园开放安排的通知', type: 'notice', deadline: null, content: '暑假期间图书馆开放时间调整为8:00-20:00，各学院实验室开放需提前申请。', publisher: '校务处', time: '2天前' },
    { id: 6, title: '第十七届"挑战杯"大学生创业计划大赛校级选拔', type: 'contest', deadline: '2026-06-18', content: '欢迎有创业想法的同学组队参赛，校级入围队伍推荐参加省赛，优秀项目可获种子基金支持。', publisher: '团委', time: '3天前' },
  ];

  // 美食数据
  APP.foods = [
    { id: 1, emoji: '🍜', name: '招牌牛肉面', location: '第一食堂 2楼', tags: ['热食', '饱腹'], taste: 'normal', dist: 'near', weather: 'hot', rating: 4.8, crowdLevel: '人少', price: '13元', desc: '汤底浓郁，牛肉酥烂，一碗下肚暖胃又暖心' },
    { id: 2, emoji: '🥗', name: '轻食沙拉套餐', location: '第三食堂 1楼', tags: ['清淡', '减脂', '健康'], taste: 'diet', dist: 'mid', weather: 'all', rating: 4.6, crowdLevel: '适中', price: '18元', desc: '新鲜蔬菜+鸡胸肉，低卡高蛋白，减脂首选' },
    { id: 3, emoji: '🍛', name: '麻辣香锅', location: '第二食堂 3楼', tags: ['辣', '解馋', '热食'], taste: 'spicy', dist: 'near', weather: 'hot', rating: 4.9, crowdLevel: '较多', price: '22元', desc: '麻辣鲜香，食材丰富，强烈推荐！不怕辣别错过' },
    { id: 4, emoji: '🍱', name: '日式便当', location: '学生活动中心一楼', tags: ['清淡', '精致'], taste: 'light', dist: 'mid', weather: 'all', rating: 4.5, crowdLevel: '人少', price: '25元', desc: '三文鱼+米饭+味噌汤，清淡健康，适合午餐' },
    { id: 5, emoji: '🍦', name: '抹茶冰淇淋', location: '第一食堂 1楼小卖部', tags: ['清凉', '甜品'], taste: 'all', dist: 'near', weather: 'cold', rating: 4.7, crowdLevel: '适中', price: '8元', desc: '夏日必备！抹茶味浓，解暑神器' },
    { id: 6, emoji: '🥐', name: '现烤肉松面包', location: '东门面包房', tags: ['早餐', '快手'], taste: 'normal', dist: 'near', weather: 'all', rating: 4.4, crowdLevel: '人少', price: '6元', desc: '每天现烤，香气四溢，早餐首选' },
  ];

  // UGC评价
  APP.ugcList = [
    { id: 1, author: '小林同学', time: '今天 12:30', text: '麻辣香锅今天的虾特别新鲜！！推荐+1' },
    { id: 2, author: '大米同学', time: '今天 11:00', text: '轻食沙拉分量有点少，但口感很好，适合减脂党' },
    { id: 3, author: '阿豪', time: '昨天 18:20', text: '日式便当今天有点咸，建议少放酱油🤣' },
  ];

  // 资源库
  APP.resources = [
    { id: 1, name: '2024全国数学建模国赛获奖论文合集', category: 'contest', desc: '含一等奖15篇、二等奖30篇，适合备战2025年比赛参考', uploader: '数模爱好者老王', downloads: 342, link: '', time: '3天前' },
    { id: 2, name: '计算机408考研复习资料包（408全套）', category: 'study', desc: '包含数据结构、操作系统、组成原理、计算机网络全套笔记+历年真题+解析', uploader: '考研上岸学长', downloads: 891, link: '', time: '1周前' },
    { id: 3, name: '校园接单攻略：外卖代跑、家教接单技巧', category: 'sidejob', desc: '亲测有效的校园兼职渠道，月入1500+不成问题，详细流程教学', uploader: '勤工助学达人', downloads: 156, link: '', time: '4天前' },
    { id: 4, name: '校辩论社历届新生训练营资料', category: 'club', desc: '含辩论技巧、赛场应对、立论模板，社团内部资料外泄版🤫', uploader: '辩论社秘书', downloads: 78, link: '', time: '5天前' },
    { id: 5, name: '英语四六级词汇高频3000词+例句', category: 'study', desc: '按考频排序的四六级词汇，每个单词含真题例句，背完过线无压力', uploader: '英语学霸', downloads: 1203, link: '', time: '2周前' },
    { id: 6, name: '"挑战杯"历年获奖项目立项书模板', category: 'contest', desc: '含国家级、省级获奖项目立项书10套，附评委打分要点解析', uploader: '创业协会', downloads: 267, link: '', time: '1周前' },
  ];
}

// ============================================================
// 3. 页面初始化
// ============================================================

document.addEventListener('DOMContentLoaded', function () {
  initData();
  renderAll();
  initGreeting();
  initWeather();
  updateNotifBadge();

  // 首次加载时自动保存预置的API Key
  if (APP.apiKey && !localStorage.getItem('deepseek_api_key')) {
    localStorage.setItem('deepseek_api_key', APP.apiKey);
  }

  // 检查API key
  if (!APP.apiKey) {
    document.getElementById('apiConfigTip').style.display = 'flex';
  }

  // 点击外部关闭面板
  document.addEventListener('click', function (e) {
    const notifPanel = document.getElementById('notifPanel');
    const profilePanel = document.getElementById('profilePanel');
    if (!e.target.closest('.notification-bell') && !e.target.closest('.notification-panel')) {
      notifPanel.classList.remove('open');
    }
    if (!e.target.closest('.user-avatar') && !e.target.closest('.profile-panel')) {
      profilePanel.classList.remove('open');
    }
  });
});

function renderAll() {
  renderTaskPreview();
  renderNewsPreview();
  renderFoodPreview();
  renderNotifications();
  renderTaskList();
  renderNewsList();
  renderFoodList();
  renderUGC();
  renderResList();
}

// ============================================================
// 4. 问候语 & 天气
// ============================================================

function initGreeting() {
  const hour = new Date().getHours();
  let greeting;
  if (hour < 6) greeting = '夜深了 🌙';
  else if (hour < 12) greeting = `早上好，${APP.user.name} 👋`;
  else if (hour < 14) greeting = `中午好，${APP.user.name} ☀️`;
  else if (hour < 18) greeting = `下午好，${APP.user.name} 🌤`;
  else greeting = `晚上好，${APP.user.name} 🌙`;
  document.getElementById('greeting').textContent = greeting;

  const subtitles = [
    '今天是你充实的一天 ✨',
    '距离目标更近一步 💪',
    '每一份努力都算数 🎯',
    '加油，你最棒！ 🌟',
  ];
  document.getElementById('heroSubtitle').textContent = subtitles[Math.floor(Math.random() * subtitles.length)];
}

function initWeather() {
  // 模拟天气（实际可对接天气API）
  const weathers = [
    { text: '晴 28°C', type: 'sunny', icon: 'fa-sun', suggestion: '今天阳光正好，课后去操场跑个步吧 ☀️', temp: 28 },
    { text: '多云 22°C', type: 'cloudy', icon: 'fa-cloud', suggestion: '天气不错，适合在户外自习或散步放松 ⛅', temp: 22 },
    { text: '小雨 18°C', type: 'rain', icon: 'fa-cloud-rain', suggestion: '下雨天适合待在图书馆或宿舍，来杯热饮更舒适 ☕', temp: 18 },
  ];
  const w = weathers[Math.floor(Math.random() * weathers.length)];
  APP.weather = w;
  document.getElementById('weatherText').textContent = w.text;
  document.querySelector('.weather-bar i').className = `fas ${w.icon}`;
  document.getElementById('weatherSuggestion').querySelector('span').textContent = w.suggestion;
}

// ============================================================
// 5. 身份切换
// ============================================================

function switchIdentity(identity) {
  APP.identity = identity;
  document.querySelectorAll('.identity-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.identity === identity);
  });

  const labels = { student: '🎓 学生身份', club: '🏛 社团运营者', sharer: '✍️ 知识分享者' };
  document.getElementById('profileIdentityBadge').textContent = labels[identity];

  // 发布按钮权限控制
  const publishBtn = document.getElementById('publishBtn');
  publishBtn.style.display = (identity === 'club' || identity === 'sharer') ? 'block' : 'none';

  showToast(`已切换为 ${labels[identity]}`);
}

// ============================================================
// 6. 通知系统
// ============================================================

function renderNotifications() {
  const list = document.getElementById('notifList');
  if (!APP.notifications.length) {
    list.innerHTML = '<div class="empty-state"><i class="fas fa-bell-slash"></i><p>暂无新消息</p></div>';
    return;
  }
  list.innerHTML = APP.notifications.map(n => `
    <div class="notif-item ${n.unread ? 'unread' : ''}" onclick="markRead(${n.id})">
      <div class="notif-title">${n.title}</div>
      <div class="notif-time">${n.time}</div>
    </div>
  `).join('');
}

function updateNotifBadge() {
  const unread = APP.notifications.filter(n => n.unread).length;
  const badge = document.getElementById('notifBadge');
  badge.textContent = unread;
  badge.style.display = unread ? 'flex' : 'none';
}

function toggleNotifications() {
  document.getElementById('notifPanel').classList.toggle('open');
  document.getElementById('profilePanel').classList.remove('open');
}

function markRead(id) {
  const n = APP.notifications.find(n => n.id === id);
  if (n) n.unread = false;
  renderNotifications();
  updateNotifBadge();
}

function clearAllNotifs() {
  APP.notifications.forEach(n => n.unread = false);
  renderNotifications();
  updateNotifBadge();
}

// ============================================================
// 7. 个人资料
// ============================================================

function toggleProfile() {
  document.getElementById('profilePanel').classList.toggle('open');
  document.getElementById('notifPanel').classList.remove('open');

  // 填充当前数据
  document.getElementById('inputName').value = APP.user.name;
  document.getElementById('inputMajor').value = APP.user.major;
  document.getElementById('inputGrade').value = APP.user.grade;
  document.getElementById('inputGoal').value = APP.user.goal;

  // 渲染课表预览
  renderSchedulePreview();
}

function saveProfile() {
  APP.user.name = document.getElementById('inputName').value || '同学';
  APP.user.major = document.getElementById('inputMajor').value || '计算机科学';
  APP.user.grade = document.getElementById('inputGrade').value;
  APP.user.goal = document.getElementById('inputGoal').value || '考研';

  document.getElementById('profileName').textContent = APP.user.name;
  document.getElementById('profileTag').textContent = `${APP.user.major} · ${APP.user.grade}`;
  document.getElementById('profilePanel').classList.remove('open');

  initGreeting();
  showToast('个人信息已保存 ✅');
}

// ============================================================
// 7.5 课表编辑与管理
// ============================================================

// 节次定义：每天8节课（可按实际调整）
const SCHEDULE_DAYS = ['周一', '周二', '周三', '周四', '周五', '周六'];
const SCHEDULE_PERIODS = [
  { id: 1, label: '第1-2节\n08:00-09:40' },
  { id: 2, label: '第3-4节\n10:00-11:40' },
  { id: 3, label: '第5-6节\n14:00-15:40' },
  { id: 4, label: '第7-8节\n16:00-17:40' },
  { id: 5, label: '第9-10节\n19:00-20:40' },
];

function toggleScheduleEditor() {
  const editor = document.getElementById('scheduleEditor');
  const icon = document.getElementById('scheduleToggleIcon');
  if (editor.style.display === 'none') {
    editor.style.display = 'block';
    icon.textContent = '▲ 收起编辑';
    renderScheduleGrid();
  } else {
    editor.style.display = 'none';
    icon.textContent = '▼ 展开编辑';
  }
}

// 渲染课表编辑网格
function renderScheduleGrid() {
  const grid = document.getElementById('scheduleGrid');
  if (!grid) return;
  const saved = APP.schedule || Array.from({ length: 6 }, () => Array(5).fill(''));

  let html = '<div class="schedule-grid-row">';
  html += '<div class="schedule-grid-cell header-cell">时间\\日</div>';
  for (let d = 0; d < 6; d++) {
    html += `<div class="schedule-grid-cell header-cell">${SCHEDULE_DAYS[d]}</div>`;
  }
  html += '</div>';

  for (let p = 0; p < SCHEDULE_PERIODS.length; p++) {
    html += '<div class="schedule-grid-row">';
    html += `<div class="schedule-grid-cell time-cell">${SCHEDULE_PERIODS[p].label.replace(/\n/g, '<br>')}</div>`;
    for (let d = 0; d < 6; d++) {
      const val = (saved[d] && saved[d][p]) ? saved[d][p] : '';
      const cls = d >= 5 ? 'day-cell weekend' : 'day-cell';
      html += `<div class="schedule-grid-cell ${cls}"><input type="text" data-day="${d}" data-period="${p}" placeholder="无课" value="${val}" maxlength="14"></div>`;
    }
    html += '</div>';
  }
  grid.innerHTML = html;
}

// 保存课表
function saveSchedule() {
  const inputs = document.querySelectorAll('#scheduleGrid input[data-day]');
  const newSchedule = Array.from({ length: 6 }, () => Array(5).fill(''));
  inputs.forEach(input => {
    const d = parseInt(input.dataset.day);
    const p = parseInt(input.dataset.period);
    newSchedule[d][p] = input.value.trim();
  });

  APP.schedule = newSchedule;
  localStorage.setItem('user_schedule', JSON.stringify(newSchedule));

  renderSchedulePreview();
  showToast('✅ 课表已保存！AI规划将据此优化 📚');
}

// 渲染课表预览标签（个人面板底部）
function renderSchedulePreview() {
  const preview = document.getElementById('schedulePreview');
  if (!APP.schedule) { preview.innerHTML = ''; return; }

  const tags = [];
  const seen = new Set();
  for (let d = 0; d < 6; d++) {
    for (let p = 0; p < 5; p++) {
      const course = (APP.schedule[d] && APP.schedule[d][p]) || '';
      if (course && !seen.has(course)) {
        seen.add(course);
        // 统计每周几节
        let count = 0;
        for (let dd = 0; dd < 6; dd++)
          for (let pp = 0; pp < 5; pp++)
            if ((APP.schedule[dd] && APP.schedule[dd][pp]) === course) count++;
        tags.push({ name: course, count });
      }
    }
  }
  if (tags.length === 0) {
    preview.innerHTML = '<span style="font-size:11px;color:#999;">暂无课程，点击上方展开填写</span>';
    return;
  }
  preview.innerHTML = tags.map(t =>
    `<span class="schedule-tag">📖 ${t.name}${t.count > 1 ? ` ×${t}节` : ''}</span>`
  ).join('');
}

// 将课表格式化为AI可读文本
function getScheduleText() {
  if (!APP.schedule) return '（尚未设置课表）';
  const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六'];
  const periodLabels = ['1-2节(8:00)', '3-4节(10:00)', '5-6节(14:00)', '7-8节(16:00)', '9-10节(19:00)'];
  let lines = [];
  for (let d = 0; d < 6; d++) {
    const courses = [];
    for (let p = 0; p < 5; p++) {
      const c = (APP.schedule[d] && APP.schedule[d][p]) || '';
      if (c) courses.push(`${periodLabels[p]}:${c}`);
    }
    if (courses.length > 0) {
      lines.push(`${dayNames[d]}：${courses.join('、')}`);
    }
  }
  return lines.length > 0 ? lines.join('\n') : '（暂无课程安排）';
}

// ============================================================
// 8. Tab 切换
// ============================================================

function switchTab(tab) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  document.getElementById(`tab-${tab}`).classList.add('active');
  document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

  // 关闭所有面板
  document.getElementById('notifPanel').classList.remove('open');
  document.getElementById('profilePanel').classList.remove('open');
}

// ============================================================
// 9. 首页渲染
// ============================================================

function renderTaskPreview() {
  const container = document.getElementById('taskPreviewList');
  const urgent = APP.tasks.filter(t => !t.done && t.priority === 'urgent').slice(0, 3);
  if (!urgent.length) {
    container.innerHTML = '<div class="empty-state" style="padding:12px 0"><p>今天暂无紧急任务 🎉</p></div>';
    return;
  }
  container.innerHTML = urgent.map(t => `
    <div class="task-preview-item ${t.priority}" onclick="switchTab('plan')">
      <div class="task-info">
        <div class="task-title">${t.title}</div>
        <div class="task-deadline">📅 ${t.deadline}</div>
      </div>
      <span class="task-priority-tag tag-${t.priority}">${{urgent:'紧急',normal:'普通',low:'宽松'}[t.priority]}</span>
    </div>
  `).join('');
}

function renderNewsPreview() {
  const container = document.getElementById('newsPreviewList');
  const items = APP.news.slice(0, 3);
  container.innerHTML = items.map(n => `
    <div class="news-preview-item" onclick="switchTab('campus')">
      <div class="news-preview-title">${n.title}</div>
      <div class="news-preview-meta">
        <span class="news-type-tag tag-${n.type}">${newsTypeLabel(n.type)}</span>
        <span>${n.time}</span>
        ${n.deadline ? `<span style="color:var(--accent)">截止 ${n.deadline}</span>` : ''}
      </div>
    </div>
  `).join('');
}

function renderFoodPreview() {
  const container = document.getElementById('foodPreviewList');
  const items = APP.foods.slice(0, 2);
  container.innerHTML = items.map(f => `
    <div class="food-preview-item">
      <div class="food-emoji">${f.emoji}</div>
      <div class="food-info">
        <div class="food-name">${f.name}</div>
        <div class="food-meta">${f.location} · ${f.price}</div>
      </div>
      <div class="food-score">⭐ ${f.rating}</div>
    </div>
  `).join('');
}

// ============================================================
// 10. AI规划 — DeepSeek API对接
// ============================================================

function handleChatKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendChatMessage();
  }
}

function sendQuickPrompt(text) {
  document.getElementById('chatInput').value = text;
  sendChatMessage();
}

async function sendChatMessage() {
  const input = document.getElementById('chatInput');
  const msg = input.value.trim();
  if (!msg) return;

  input.value = '';
  appendUserMsg(msg);
  const typingId = appendTypingIndicator();

  if (!APP.apiKey) {
    removeTyping(typingId);
    appendAIMsg('⚠️ 请先配置 DeepSeek API Key，点击顶部提示栏的"配置"按钮，或者在弹出的配置窗口中填入你的 API Key，才能使用AI规划功能哦～');
    return;
  }

  try {
    const reply = await callDeepSeekAPI(msg);
    removeTyping(typingId);
    appendAIMsg(reply);
  } catch (err) {
    removeTyping(typingId);
    appendAIMsg(`😓 AI连接出现问题：${err.message}。请检查 API Key 是否正确，或稍后再试。`);
  }
}

async function callDeepSeekAPI(userMsg) {
  const systemPrompt = `你是"校智规"的AI学业规划助手，专门服务于大学生。
当前用户信息：姓名${APP.user.name}，${APP.user.major}专业，${APP.user.grade}，目标：${APP.user.goal}。
当前任务列表：${APP.tasks.filter(t=>!t.done).map(t=>t.title).join('、') || '暂无任务'}。
用户课表安排：
${getScheduleText()}

【重要】规划时必须结合用户的课表空余时间！
如果课表显示某时间段有课，不要在该时段安排其他学习任务。
优先利用课表中的空白时段（无课时间）来安排复习、刷题、备赛等任务。

你的职责：
1. 根据用户情况+课表空闲时间制定学业规划、备赛计划、学习计划
2. 帮用户拆解任务、设置优先级，标注建议放在哪个空余时段
3. 提供劳逸结合的生活建议
4. 用年轻化、亲切的语言回复
5. 回复尽量简洁有条理，使用emoji增加亲切感
6. 不要回复与校园学习生活无关的内容`;

  APP.chatHistory.push({ role: 'user', content: userMsg });

  // 保持最近10条对话上下文
  const messages = [
    { role: 'system', content: systemPrompt },
    ...APP.chatHistory.slice(-10)
  ];

  const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${APP.apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error?.message || `HTTP ${res.status}`);
  }

  const data = await res.json();
  const reply = data.choices[0].message.content;
  APP.chatHistory.push({ role: 'assistant', content: reply });
  return reply;
}

function appendUserMsg(text) {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'chat-msg user';
  div.innerHTML = `
    <div class="msg-avatar"><i class="fas fa-user"></i></div>
    <div class="msg-bubble">${escapeHtml(text)}</div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appendAIMsg(text) {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = 'chat-msg ai';
  // 简单Markdown渲染：换行、加粗
  const formatted = text
    .replace(/\n/g, '<br/>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/•/g, '•');
  div.innerHTML = `
    <div class="msg-avatar"><i class="fas fa-robot"></i></div>
    <div class="msg-bubble">${formatted}</div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appendTypingIndicator() {
  const container = document.getElementById('chatMessages');
  const div = document.createElement('div');
  const id = 'typing-' + Date.now();
  div.id = id;
  div.className = 'chat-msg ai';
  div.innerHTML = `
    <div class="msg-avatar"><i class="fas fa-robot"></i></div>
    <div class="msg-bubble msg-typing">AI正在思考
      <div class="loading-dots"><span></span><span></span><span></span></div>
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return id;
}

function removeTyping(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

// ============================================================
// 11. 任务管理
// ============================================================

function renderTaskList() {
  const container = document.getElementById('taskList');
  let tasks = [...APP.tasks];

  if (APP.taskFilter === 'urgent') tasks = tasks.filter(t => t.priority === 'urgent' && !t.done);
  else if (APP.taskFilter === 'normal') tasks = tasks.filter(t => t.priority !== 'urgent' && !t.done);
  else if (APP.taskFilter === 'done') tasks = tasks.filter(t => t.done);
  else tasks = tasks.filter(t => APP.taskFilter !== 'all' ? true : true);

  if (!tasks.length) {
    container.innerHTML = '<div class="empty-state"><i class="fas fa-check-circle"></i><p>没有相关任务</p></div>';
    return;
  }

  container.innerHTML = tasks.map(t => `
    <div class="task-item priority-${t.priority} ${t.done ? 'done' : ''}" id="task-${t.id}">
      <div class="task-checkbox ${t.done ? 'checked' : ''}" onclick="toggleTask(${t.id})"></div>
      <div class="task-info" style="flex:1">
        <div class="task-title">${t.title}</div>
        <div class="task-deadline">📅 ${t.deadline} · <span class="task-priority-tag tag-${t.priority}">${{urgent:'紧急',normal:'普通',low:'宽松'}[t.priority]}</span></div>
      </div>
      <button class="task-del" onclick="deleteTask(${t.id})"><i class="fas fa-trash-alt"></i></button>
    </div>
  `).join('');
}

function filterTasks(filter, btn) {
  APP.taskFilter = filter;
  document.querySelectorAll('.task-filter .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderTaskList();
}

function toggleTask(id) {
  const task = APP.tasks.find(t => t.id === id);
  if (task) {
    task.done = !task.done;
    renderTaskList();
    renderTaskPreview();
    const done = APP.tasks.filter(t => t.done).length;
    document.getElementById('statTasks').textContent = APP.tasks.filter(t => !t.done).length;
  }
}

function deleteTask(id) {
  APP.tasks = APP.tasks.filter(t => t.id !== id);
  renderTaskList();
  renderTaskPreview();
  showToast('任务已删除');
}

function showAddTaskModal() {
  // 设置默认截止日期为明天
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  document.getElementById('newTaskDeadline').value = tomorrow.toISOString().split('T')[0];
  openModal('addTaskModal');
}

function addTask() {
  const name = document.getElementById('newTaskName').value.trim();
  if (!name) { showToast('请输入任务名称'); return; }

  const task = {
    id: Date.now(),
    title: name,
    deadline: document.getElementById('newTaskDeadline').value || '待定',
    priority: document.getElementById('newTaskPriority').value,
    category: document.getElementById('newTaskCategory').value,
    done: false,
  };
  APP.tasks.unshift(task);
  renderTaskList();
  renderTaskPreview();
  closeModal('addTaskModal');
  document.getElementById('newTaskName').value = '';
  showToast('任务已添加 ✅');
}

// ============================================================
// 12. 校园资讯
// ============================================================

function renderNewsList() {
  const container = document.getElementById('newsList');
  let items = APP.news;
  if (APP.newsFilter !== 'all') items = items.filter(n => n.type === APP.newsFilter);

  if (!items.length) {
    container.innerHTML = '<div class="empty-state"><i class="fas fa-newspaper"></i><p>暂无相关资讯</p></div>';
    return;
  }

  container.innerHTML = items.map(n => `
    <div class="news-card">
      <div class="news-card-header">
        <div class="news-card-title">${n.title}</div>
        <span class="news-type-tag tag-${n.type}">${newsTypeLabel(n.type)}</span>
      </div>
      <div class="news-card-body">${n.content}</div>
      <div class="news-card-footer">
        <span>${n.publisher} · ${n.time}</span>
        ${n.deadline ? `<span class="news-deadline">⏰ 截止 ${n.deadline}</span>` : ''}
      </div>
    </div>
  `).join('');
}

function filterNews(filter, btn) {
  APP.newsFilter = filter;
  document.querySelectorAll('.news-filter .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderNewsList();
}

function newsTypeLabel(type) {
  return { contest: '竞赛', lecture: '讲座', club: '社团', scholarship: '奖助', notice: '通知' }[type] || type;
}

function showPublishModal() {
  openModal('publishModal');
}

function publishNews() {
  const title = document.getElementById('newNewsTitle').value.trim();
  if (!title) { showToast('请填写标题'); return; }

  const news = {
    id: Date.now(),
    title,
    type: document.getElementById('newNewsType').value,
    deadline: document.getElementById('newNewsDeadline').value || null,
    content: document.getElementById('newNewsContent').value || '暂无详情',
    publisher: `${APP.user.name}（${APP.identity === 'club' ? '社团' : '分享者'}）`,
    time: '刚刚',
  };
  APP.news.unshift(news);
  renderNewsList();
  renderNewsPreview();
  closeModal('publishModal');
  showToast('发布成功 🎉');
}

// ============================================================
// 13. 美食推荐
// ============================================================

function renderFoodList() {
  const container = document.getElementById('foodList');
  let items = [...APP.foods];

  // 应用筛选
  if (APP.foodFilters.weather !== 'all') items = items.filter(f => f.weather === APP.foodFilters.weather || f.weather === 'all');
  if (APP.foodFilters.taste !== 'all') items = items.filter(f => f.taste === APP.foodFilters.taste || f.taste === 'all');
  if (APP.foodFilters.dist !== 'all') items = items.filter(f => f.dist === APP.foodFilters.dist);

  if (!items.length) {
    container.innerHTML = '<div class="empty-state"><i class="fas fa-utensils"></i><p>没有符合筛选条件的美食</p></div>';
    return;
  }

  // 按评分排序
  items.sort((a, b) => b.rating - a.rating);

  container.innerHTML = items.map(f => `
    <div class="food-card">
      <div class="food-card-emoji">${f.emoji}</div>
      <div class="food-card-info">
        <div class="food-card-name">${f.name}</div>
        <div class="food-card-location"><i class="fas fa-map-marker-alt"></i> ${f.location} · ${f.price}</div>
        <div class="food-card-tags">
          ${f.tags.map(t => `<span class="food-tag">${t}</span>`).join('')}
        </div>
        <div class="food-card-footer">
          <span class="food-rating">⭐ ${f.rating}</span>
          <span class="food-crowd">👥 ${f.crowdLevel}</span>
        </div>
        <div style="font-size:12px;color:var(--text-sub);margin-top:4px">${f.desc}</div>
      </div>
    </div>
  `).join('');
}

function setFoodFilter(type, value, btn) {
  APP.foodFilters[type] = value;
  const container = document.getElementById(`${type}FoodFilter`) ||
    btn.closest('.filter-group').querySelector('div');
  container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderFoodList();
}

function searchFood() {
  const q = document.getElementById('foodSearch').value.trim().toLowerCase();
  if (!q) { APP.foodFilters = { weather: 'all', taste: 'all', dist: 'all' }; renderFoodList(); return; }

  const container = document.getElementById('foodList');
  const items = APP.foods.filter(f =>
    f.name.includes(q) || f.desc.includes(q) || f.tags.some(t => t.includes(q)) ||
    (q.includes('清淡') && f.taste === 'light') ||
    (q.includes('减脂') && f.taste === 'diet') ||
    (q.includes('辣') && f.taste === 'spicy')
  );

  if (!items.length) {
    container.innerHTML = '<div class="empty-state"><i class="fas fa-search"></i><p>没有找到相关美食</p></div>';
    return;
  }

  container.innerHTML = items.map(f => `
    <div class="food-card">
      <div class="food-card-emoji">${f.emoji}</div>
      <div class="food-card-info">
        <div class="food-card-name">${f.name}</div>
        <div class="food-card-location">${f.location} · ${f.price}</div>
        <div class="food-card-tags">${f.tags.map(t => `<span class="food-tag">${t}</span>`).join('')}</div>
        <div class="food-card-footer">
          <span class="food-rating">⭐ ${f.rating}</span>
          <span class="food-crowd">👥 ${f.crowdLevel}</span>
        </div>
        <div style="font-size:12px;color:var(--text-sub);margin-top:4px">${f.desc}</div>
      </div>
    </div>
  `).join('');
}

// ============================================================
// 14. UGC评价
// ============================================================

function renderUGC() {
  const container = document.getElementById('ugcList');
  if (!APP.ugcList.length) {
    container.innerHTML = '<div class="empty-state"><i class="fas fa-comment"></i><p>暂无评价，来第一个发言吧！</p></div>';
    return;
  }
  container.innerHTML = APP.ugcList.map(u => `
    <div class="ugc-item">
      <div class="ugc-item-header">
        <span class="ugc-author">👤 ${u.author}</span>
        <span class="ugc-time">${u.time}</span>
      </div>
      <div class="ugc-text">${escapeHtml(u.text)}</div>
    </div>
  `).join('');
}

function submitUGC() {
  const input = document.getElementById('ugcInput');
  const text = input.value.trim();
  if (!text) { showToast('请输入评价内容'); return; }

  APP.ugcList.unshift({
    id: Date.now(),
    author: APP.user.name,
    time: '刚刚',
    text,
  });
  input.value = '';
  renderUGC();
  showToast('发布成功 ✅');
}

// ============================================================
// 15. 资源库
// ============================================================

function renderResList() {
  const container = document.getElementById('resList');
  let items = APP.resources;
  if (APP.resFilter !== 'all') items = items.filter(r => r.category === APP.resFilter);

  const q = document.getElementById('resSearch')?.value?.trim().toLowerCase() || '';
  if (q) items = items.filter(r => r.name.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q));

  if (!items.length) {
    container.innerHTML = '<div class="empty-state"><i class="fas fa-folder-open"></i><p>暂无相关资源</p></div>';
    return;
  }

  const catColors = { contest: '#ede9fe', study: '#dcfce7', club: '#dbeafe', sidejob: '#fef3c7' };
  const catTextColors = { contest: '#7c3aed', study: '#166534', club: '#1d4ed8', sidejob: '#92400e' };
  const catLabels = { contest: '竞赛', study: '学习', club: '社团', sidejob: '副业' };

  container.innerHTML = items.map(r => `
    <div class="res-card">
      <div class="res-card-header">
        <div class="res-card-title">${r.name}</div>
        <span class="res-card-cat" style="background:${catColors[r.category]};color:${catTextColors[r.category]}">${catLabels[r.category]}</span>
      </div>
      <div class="res-card-desc">${r.desc}</div>
      <div class="res-card-footer">
        <span>👤 ${r.uploader} · ⬇️ ${r.downloads} 次下载 · ${r.time}</span>
        ${r.link ? `<a class="res-download" href="${r.link}" target="_blank"><i class="fas fa-download"></i> 下载</a>` :
          `<span class="res-download" onclick="showToast('作者暂未提供下载链接')"><i class="fas fa-eye"></i> 查看</span>`}
      </div>
    </div>
  `).join('');
}

function filterResources(filter, btn) {
  APP.resFilter = filter;
  document.querySelectorAll('.res-categories .cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderResList();
}

function searchResources() {
  renderResList();
}

function showUploadModal() {
  openModal('uploadModal');
}

function uploadResource() {
  const name = document.getElementById('newResName').value.trim();
  if (!name) { showToast('请填写资源名称'); return; }

  const res = {
    id: Date.now(),
    name,
    category: document.getElementById('newResCategory').value,
    desc: document.getElementById('newResDesc').value || '暂无简介',
    link: document.getElementById('newResLink').value || '',
    uploader: APP.user.name,
    downloads: 0,
    time: '刚刚',
  };
  APP.resources.unshift(res);
  renderResList();
  closeModal('uploadModal');
  showToast('资源上传成功 🎉');
}

// ============================================================
// 16. API Key 配置
// ============================================================

function showApiConfig() {
  openModal('apiConfigModal');
  document.getElementById('apiKeyInput').value = APP.apiKey;
}

function saveApiKey() {
  const key = document.getElementById('apiKeyInput').value.trim();
  if (!key) { showToast('请输入 API Key'); return; }
  APP.apiKey = key;
  localStorage.setItem('deepseek_api_key', key);
  closeModal('apiConfigModal');
  document.getElementById('apiConfigTip').style.display = 'none';
  showToast('API Key 已保存 ✅ AI功能已激活！');
}

// ============================================================
// 17. 工具函数
// ============================================================

function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
  return text.replace(/[&<>"']/g, m => map[m]);
}
