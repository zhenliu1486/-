/* ============ F22 前端路由与渲染 ============ */
const view = document.getElementById("view");
const modalRoot = document.getElementById("modal-root");
const state = { cat: "all", sort: "latest", q: "", profileTab: "works" };

const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || "未分类";

function toast(msg) {
  const root = document.getElementById("toast-root");
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  root.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

/* ---------- 通用小组件 ---------- */
function emptyHTML(title, sub) {
  return `<div class="empty"><h3>${title}</h3><p>${sub}</p></div>`;
}

function postCard(p) {
  return `
  <a class="card" href="#/post/${p.id}">
    <div class="card-img"><img src="${p.image}" alt="${esc(p.title)}" loading="lazy" /></div>
  </a>`;
}

function grid(posts) {
  if (!posts.length) return emptyHTML("这里还没有作品", "换个筛选条件看看，或成为第一个上传的人。");
  return `<div class="work-grid">${posts.map(postCard).join("")}</div>`;
}

/* ---------- 滚动渐显 ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add("revealed");
      revealObserver.unobserve(en.target);
    }
  });
}, { threshold: 0.1 });

function observeReveals() {
  const items = view.querySelectorAll(".card-img, .tag-card");
  items.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 3) * 60}ms`;
    revealObserver.observe(el);
  });
}

/* ---------- 快门闪光（按下快门的呼应） ---------- */
function shutterFlash() {
  const f = document.getElementById("shutter-flash");
  if (!f) return;
  f.classList.add("on");
  setTimeout(() => f.classList.remove("on"), 70);
}

/* ---------- 详情页手势：左右滑切换 / 下滑返回 / 双击点赞 ---------- */
function bindDetailGestures(p) {
  const img = document.getElementById("detail-img");
  if (!img) return;
  const posts = Store.getPosts();
  const idx = posts.findIndex((x) => x.id === p.id);
  const go = (dir) => {
    const n = posts[(idx + dir + posts.length) % posts.length];
    if (n) location.hash = `#/post/${n.id}`;
  };

  let sx = 0, sy = 0;
  img.addEventListener("touchstart", (e) => {
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY;
  }, { passive: true });
  img.addEventListener("touchend", (e) => {
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (dy > 60 && Math.abs(dy) > Math.abs(dx)) location.hash = "#/discover";
  }, { passive: true });

  img.addEventListener("dblclick", () => {
    requireLogin(() => { Store.toggleLike(p.id, Store.getCurrentUser().id); renderPost(p.id); })();
  });

  const onKey = (e) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  };
  if (img._keyCleanup) img._keyCleanup();
  window.addEventListener("keydown", onKey);
  img._keyCleanup = () => window.removeEventListener("keydown", onKey);
}

