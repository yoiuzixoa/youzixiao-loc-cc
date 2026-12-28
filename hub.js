// 作品数据与原有图标
const ICONS = {
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-6"/>',
  compass: '<circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8"/>',
  wallet: '<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5"/><path d="M17 13h.01"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h4"/>',
  scale: '<path d="M12 3v18M5 7h14M6 7 3 13a3 3 0 0 0 6 0L6 7Zm12 0-3 6a3 3 0 0 0 6 0l-3-6Z"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10z"/>',
  activity: '<path d="M22 12h-4l-3 8-6-16-3 8H2"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/>',
  searchFile: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><circle cx="11" cy="14" r="2.5"/><path d="m14.5 17.5-1.8-1.8"/>',
  cloud: '<path d="M17.5 19H7a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 17.3 9.5 3.5 3.5 0 0 1 17.5 19Z"/>',
  waves: '<path d="M2 8c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 14c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  flame: '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4Z"/>',
  snowflake: '<path d="M12 2v20M4.93 4.93l14.14 14.14M2 12h20M4.93 19.07 19.07 4.93"/>',
  puzzle: '<path d="M14 4a2 2 0 1 0-4 0H6a2 2 0 0 0-2 2v4a2 2 0 1 1 0 4v4a2 2 0 0 0 2 2h4a2 2 0 1 0 4 0h4a2 2 0 0 0 2-2v-4a2 2 0 1 1 0-4V6a2 2 0 0 0-2-2h-4z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  arrowRight: '<path d="M5 12h14M13 5l7 7-7 7"/>',
  extLink: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'
};

function svgIcon(name, size) {
  var s = size || 18;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.zap) + '</svg>';
}

