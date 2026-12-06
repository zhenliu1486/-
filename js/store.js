/* ============ 数据层 ============
 * v1 默认使用 localStorage，保证站点开箱即跑。
 * 预留 Supabase 适配器接口：后续把各方法替换为 REST/SDK 调用即可，前端渲染层不用改。
 */
const Store = (() => {
  const KEY = {
    posts: "f22_posts",
    users: "f22_users",
    session: "f22_session",
    pending: "f22_pending"
  };

  const read = (k, fallback) => {
    try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fallback : v; }
    catch { return fallback; }
  };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const uid = () => "u" + Math.random().toString(36).slice(2, 9);

  function init() {
    if (!localStorage.getItem(KEY.posts)) write(KEY.posts, JSON.parse(JSON.stringify(SEED_POSTS)));
    if (!localStorage.getItem(KEY.users)) write(KEY.users, {});
  }

  /* ---- 作品 ---- */
  function getPosts() { return read(KEY.posts, []); }
  function getPost(id) { return getPosts().find(p => p.id === id); }

  function savePosts(posts) { write(KEY.posts, posts); }

  function addPost(data, user) {
    const posts = getPosts();
    const post = {
      id: "p" + Date.now().toString(36),
      authorId: user.id,
      authorName: user.nickname,
      title: data.title,
      desc: data.desc || "",
      category: data.category,
      tags: data.tags,
      location: data.location || "",
      image: data.image,
      likes: [], favorites: [], comments: [],
      createdAt: new Date().toLocaleString("zh-CN", { hour12: false }),
      status: "published"
    };
    posts.unshift(post);
    savePosts(posts);
    return post;
  }

  function toggleLike(postId, userId) {
    const posts = getPosts();
    const p = posts.find(x => x.id === postId);
    if (!p) return;
    const i = p.likes.indexOf(userId);
    i >= 0 ? p.likes.splice(i, 1) : p.likes.push(userId);
    savePosts(posts);
  }

  function toggleFav(postId, userId) {
    const posts = getPosts();
    const p = posts.find(x => x.id === postId);
    if (!p) return;
    const i = p.favorites.indexOf(userId);
    i >= 0 ? p.favorites.splice(i, 1) : p.favorites.push(userId);
    savePosts(posts);
  }

  function addComment(postId, comment) {
    const posts = getPosts();
    const p = posts.find(x => x.id === postId);
    if (!p) return;
    p.comments.push(comment);
    savePosts(posts);
  }

  /* ---- 用户与登录（邮箱验证码，本地演示） ---- */
  function getUsers() { return read(KEY.users, {}); }
  function saveUsers(u) { write(KEY.users, u); }

  function getUser(id) { return getUsers()[id]; }

  // 演示环境：验证码直接返回并在提示里展示；接入 Supabase 后由服务端发邮件，前端不接触验证码。
  function requestCode(email) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    write(KEY.pending, { email: email.trim().toLowerCase(), code, expires: Date.now() + 10 * 60 * 1000 });
    return code;
  }

  function verifyCode(email, code) {
    const pending = read(KEY.pending, null);
    if (!pending || pending.email !== email.trim().toLowerCase() || pending.expires < Date.now()) return { ok: false, reason: "验证码已过期，请重新获取" };
    if (pending.code !== code.trim()) return { ok: false, reason: "验证码不正确" };

    const users = getUsers();
    let user = Object.values(users).find(u => u.email === email.trim().toLowerCase());
    if (!user) {
      user = {
        id: uid(), email: email.trim().toLowerCase(),
        nickname: "访客" + Math.random().toString(36).slice(2, 6),
        phone: "", bio: "", color: paletteColor()
      };
      users[user.id] = user; saveUsers(users);
    }
    write(KEY.session, { userId: user.id });
    localStorage.removeItem(KEY.pending);
    return { ok: true, user };
  }

  function completeProfile(fields) {
    const session = read(KEY.session, null);
    if (!session) return null;
    const users = getUsers();
    const u = users[session.userId];
    if (!u) return null;
    Object.assign(u, fields);
    users[u.id] = u; saveUsers(users);
    return u;
  }

  function getCurrentUser() {
    const session = read(KEY.session, null);
    if (!session) return null;
    return getUser(session.userId) || null;
  }

  function logout() { localStorage.removeItem(KEY.session); }

  function paletteColor() {
    const palette = ["#b5462a", "#3c6e71", "#6b5b95", "#b07d3a", "#4a6fa5", "#7a4458"];
    return palette[Math.floor(Math.random() * palette.length)];
  }

  init();
  return {
    getPosts, getPost, addPost, toggleLike, toggleFav, addComment,
    requestCode, verifyCode, completeProfile, getCurrentUser, logout, getUser
  };
})();