/* ---------- 像素方块字标（参考图的方块粗体） ---------- */
function pixelMarkSVG(block, gap, color) {
  const gw = 5, gh = 7, adv = gw * block + gap;
  const F = ["#####", "#....", "#....", "####.", "#....", "#....", "#...."];
  const TWO = [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"];
  const glyphs = [F, TWO, TWO];
  let rects = "";
  glyphs.forEach((g, gi) => {
    g.forEach((row, y) => {
      [...row].forEach((c, x) => {
        if (c === "#") rects += `<rect x="${gi * adv + x * block}" y="${y * block}" width="${block}" height="${block}"/>`;
      });
    });
  });
  const w = adv * 2 + gw * block;
  return `<svg viewBox="0 0 ${w} ${gh * block}" fill="${color}" aria-hidden="true">${rects}</svg>`;
}

function renderPixelLogo() {
  const host = document.getElementById("pixel-logo");
  if (host) host.innerHTML = pixelMarkSVG(5, 2, "#1d1c19");
}

/* ---------- 头部操作区 ---------- */
function renderHeaderActions() {
  const root = document.getElementById("header-actions");
  const u = Store.getCurrentUser();
  if (u) {
    root.innerHTML = `
      <a class="avatar" style="background:${u.color}" href="#/profile/${u.id}" title="${esc(u.nickname)}">${esc((u.nickname[0] || "U").toUpperCase())}</a>
      <button class="btn btn-sm" id="btn-logout">退出</button>`;
    document.getElementById("btn-logout").onclick = () => { Store.logout(); toast("已退出登录"); route(); };
  } else {
    root.innerHTML = `<button class="btn" id="btn-login">登录 / 注册</button>`;
    document.getElementById("btn-login").onclick = openAuthModal;
  }
}

/* ---------- 视图：首页（动态纵深主视觉） ---------- */
function renderHome() {
  view.innerHTML = `
  <section class="hero-stage" id="hero-stage">
    <div class="stage-glow"></div>
    <div class="stage-grid"></div>
    <div class="stage-plane plane-1"></div>
    <div class="stage-plane plane-2"></div>
    <div class="stage-plane plane-3"></div>
    <div class="stage-art-wrap" id="art-wrap">
      <img class="stage-art" src="assets/posters/spatial-f22.jpg" alt="F22 几何构成" />
    </div>
    <div class="stage-name">视觉联盟</div>
  </section>`;
  initHeroParallax();
}

/* ---------- 主页指针视差：多层纵深 + 3D 倾斜 ---------- */
function initHeroParallax() {
  const stage = document.getElementById("hero-stage");
  const wrap = document.getElementById("art-wrap");
  if (!stage || !wrap) return;
  const planes = [...stage.querySelectorAll(".stage-plane")];

  const onMove = (e) => {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    wrap.style.transform =
      `rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translate3d(${x * 12}px, ${y * 12}px, 0)`;
    planes.forEach((p, i) => {
      p.style.translate = `${x * (i + 1) * 14}px ${y * (i + 1) * 14}px`;
    });
  };
  const onLeave = () => {
    wrap.style.transform = "";
    planes.forEach((p) => (p.style.translate = ""));
  };
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerleave", onLeave);
}

/* ---------- 视图：发现 ---------- */
function filteredPosts() {
  let posts = Store.getPosts();
  if (state.cat !== "all") posts = posts.filter((p) => p.category === state.cat);
  if (state.q) {
    const q = state.q.toLowerCase();
    posts = posts.filter((p) =>
      [p.title, p.desc, p.authorName, p.location, ...p.tags].join(" ").toLowerCase().includes(q)
    );
  }
  if (state.sort === "likes") posts.sort((a, b) => b.likes.length - a.likes.length);
  else if (state.sort === "favs") posts.sort((a, b) => b.favorites.length - a.favorites.length);
  return posts;
}

function renderDiscover() {
  const chips = [`<button class="chip-btn ${state.cat === "all" ? "active" : ""}" data-cat="all">全部</button>`]
    .concat(CATEGORIES.filter((c) => c.id !== "master").map((c) =>
      `<button class="chip-btn ${state.cat === c.id ? "active" : ""}" data-cat="${c.id}">${c.name}</button>`))
    .join("");

  view.innerHTML = `
  <section class="container section">
    <div class="filter-bar">
      ${chips}
      <select id="sort-select">
        <option value="latest" ${state.sort === "latest" ? "selected" : ""}>最新上传</option>
        <option value="likes" ${state.sort === "likes" ? "selected" : ""}>最多点赞</option>
        <option value="favs" ${state.sort === "favs" ? "selected" : ""}>最多收藏</option>
      </select>
    </div>
    ${grid(filteredPosts())}
  </section>`;

  view.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.onclick = () => { state.cat = btn.dataset.cat; renderDiscover(); };
  });
  document.getElementById("sort-select").onchange = (e) => { state.sort = e.target.value; renderDiscover(); };
}

/* ---------- 视图：专题总览 ---------- */
function renderSeries() {
  const posts = Store.getPosts();
  const tags = CATEGORIES.filter((c) => c.id !== "master").map((c) => {
    const cover = posts.find((p) => p.category === c.id);
    return `
    <a class="tag-card" href="#/category/${c.id}">
      ${cover ? `<img src="${cover.image}" alt="${esc(c.name)}" loading="lazy" />` : ""}
    </a>`;
  }).join("");

  const masters = MASTERS.map((m) => `
    <div class="card">
      <div class="card-img" style="background:${m.gradient}"><img src="${m.image}" alt="${esc(m.name)}" loading="lazy" /></div>
    </div>`).join("");

  view.innerHTML = `
  <section class="container section">
    <div class="section-head"><div><h2>专题系列</h2></div></div>
    <div class="tag-row">${tags}</div>
  </section>
  <section class="container section" id="master">
    <div class="section-label">大师致敬</div>
    <div class="work-grid">${masters}</div>
  </section>`;
}

/* ---------- 视图：单题材 ---------- */
function renderCategory(id) {
  const cat = CATEGORIES.find((c) => c.id === id);
  if (!cat) { view.innerHTML = emptyHTML("板块不存在", "返回首页看看其他专题。"); return; }
  const posts = Store.getPosts().filter((p) => p.category === id);
  view.innerHTML = `
  <section class="container section">
    <div class="section-head"><div><h2>${cat.name}</h2></div></div>
    ${grid(posts)}
  </section>`;
}

