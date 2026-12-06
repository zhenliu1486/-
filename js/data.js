/* ============ 题材板块 ============ */
const CATEGORIES = [
  { id: "geo",    name: "几何构成", desc: "线条、形状、秩序与图案" },
  { id: "human",  name: "人文景观", desc: "人与环境、市井与田野" },
  { id: "nature", name: "自然林野", desc: "森林、草木与季节" },
  { id: "light",  name: "光影色彩", desc: "光束、投影与色调氛围" },
  { id: "street", name: "城市街头", desc: "建筑、空间与街景" },
  { id: "still",  name: "静物微距", desc: "细节、器物与近景" },
  { id: "master", name: "大师致敬", desc: "经典作品赏析与风格拆解" }
];

/* ============ 种子作品（首批入库） ============ */
const SEED_POSTS = [
  {
    id: "p01", authorId: "seed", authorName: "zhenliu1486",
    title: "暮湖拱桥", desc: "暮雾漫过湖面，三孔拱桥与前景芦苇剪影在水汽里安静下来。",
    category: "nature", tags: ["湖", "桥", "雾"], location: "杭州",
    image: "assets/photos/p01.jpg",
    likes: [101, 204], favorites: [52],
    comments: [{ id: "c1", author: "山雾", text: "雾气的层次很舒服，像一幅水墨。", time: "2026-11-28 18:20" }],
    createdAt: "2026-11-28 18:20", status: "published"
  },
  {
    id: "p02", authorId: "seed", authorName: "zhenliu1486",
    title: "秋杉林", desc: "仰拍橙红杉林，树干林立向上，秋色被压缩成纵向的节奏。",
    category: "nature", tags: ["秋", "杉林", "仰拍"], location: "杭州",
    image: "assets/photos/p02.jpg",
    likes: [88, 33], favorites: [40],
    comments: [{ id: "c2", author: "逆光", text: "树干的线条感很强。", time: "2026-11-27 09:12" }],
    createdAt: "2026-11-27 09:12", status: "published"
  },
  {
    id: "p03", authorId: "seed", authorName: "zhenliu1486",
    title: "林间光束", desc: "穿过杉林的光束落在草地上，远处一个人影慢慢走过。",
    category: "light", tags: ["光束", "林", "人影"], location: "杭州",
    image: "assets/photos/p03.jpg",
    likes: [120, 77], favorites: [61],
    comments: [],
    createdAt: "2026-11-26 16:40", status: "published"
  },
  {
    id: "p04", authorId: "seed", authorName: "zhenliu1486",
    title: "水光残荷", desc: "浅水下的残荷断梗，蓝金水面与浮叶交错成抽象纹理。",
    category: "still", tags: ["残荷", "水面", "特写"], location: "杭州",
    image: "assets/photos/p04.jpg",
    likes: [64], favorites: [28],
    comments: [{ id: "c3", author: "微距练习生", text: "颜色像油画颜料。", time: "2026-11-25 11:05" }],
    createdAt: "2026-11-25 11:05", status: "published"
  },
  {
    id: "p05", authorId: "seed", authorName: "zhenliu1486",
    title: "湖畔疏林", desc: "落叶铺成窄土径，疏林沿着绿湖岸线退向远处。",
    category: "nature", tags: ["湖", "落叶", "小径"], location: "杭州",
    image: "assets/photos/p05.jpg",
    likes: [57, 19], favorites: [22],
    comments: [],
    createdAt: "2026-11-24 15:30", status: "published"
  },
  {
    id: "p06", authorId: "seed", authorName: "zhenliu1486",
    title: "墙面树影", desc: "枝叶影子投在白墙上，墙根落着一小片金光斑。",
    category: "light", tags: ["投影", "白墙", "光斑"], location: "杭州",
    image: "assets/photos/p06.jpg",
    likes: [73, 41], favorites: [35],
    comments: [],
    createdAt: "2026-11-23 14:18", status: "published"
  },
  {
    id: "p07", authorId: "seed", authorName: "zhenliu1486",
    title: "枯枝特写", desc: "干燥带刺的枯枝在青蓝背景前伸展，轮廓锋利。",
    category: "still", tags: ["枯枝", "微距", "蓝调"], location: "杭州",
    image: "assets/photos/p07.jpg",
    likes: [49], favorites: [17],
    comments: [],
    createdAt: "2026-11-22 10:44", status: "published"
  },
  {
    id: "p08", authorId: "seed", authorName: "zhenliu1486",
    title: "乡野小路", desc: "白砖小屋立在碎石土路尽头，金黄稻田铺向远处。",
    category: "human", tags: ["田野", "小屋", "土路"], location: "乡野",
    image: "assets/photos/p08.jpg",
    likes: [68, 26], favorites: [31],
    comments: [{ id: "c4", author: "行路", text: "很安静的一张，有生活气。", time: "2026-11-21 17:52" }],
    createdAt: "2026-11-21 17:52", status: "published"
  },
  {
    id: "p09", authorId: "seed", authorName: "zhenliu1486",
    title: "中庭悬舟", desc: "博物馆中庭的悬舟与鹿雕塑，菱形天窗把光线切进空间。",
    category: "street", tags: ["建筑", "中庭", "雕塑"], location: "博物馆",
    image: "assets/photos/p09.jpg",
    likes: [82, 55], favorites: [44],
    comments: [],
    createdAt: "2026-11-20 13:26", status: "published"
  },
  {
    id: "p10", authorId: "seed", authorName: "zhenliu1486",
    title: "铜色地球仪", desc: "金属经纬笼网包裹铜色球体，结构本身就是一组几何。",
    category: "geo", tags: ["金属", "球体", "几何"], location: "博物馆",
    image: "assets/photos/p10.jpg",
    likes: [59, 12], favorites: [19],
    comments: [],
    createdAt: "2026-11-19 12:08", status: "published"
  },
  {
    id: "p11", authorId: "seed", authorName: "zhenliu1486",
    title: "手持书册", desc: "暖调室内，一只手托着翻开的书册，纸页形成柔和的波浪。",
    category: "still", tags: ["静物", "书", "暖调"], location: "室内",
    image: "assets/photos/p11.jpg",
    likes: [44, 9], favorites: [15],
    comments: [],
    createdAt: "2026-11-18 19:37", status: "published"
  }
];