const PROJECTS = [
  // 实用工具 (9)
  {
    id: "datalens",
    scene: "桌面推荐",
    featured: "primary",
    title: "DataLens Local 数据分析看板",
    subtitle: "拖入 CSV 或 Excel，查看字段统计、筛选数据并生成图表。文件在本地处理。",
    category: "tool",
    categoryLabel: "实用工具",
    icon: "chart",
    meta: "CSV / Excel 本地解析",
    url: "./apps/datalens/",
    cta: "打开看板"
  },
  {
    id: "life-sandbox",
    scene: "桌面推荐",
    featured: "secondary",
    title: "人生大额决策沙盘",
    subtitle: "买房、换车、跳槽或进修前的量化推演，直观对照现金流与长期机会成本。",
    category: "tool",
    categoryLabel: "实用工具",
    icon: "compass",
    meta: "财务推演",
    url: "./apps/life-sandbox/",
    cta: "开始推演"
  },
  {
    id: "ai-quota",
    scene: "手机友好",
    title: "AI 额度管家",
    subtitle: "集中记录各家 AI 服务的剩余额度、有效期与建议消耗顺序，避免免费或付费配额过期浪费。",
    category: "tool",
    categoryLabel: "实用工具",
    icon: "zap",
    meta: "浏览器本地存储",
    url: "./apps/ai-quota/",
    cta: "打开工具"
  },
  {
    id: "impulse-cost",
    scene: "手机友好",
    title: "冲动消费真实代价透视器",
    subtitle: "把想买的商品折算为真实工作小时与复利机会成本，帮你三秒冷静做决定。",
    category: "tool",
    categoryLabel: "实用工具",
    icon: "wallet",
    meta: "消费决策",
    url: "./apps/impulse-cost/",
    cta: "打开工具"
  },
  {
    id: "real-wage-tax",
    scene: "手机友好",
    title: "真实时薪 & 年终奖避税工具箱",
    subtitle: "计入通勤与加班成本计算真实时薪，对比年终奖单独计税与并入综合所得的最优方案。",
    category: "tool",
    categoryLabel: "实用工具",
    icon: "calc",
    meta: "职场算账",
    url: "./apps/real-wage-tax/",
    cta: "打开工具"
  },
  {
    id: "negotiation-sim",
    scene: "手机友好",
    title: "职场与生活谈判博弈模拟器",
    subtitle: "围绕谈薪、租房、合作等真实谈判场景做多轮推演，提前演练底线与回应话术。",
    category: "tool",
    categoryLabel: "实用工具",
    icon: "scale",
    meta: "策略演练",
    url: "./apps/negotiation-sim/",
    cta: "开始演练"
  },
  {
    id: "chen-guang-town",
    scene: "手机友好",
    title: "晨光小镇 · RPG 习惯养成",
    subtitle: "把日常习惯打卡变成小镇建设与角色成长，给早起、运动与学习持续的正向反馈。",
    category: "tool",
    categoryLabel: "实用工具",
    icon: "home",
    meta: "游戏化习惯",
    url: "./apps/chen-guang-town/",
    cta: "进入小镇"
  },
  {
    id: "rehablab",
    scene: "桌面推荐",
    title: "RehabLab 肌肉康复训练可视化",
    subtitle: "在人体肌群图谱上快速定位酸痛或目标部位，查看对应的拉伸、激活与康复建议。",
    category: "tool",
    categoryLabel: "实用工具",
    icon: "activity",
    meta: "肌群图谱",
    url: "./apps/rehablab/",
    cta: "打开图谱"
  },
  {
    id: "micro-habit",
    scene: "手机友好",
    title: "保底微习惯看板",
    subtitle: "极简低压力的每日最低保底打卡看板，专注保持连续不断档的小步推进。",
    category: "tool",
    categoryLabel: "实用工具",
    icon: "check",
    meta: "离线打卡",
    url: "./apps/micro-habit/",
    cta: "打开看板"
  },

  // 网页游戏 (9)
  {
    id: "cashflow",
    scene: "桌面推荐",
    featured: "secondary",
    title: "现金流 · 当代青年版",
    subtitle: "暖调桌游风财商策略网页游戏，在收支与资产选择中体验跳出老鼠赛跑。",
    category: "game",
    categoryLabel: "网页游戏",
    icon: "dice",
    meta: "财商策略桌游",
    url: "./apps/cashflow/",
    cta: "开始游玩"
  },
  {
    id: "ai-mystery",
    scene: "手机友好",
    title: "AI 悬疑推理游戏",
    subtitle: "沉浸式文字探案网页游戏，搜集线索、盘问嫌疑人并拼凑完整事件真相。",
    category: "game",
    categoryLabel: "网页游戏",
    icon: "searchFile",
    meta: "文字探案",
    url: "./games/ai-mystery/",
    cta: "开始游玩"
  },
  {
    id: "mist-harbor",
    scene: "手机友好",
    title: "迷雾档案 · 雾港市",
    subtitle: "海雾笼罩的都市怪谈互动推理故事，你的每一次抉择都会改变最终结局。",
    category: "game",
    categoryLabel: "网页游戏",
    icon: "cloud",
    meta: "互动叙事",
    url: "./games/mist-harbor/",
    cta: "开始游玩"
  },
  {
    id: "deep-sea-parkour",
    scene: "桌面推荐",
    title: "深海星梦跑酷",
    subtitle: "在微光深海与星光轨道间闪避跳跃的轻快节奏网页跑酷小游戏。",
    category: "game",
    categoryLabel: "网页游戏",
    icon: "waves",
    meta: "Canvas 跑酷",
    url: "./games/deep-sea-parkour/",
    cta: "开始游玩"
  },
  {
    id: "sunset-coast",
    scene: "桌面推荐",
    title: "落日海岸",
    subtitle: "伴着海岸晚霞一路向前的复古街机风网页驾驶小游戏。",
    category: "game",
    categoryLabel: "网页游戏",
    icon: "sun",
    meta: "街机驾驶",
    url: "./games/sunset-coast/",
    cta: "开始游玩"
  },
  {
    id: "night-boxer",
    scene: "桌面推荐",
    title: "夜港拳王",
    subtitle: "霓虹夜港拳台对决，考验闪避时机与连击节奏的轻量格斗小游戏。",
    category: "game",
    categoryLabel: "网页游戏",
    icon: "flame",
    meta: "节奏格斗",
    url: "./games/night-boxer/",
    cta: "开始游玩"
  },
  {
    id: "frostline",
    scene: "桌面推荐",
    title: "霜线 · FROSTLINE",
    subtitle: "极寒防线题材网页策略生存体验，在有限资源下守住最后的据点。",
    category: "game",
    categoryLabel: "网页游戏",
    icon: "snowflake",
    meta: "策略生存",
    url: "./games/frostline/",
    cta: "开始游玩"
  },
  {
    id: "word-craft",
    scene: "手机友好",
    title: "单词造物（离线试玩版）",
    subtitle: "通过拆解与组合英文词汇创造万物的创意文字合成网页试玩版。",
    category: "game",
    categoryLabel: "网页游戏",
    icon: "puzzle",
    meta: "文字合成",
    url: "./games/word-craft/",
    cta: "开始游玩"
  },
  {
    id: "word-roam",
    scene: "手机友好",
    title: "词间漫游",
    subtitle: "边闯关边巩固词汇的轻量互动英语学习网页小游戏。",
    category: "game",
    categoryLabel: "网页游戏",
    icon: "book",
    meta: "英语闯关",
    url: "./games/word-roam/",
    cta: "开始游玩"
  },

  // 互动学习 (1)
  {
    id: "chord-planet",
    scene: "手机友好",
    title: "和弦星球 · 互动乐理入门",
    subtitle: "内置实时发声键盘的零基础乐理网页，边点边听理解音程、三和弦与经典走向。",
    category: "learn",
    categoryLabel: "互动学习",
    icon: "music",
    meta: "Web Audio 发声",
    url: "./apps/chord-planet/",
    cta: "打开学习"
  },

  // Android App (2)
  {
    id: "fandian-android",
    scene: "安卓手机",
    title: "饭点（Fandian）Android",
    subtitle: "暖米白杂志风原生安卓离线菜谱与个人饮食管理 App，内置 450 道高清家常菜与多端同步。",
    category: "android",
    categoryLabel: "Android App",
    icon: "phone",
    meta: "Kotlin · APK 下载",
    url: "https://github.com/yoiuzixoa/fandian-android/releases",
    external: true,
    cta: "GitHub Releases"
  },
  {
    id: "fitness-coach-android",
    scene: "安卓手机",
    title: "健身助手（FitnessCoach）Android",
    subtitle: "原生安卓居家徒手健身与 AI 饮食规划 App，无广告、日常训练与打卡 100% 离线可用。",
    category: "android",
    categoryLabel: "Android App",
    icon: "phone",
    meta: "Kotlin · APK 下载",
    url: "https://github.com/yoiuzixoa/fitness-coach-android/releases",
    external: true,
    cta: "GitHub Releases"
  }
];