/* ---------- 视图：作品详情 ---------- */
function renderPost(id) {
  const p = Store.getPost(id);
  if (!p) { view.innerHTML = emptyHTML("作品不存在", "它可能已被移除。"); return; }
  const u = Store.getCurrentUser();
  const liked = u && p.likes.includes(u.id);
  const faved = u && p.favorites.includes(u.id);
  const author = Store.getUser(p.authorId) || { nickname: p.authorName, color: "#8a8277" };

  const comments = p.comments.map((c) => `
    <div class="comment-item">
      <div class="avatar" style="background:#8a8277">${esc((c.author[0] || "C").toUpperCase())}</div>
      <div class="comment-body">
        <div class="c-head"><b>${esc(c.author)}</b><span>${esc(c.time)}</span></div>
        <p>${esc(c.text)}</p>
      </div>
    </div>`).join("") || `<p style="color:var(--muted);font-size:14px">还没有评论，来说两句。</p>`;

  const related = Store.getPosts().filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);

  view.innerHTML = `
  <section class="container">
    <div class="detail">
      <div class="detail-img" id="detail-img" title="点击查看简介"><img src="${p.image}" alt="${esc(p.title)}" /></div>
      <div class="detail-meta">
        <h1>${esc(p.title)}</h1>
        <div class="author-row">
          <div class="avatar" style="background:${author.color || "#8a8277"}">${esc((author.nickname[0] || "A").toUpperCase())}</div>
          <div class="who"><b>${esc(p.authorName)}</b><span>拍摄于 ${esc(p.location || "未标注地点")}</span></div>
        </div>
        <p class="meta-desc" id="detail-desc" hidden>${esc(p.desc || "这位拍摄者没有留下描述。")}</p>
        <div class="meta-line" id="desc-hint">点击图片查看简介</div>
        <div class="card-tags">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        <div class="action-row">
          <button class="btn btn-sm like-btn ${liked ? "on" : ""}" id="btn-like">♥ 点赞 ${p.likes.length}</button>
          <button class="btn btn-sm ${faved ? "on" : ""}" id="btn-fav">★ 收藏 ${p.favorites.length}</button>
        </div>
        <div class="meta-line">发布于 ${esc(p.createdAt)}</div>

        <div class="comment-list">
          <h3 style="font-family:var(--serif);font-size:18px;margin-bottom:14px">评论</h3>
          ${comments}
          <form class="comment-form" id="comment-form">
            <input id="comment-text" type="text" placeholder="写下你的评论…" autocomplete="off" />
            <button class="btn btn-primary btn-sm" type="submit">发送</button>
          </form>
        </div>
      </div>
    </div>
    ${related.length ? `<div class="section-head" style="margin-top:20px"><h2>相关推荐</h2></div>${grid(related)}` : ""}
  </section>`;

  document.getElementById("detail-img").onclick = () => {
    const desc = document.getElementById("detail-desc");
    const hint = document.getElementById("desc-hint");
    desc.hidden = !desc.hidden;
    hint.style.display = desc.hidden ? "" : "none";
  };
  bindDetailGestures(p);

  document.getElementById("btn-like").onclick = requireLogin(() => {
    Store.toggleLike(p.id, u.id); renderPost(p.id);
  });
  document.getElementById("btn-fav").onclick = requireLogin(() => {
    Store.toggleFav(p.id, u.id); renderPost(p.id);
  });
  document.getElementById("comment-form").onsubmit = requireLogin((e) => {
    e.preventDefault();
    const text = document.getElementById("comment-text").value.trim();
    if (!text) return;
    Store.addComment(p.id, {
      id: "c" + Date.now(), author: u.nickname, text,
      time: new Date().toLocaleString("zh-CN", { hour12: false })
    });
    renderPost(p.id);
  });
}