/* ============ 大师致敬（风格氛围配图，仅作学习致敬，不转载原作） ============ */
const MASTERS = [
  {
    id: "m1", name: "安塞尔·亚当斯", english: "Ansel Adams",
    note: "区域曝光法与大画幅风光的代表，用黑白层次塑造山岳的体积感与静默。",
    tags: ["黑白风光", "区域曝光"], image: "assets/photos/m1.jpg",
    gradient: "linear-gradient(135deg,#2b2721,#6b6256)"
  },
  {
    id: "m2", name: "亨利·卡蒂埃-布列松", english: "Henri Cartier-Bresson",
    note: "决定性瞬间的提出者，在街头等待人物、线条与时机在同一画面里重合。",
    tags: ["街头", "决定性瞬间"], image: "assets/photos/m2.jpg",
    gradient: "linear-gradient(135deg,#3a2f28,#7a5a44)"
  },
  {
    id: "m3", name: "爱德华·韦斯顿", english: "Edward Weston",
    note: "把甜椒、贝壳与岩石拍出雕塑般的形态，关注自然物的内在结构。",
    tags: ["静物", "形态"], image: "assets/photos/m3.jpg",
    gradient: "linear-gradient(135deg,#22303a,#5f7280)"
  },
  {
    id: "m4", name: "薇薇安·迈尔", english: "Vivian Maier",
    note: "保姆身份下的街头旁观者，街景与镜面反射里藏着时代的私密切片。",
    tags: ["街头", "纪实"], image: "assets/photos/m4.jpg",
    gradient: "linear-gradient(135deg,#33282a,#6e4a4e)"
  }
];