const els = {
  featuredSection: document.getElementById("featuredSection"),
  featuredGrid: document.getElementById("featuredGrid"),
  recentBar: document.getElementById("recentBar"),
  recentList: document.getElementById("recentList"),
  catalog: document.getElementById("catalogContainer"),
  empty: document.getElementById("emptyState"),
  searchBox: document.getElementById("searchBox"),
  searchInput: document.getElementById("searchInput"),
  searchClear: document.getElementById("searchClear"),
  resetFilter: document.getElementById("resetFilter"),
  viewGrid: document.getElementById("viewGrid"),
  viewList: document.getElementById("viewList"),
  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  themeLabel: document.getElementById("themeLabel"),
  tabs: document.querySelectorAll(".tab-btn")
};

// 主题切换
function syncThemeUI() {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  els.themeToggle.setAttribute("aria-label",dark?"切换到浅色":"切换到深色");
  els.themeLabel.textContent = dark ? "浅色" : "深色";
  els.themeIcon.innerHTML = dark
    ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
    : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
}

els.themeToggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try { localStorage.setItem("yzx_theme", next); } catch (e) {}
  syncThemeUI();
});
syncThemeUI();


function read(key) {
  try {return localStorage.getItem('yzx_'+key)} catch {return null}
}
function save(key,value) {
  try {localStorage.setItem('yzx_'+key,value);return true} catch {return false}
}
function storedIds(key){
  try {
    const ids=JSON.parse(read(key));
    return Array.isArray(ids) ? [...new Set(ids.filter(id=>PROJECTS.some(p=>p.id===id)))] : [];
  } catch {return []}
}
const state={query:'',filter:'all',view:read('view')==='list'?'list':'grid',stars:storedIds('stars')};
const statusEl=document.getElementById('status');
const icon=p=>`<span class="item-icon">${svgIcon(p.icon,20)}</span>`;
const action=p=>`<span class="action">${p.external?'下载 APK':p.cta} ${svgIcon(p.external?'extLink':'arrowRight',16)}</span>`;
const link=p=>`href="${p.url}" data-open-id="${p.id}" target="_blank" rel="noopener" aria-label="${p.title}，${p.cta}（新窗口）"`;
const star=p=>{
  const chosen=state.stars.includes(p.id);
  return `<button class="star" data-star="${p.id}" aria-label="星标收藏 ${p.title}" aria-pressed="${chosen}" title="${chosen?'取消星标':'星标置顶'}">
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" fill="${chosen?'currentColor':'none'}"><path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z"/></svg></button>`;
};
function featured(){
  const main=PROJECTS.find(p=>p.featured==='primary');
  const more=PROJECTS.filter(p=>p.featured==='secondary');
  els.featuredGrid.innerHTML=`<article class="primary">
    <a ${link(main)}>
      <div class="copy"><span class="kicker">${icon(main)} ${main.meta}</span>
      <h3>${main.title}</h3><p>${main.subtitle}</p>${action(main)}</div>
      <img src="/chart.svg" alt="" width="182" height="132">
    </a>${star(main)}</article>
    <div class="stack">${more.map(p=>`<article><a ${link(p)}>${icon(p)}<div><h3>${p.title}</h3><p>${p.subtitle}</p></div></a>${star(p)}</article>`).join('')}</div>`;
}
function recent(){
  const items=storedIds('recent').slice(0,5).map(id=>PROJECTS.find(p=>p.id===id));
  els.recentBar.hidden=!items.length||els.featuredSection.hidden;
  els.recentList.innerHTML=items.map(p=>`<a ${link(p)}>${p.title}</a>`).join('');
}
const matches=(p,f)=>f==='all'||(f==='stars'?state.stars.includes(p.id):p.category===f);
function render(){
  const q=state.query.trim().toLowerCase();
  const results=PROJECTS.filter(p=>[p.id,p.title,p.categoryLabel,p.subtitle,p.scene,p.meta].join(' ').toLowerCase().includes(q));
  const items=results.filter(p=>matches(p,state.filter)).sort((a,b)=>state.stars.indexOf(b.id)-state.stars.indexOf(a.id));
  els.searchBox.classList.toggle('has-value',!!state.query);
  els.featuredSection.hidden=!!q||state.filter!=='all';
  recent();
  for(const btn of els.tabs){
    const f=btn.dataset.filter;
    btn.setAttribute('aria-pressed',String(state.filter===f));
    btn.dataset.label??=btn.textContent;
    btn.innerHTML=btn.dataset.label+' <span>'+results.filter(p=>matches(p,f)).length+'</span>';
  }
  const list=state.view==='list';
  els.viewGrid.setAttribute('aria-pressed',String(!list));
  els.viewList.setAttribute('aria-pressed',String(list));
  statusEl.textContent=items.length+' 项';
  els.catalog.className=list?'catalog-list':'catalog-grid';
  els.catalog.innerHTML=items.map(p=>`<article class="entry">
    <a ${link(p)}>
      <div class="identity">${icon(p)}<span>${p.categoryLabel}</span></div>
      <h3>${p.title}</h3><p>${p.subtitle}</p>
      <span class="scene">${svgIcon(p.scene==='桌面推荐'?'desktop':'phone',15)}${p.scene}</span>${action(p)}
    </a>${star(p)}</article>`).join('');
  els.empty.hidden=items.length>0;
  const noStars=state.filter==='stars'&&!state.stars.length;
  els.empty.querySelector('h3').textContent=noStars?'还没有星标作品':'没有匹配的作品';
  els.empty.querySelector('p').textContent=noStars?'点亮作品旁的星标，就能在这里找到它。':'换个关键词，或清空搜索并回到全部分类。';
}
ICONS.desktop='<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M12 17v4M8 21h8"/>';
document.addEventListener('click',e=>{
  const a=e.target.closest('a[data-open-id]');
  if(a){
    const id=a.dataset.openId;
    save('recent',JSON.stringify([id,...storedIds('recent').filter(x=>x!==id)].slice(0,5)));
    setTimeout(recent,0);
  }
  const btn=e.target.closest('[data-star]');
  if(!btn)return;
  const id=btn.dataset.star, box=btn.closest('#featuredGrid')||els.catalog;
  const removing=state.stars.includes(id);
  state.stars=removing?state.stars.filter(x=>x!==id):[...state.stars,id];
  const saved=save('stars',JSON.stringify(state.stars));
  const next=btn.closest('article').nextElementSibling||btn.closest('article').previousElementSibling;
  const fallback=next?.querySelector('[data-star]')?.dataset.star;
  featured();render();
  const focus=box.querySelector('[data-star="'+id+'"]')||box.querySelector('[data-star="'+fallback+'"]')||els.resetFilter;
  focus.focus({preventScroll:true});
  if(!e.detail)focus.scrollIntoView({block:'nearest'});
  statusEl.textContent=saved?(removing?'已取消星标':'已置顶'):'仅本次有效';
});
els.tabs.forEach(btn=>btn.onclick=()=>{
  state.filter=btn.dataset.filter;render();
  btn.scrollIntoView({block:'nearest',inline:'nearest'});
});
for(const [btn,view] of [[els.viewGrid,'grid'],[els.viewList,'list']])btn.onclick=()=>{
  state.view=view;save('view',view);render();
};
function search(value){
  state.query=value;render();
  window.scrollTo(0,0);
}
els.searchInput.oninput=()=>search(els.searchInput.value);
els.searchClear.onclick=()=>{els.searchInput.value='';search('');els.searchInput.focus()};
els.resetFilter.onclick=()=>{state.filter='all';els.searchClear.click();els.tabs[0].parentNode.scrollLeft=0};
document.addEventListener('keydown',e=>{
  if(e.isComposing||e.metaKey||e.altKey||e.ctrlKey)return;
  if(e.key==='/'&&!e.target.matches('input,textarea,[contenteditable]')){
    e.preventDefault();els.searchInput.focus();els.searchInput.select();
  }else if(e.key==='Escape'&&e.target===els.searchInput){
    e.preventDefault();els.searchClear.click();
  }
});
window.addEventListener('storage',e=>{
  if(e.key==='yzx_stars'){state.stars=storedIds('stars');featured();render()}
  if(e.key==='yzx_recent')recent();
});
featured();render();