/* ---------- 视图：个人主页 ---------- */
function renderProfile(id) {
  const me = Store.getCurrentUser();
  const target = id === "me" ? me : Store.getUser(id);
  if (!target) { view.innerHTML = emptyHTML("用户不存在", "返回首页浏览社区作品。"); return; }

  const myPosts = Store.getPosts().filter((p) => p.authorId === target.id);
  const favPosts = Store.getPosts().filter((p) => p.favorites.includes(target.id));
  const list = state.profileTab === "works" ? myPosts : favPosts;

  view.innerHTML = `
  <section class="container">
    <div class="profile-head">
      <div class="avatar lg" style="background:${target.color || "#8a8277"}">${esc((target.nickname[0] || "U").toUpperCase())}</div>
      <div>
        <h1>${esc(target.nickname)}</h1>
        <p class="bio">${esc(target.bio || "这个人还没有写下简介。")}</p>
        <p class="meta">${esc(target.email || "")}${target.phone ? " · " + esc(target.phone) : ""}</p>
      </div>
    </div>
    <div class="profile-tabs">
      <button class="${state.profileTab === "works" ? "active" : ""}" data-tab="works">作品 ${myPosts.length}</button>
      <button class="${state.profileTab === "favs" ? "active" : ""}" data-tab="favs">收藏 ${favPosts.length}</button>
    </div>
    ${grid(list)}
  </section>`;

  view.querySelectorAll(".profile-tabs button").forEach((btn) => {
    btn.onclick = () => { state.profileTab = btn.dataset.tab; renderProfile(id); };
  });
}

/* ---------- 登录守卫 ---------- */
function requireLogin(action) {
  return () => {
    if (Store.getCurrentUser()) action();
    else { toast("请先登录"); openAuthModal(action); }
  };
}

/* ---------- 弹窗基础 ---------- */
function openModal(html) { modalRoot.innerHTML = `<div class="modal-overlay" id="modal-overlay">${html}</div>`; }
function closeModal() { modalRoot.innerHTML = ""; }
document.addEventListener("click", (e) => {
  if (e.target.id === "modal-overlay") closeModal();
});

/* ---------- 登录 / 注册弹窗 ---------- */
function openAuthModal(afterLogin) {
  openModal(`
  <div class="modal-panel">
    <h2>登录 F22 视觉联盟</h2>
    <p class="hint">邮箱验证码登录，首次登录将自动注册账号。</p>
    <div class="field"><label>邮箱</label><input id="auth-email" type="email" placeholder="you@example.com" /></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="auth-cancel">取消</button>
      <button class="btn btn-primary" id="auth-send">获取验证码</button>
    </div>
  </div>`);

  document.getElementById("auth-cancel").onclick = closeModal;
  document.getElementById("auth-send").onclick = () => {
    const email = document.getElementById("auth-email").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast("请输入有效的邮箱地址"); return; }
    const code = Store.requestCode(email);
    toast(`演示环境验证码：${code}`);
    openCodeStep(email, afterLogin);
  };
}

function openCodeStep(email, afterLogin) {
  openModal(`
  <div class="modal-panel">
    <h2>输入验证码</h2>
    <p class="hint">验证码已发送至 ${esc(email)}（演示环境直接取上方提示中的验证码）。</p>
    <div class="field"><label>6 位验证码</label><input id="auth-code" type="text" inputmode="numeric" maxlength="6" placeholder="••••••" /></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="auth-back">返回</button>
      <button class="btn btn-primary" id="auth-verify">验证并登录</button>
    </div>
  </div>`);
  document.getElementById("auth-back").onclick = () => openAuthModal(afterLogin);
  document.getElementById("auth-verify").onclick = () => {
    const code = document.getElementById("auth-code").value;
    const res = Store.verifyCode(email, code);
    if (!res.ok) { toast(res.reason); return; }
    const u = res.user;
    const needProfile = !u.bio && !u.phone && u.nickname.startsWith("访客");
    if (needProfile) openProfileStep(u, afterLogin);
    else { closeModal(); toast("登录成功"); afterLogin && afterLogin(); route(); }
  };
}

function openProfileStep(user, afterLogin) {
  openModal(`
  <div class="modal-panel">
    <h2>完善资料</h2>
    <p class="hint">设置昵称、手机号与简介，方便其他拍摄者认识你。</p>
    <div class="form-row">
      <div class="field"><label>昵称</label><input id="pf-nick" type="text" value="${esc(user.nickname)}" /></div>
      <div class="field"><label>手机号（可选）</label><input id="pf-phone" type="tel" value="${esc(user.phone || "")}" placeholder="用于联系，不公开" /></div>
    </div>
    <div class="field"><label>个人简介</label><textarea id="pf-bio" rows="3" placeholder="你拍什么、喜欢什么风格…">${esc(user.bio || "")}</textarea></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="pf-skip">稍后再说</button>
      <button class="btn btn-primary" id="pf-save">保存并进入</button>
    </div>
  </div>`);

  const save = () => {
    Store.completeProfile({
      nickname: document.getElementById("pf-nick").value.trim() || user.nickname,
      phone: document.getElementById("pf-phone").value.trim(),
      bio: document.getElementById("pf-bio").value.trim()
    });
    closeModal(); toast("资料已保存"); afterLogin && afterLogin(); route();
  };
  document.getElementById("pf-save").onclick = save;
  document.getElementById("pf-skip").onclick = () => { closeModal(); afterLogin && afterLogin(); route(); };
}

/* ---------- 上传作品弹窗 ---------- */
function openUploadModal() {
  const u = Store.getCurrentUser();
  if (!u) { openAuthModal(openUploadModal); return; }

  openModal(`
  <div class="modal-panel wide">
    <h2>上传作品</h2>
    <p class="hint">选择照片，填写标题、题材与标签，发布后进入社区作品流。</p>
    <div class="upload-preview" id="upload-preview">点击选择图片</div>
    <input type="file" id="upload-file" accept="image/*" hidden />
    <div class="field"><label>标题</label><input id="up-title" type="text" placeholder="给这张照片起个名字" /></div>
    <div class="form-row">
      <div class="field"><label>题材板块</label>
        <select id="up-category">
          ${CATEGORIES.filter((c) => c.id !== "master").map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label>地点（可选）</label><input id="up-location" type="text" placeholder="拍摄地点" /></div>
    </div>
    <div class="field"><label>标签（用逗号分隔）</label><input id="up-tags" type="text" placeholder="例如：秋, 林, 光束" /></div>
    <div class="field"><label>描述</label><textarea id="up-desc" rows="3" placeholder="光线、构图或拍摄时的想法…"></textarea></div>
    <div class="modal-actions">
      <button class="btn btn-ghost" id="up-cancel">取消</button>
      <button class="btn btn-accent" id="up-submit">发布到社区</button>
    </div>
  </div>`);

  let fileImage = null;
  const preview = document.getElementById("upload-preview");
  const fileInput = document.getElementById("upload-file");
  preview.onclick = () => fileInput.click();
  fileInput.onchange = () => {
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1600;
        let { width, height } = img;
        if (width > max || height > max) {
          const scale = Math.min(max / width, max / height, 1);
          width = Math.round(width * scale); height = Math.round(height * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        fileImage = canvas.toDataURL("image/jpeg", 0.85);
        preview.innerHTML = `<img src="${fileImage}" alt="预览" />`;
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  document.getElementById("up-cancel").onclick = closeModal;
  document.getElementById("up-submit").onclick = () => {
    const title = document.getElementById("up-title").value.trim();
    const category = document.getElementById("up-category").value;
    const location = document.getElementById("up-location").value.trim();
    const tagsRaw = document.getElementById("up-tags").value.trim();
    const desc = document.getElementById("up-desc").value.trim();
    const tags = tagsRaw ? tagsRaw.split(/[,，\s]+/).filter(Boolean) : [];

    if (!fileImage) { toast("请先选择图片"); return; }
    if (!title) { toast("请填写标题"); return; }

    const post = Store.addPost({ title, category, location, tags, desc, image: fileImage }, u);
    closeModal(); toast("作品已发布");
    location.hash = `#/post/${post.id}`;
  };
}

/* ---------- 路由 ---------- */
function setActiveNav(name) {
  document.querySelectorAll(".main-nav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === name);
  });
}

function setActiveBottom(name) {
  document.querySelectorAll(".bottom-nav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.bnav === name);
  });
}

function route() {
  const hash = location.hash || "#/home";
  const parts = hash.replace("#/", "").split("/");
  const name = parts[0] || "home";
  setActiveNav(name === "category" || name === "post" || name === "profile" ? "discover" : name);
  const bottomKey = name === "profile" ? "me" : name;
  setActiveBottom(bottomKey);

  if (name === "discover") renderDiscover();
  else if (name === "series") renderSeries();
  else if (name === "category") renderCategory(parts[1]);
  else if (name === "post") { renderPost(parts[1]); shutterFlash(); }
  else if (name === "profile") renderProfile(parts[1]);
  else renderHome();
  renderHeaderActions();
  observeReveals();
  window.scrollTo(0, 0);
}

/* 移动端底部导航：发布按钮 */
document.getElementById("bnav-publish").onclick = requireLogin(openUploadModal);

renderPixelLogo();
window.addEventListener("hashchange", route);
route();
