import { getDb } from "../api/queries/connection";
import { categories, tags, articles, articleTags, works, books, comments } from "./schema";
import { eq } from "drizzle-orm";

const sampleArticles = [
  {
    number: "001",
    title: "从 Spring Boot 到云原生：我的后端演进之路",
    description: "回顾从传统 MVC 架构到微服务、容器化的技术演进历程。",
    content: `# 从 Spring Boot 到云原生\n\n## 前言\n\n作为一名后端开发者，我的技术栈经历了从传统单体应用到微服务架构的完整演进。\n\n## 初始阶段：Spring Boot 单体应用\n\n最初的项目是一个典型的 Spring Boot MVC 应用。使用 Thymeleaf 作为模板引擎，MyBatis 作为 ORM 框架。\n\n### 技术选型\n- **框架**：Spring Boot 2.x\n- **数据库**：MySQL 5.7\n- **缓存**：Redis\n- **消息队列**：RabbitMQ\n\n## 微服务转型\n\n按照领域驱动设计（DDD）的思想，我们将系统拆分为用户服务、订单服务、商品服务、支付服务。\n\n## 容器化与 Kubernetes\n\n使用 Helm chart 管理应用部署，实现了自动扩缩容、滚动更新和服务发现。\n\n## 总结\n\n技术演进是一个持续的过程，重要的是找到适合当前团队和业务的解决方案。`,
    image: "/images/article-1.jpg",
    date: "2025.01.15",
    readTime: "12 分钟",
    categorySlug: "tech",
    featured: "true" as const,
    tagNames: ["Spring Boot", "微服务", "云原生"],
  },
  {
    number: "002",
    title: "雨夜街拍：用镜头捕捉城市的情绪",
    description: "在雨后的街头，光线、倒影和行人构成了一幅幅动人的画面。",
    content: `# 雨夜街拍：用镜头捕捉城市的情绪\n\n## 关于雨天摄影\n\n雨天是街头摄影师最好的朋友。湿润的地面反射着霓虹灯光，行人撑着雨伞匆匆走过。\n\n## 器材选择\n\n我通常使用 35mm 或 50mm 定焦镜头。\n\n## 拍摄技巧\n\n### 利用倒影\n雨后地面的水洼是最好的天然反射镜。\n\n### 捕捉动态\n慢快门可以记录雨滴的轨迹。`,
    image: "/images/article-2.jpg",
    date: "2025.02.03",
    readTime: "8 分钟",
    categorySlug: "photography",
    featured: "true" as const,
    tagNames: ["街拍", "黑白摄影", "人文"],
  },
  {
    number: "003",
    title: "现代建筑的线条之美",
    description: "当阳光穿透钢结构和玻璃幕墙，建筑本身成为了一件艺术品。",
    content: `# 现代建筑的线条之美\n\n## 建筑摄影的魅力\n\n现代建筑是几何与光影的完美结合。`,
    image: "/images/article-3.jpg",
    date: "2025.02.20",
    readTime: "6 分钟",
    categorySlug: "photography",
    featured: "true" as const,
    tagNames: ["建筑", "极简", "几何"],
  },
  {
    number: "004",
    title: "Web 安全实战：从零构建防御体系",
    description: "分享我在 Web 应用安全领域的实战经验。",
    content: `# Web 安全实战\n\n## 常见漏洞防御\n\n包括 XSS、SQL 注入、CSRF 等常见攻击方式的防御策略。`,
    image: "/images/article-1.jpg",
    date: "2025.03.01",
    readTime: "15 分钟",
    categorySlug: "security",
    featured: "false" as const,
    tagNames: ["Web安全", "渗透测试", "防御"],
  },
  {
    number: "005",
    title: "2024 年度书单：那些改变我认知的书",
    description: "阅读是性价比最高的自我投资。",
    content: `# 2024 年度书单\n\n## 技术类\n\n- 《黑客与画家》\n- 《代码大全》\n- 《设计模式》`,
    image: "/images/article-2.jpg",
    date: "2025.01.28",
    readTime: "10 分钟",
    categorySlug: "reading",
    featured: "false" as const,
    tagNames: ["书单", "思考", "成长"],
  },
  {
    number: "006",
    title: "独立开发者的产品思维",
    description: "从技术实现到产品交付，独立开发者需要具备怎样的产品思维？",
    content: `# 独立开发者的产品思维\n\n## 从代码到产品\n\n技术只是实现手段，用户价值才是核心目标。`,
    image: "/images/article-3.jpg",
    date: "2025.03.10",
    readTime: "11 分钟",
    categorySlug: "tech",
    featured: "false" as const,
    tagNames: ["独立开发", "产品", "创业"],
  },
  {
    number: "007",
    title: "深夜食堂：一个人的烹饪哲学",
    description: "技术宅的厨房实验。",
    content: `# 深夜食堂\n\n## 烹饪与编程\n\n用代码的严谨态度对待每一道菜。`,
    image: "/images/article-1.jpg",
    date: "2025.03.15",
    readTime: "7 分钟",
    categorySlug: "life",
    featured: "false" as const,
    tagNames: ["烹饪", "生活", "独居"],
  },
  {
    number: "008",
    title: "React 性能优化深度解析",
    description: "从虚拟 DOM 到并发特性，深入理解 React 的性能优化策略。",
    content: `# React 性能优化深度解析\n\n## 渲染优化\n\n使用 React.memo、useMemo、useCallback 等 API 减少不必要的渲染。`,
    image: "/images/article-2.jpg",
    date: "2025.03.20",
    readTime: "14 分钟",
    categorySlug: "tech",
    featured: "false" as const,
    tagNames: ["React", "前端", "性能"],
  },
  {
    number: "009",
    title: "数据可视化：让数据讲述故事",
    description: "好的数据可视化不仅是图表的堆砌，而是用视觉语言讲述数据背后的故事。",
    content: `# 数据可视化\n\n## 选择正确的图表类型\n\n不同的数据适合不同的可视化方式。`,
    image: "/images/article-3.jpg",
    date: "2025.04.01",
    readTime: "9 分钟",
    categorySlug: "tech",
    featured: "false" as const,
    tagNames: ["数据可视化", "D3.js", "设计"],
  },
];

const sampleWorks = [
  { title: "Kairos Blog", description: "个人博客系统，支持 Markdown 编辑、文章管理、评论互动。", category: "全栈开发", image: "/images/article-1.jpg", tech: "REACT,SPRING BOOT,MYSQL", link: "#", sortOrder: 1 },
  { title: "SecScan", description: "Web 安全扫描工具，自动化检测常见漏洞。", category: "安全工具", image: "/images/article-2.jpg", tech: "PYTHON,DJANGO,CELERY", link: "#", sortOrder: 2 },
  { title: "PhotoFlow", description: "图片管理和分享平台，支持 EXIF 信息提取。", category: "工具应用", image: "/images/article-3.jpg", tech: "VUE,NODE.JS,MONGODB", link: "#", sortOrder: 3 },
  { title: "DataViz Studio", description: "数据可视化编辑器，拖拽式创建图表仪表盘。", category: "数据工具", image: "/images/article-1.jpg", tech: "REACT,D3.JS,TYPESCRIPT", link: "#", sortOrder: 4 },
  { title: "CodeSnippet", description: "代码片段管理工具，支持语法高亮和快速搜索。", category: "开发工具", image: "/images/article-2.jpg", tech: "ELECTRON,REACT,SQLITE", link: "#", sortOrder: 5 },
  { title: "MindMap Pro", description: "在线思维导图工具，支持实时协作。", category: "生产力工具", image: "/images/article-3.jpg", tech: "REACT,SOCKET.IO,REDIS", link: "#", sortOrder: 6 },
];

const sampleBooks = [
  { title: "黑客与画家", author: "Paul Graham", rating: 5, readDate: "2024.01", cover: "/images/article-1.jpg" },
  { title: "代码大全", author: "Steve McConnell", rating: 5, readDate: "2024.02", cover: "/images/article-2.jpg" },
  { title: "设计模式", author: "GoF", rating: 4, readDate: "2024.03", cover: "/images/article-3.jpg" },
  { title: "人月神话", author: "Frederick Brooks", rating: 5, readDate: "2024.04", cover: "/images/article-1.jpg" },
  { title: "重构", author: "Martin Fowler", rating: 5, readDate: "2024.05", cover: "/images/article-2.jpg" },
  { title: "Clean Code", author: "Robert Martin", rating: 4, readDate: "2024.06", cover: "/images/article-3.jpg" },
  { title: "深入理解计算机系统", author: "Randal Bryant", rating: 5, readDate: "2024.07", cover: "/images/article-1.jpg" },
  { title: "算法导论", author: "Cormen et al.", rating: 4, readDate: "2024.08", cover: "/images/article-2.jpg" },
  { title: "编程珠玑", author: "Jon Bentley", rating: 4, readDate: "2024.09", cover: "/images/article-3.jpg" },
  { title: "UNIX 编程艺术", author: "Eric Raymond", rating: 5, readDate: "2024.10", cover: "/images/article-1.jpg" },
  { title: "大道至简", author: "周爱民", rating: 4, readDate: "2024.11", cover: "/images/article-2.jpg" },
  { title: "软件随想录", author: "Joel Spolsky", rating: 4, readDate: "2024.12", cover: "/images/article-3.jpg" },
];

async function seed() {
  const db = getDb();
  console.log("Seeding database...");

  // Seed categories
  const categoryData = [
    { name: "技术", slug: "tech" },
    { name: "摄影", slug: "photography" },
    { name: "生活", slug: "life" },
    { name: "读书", slug: "reading" },
    { name: "安全", slug: "security" },
  ];
  for (const cat of categoryData) {
    const existing = await db.query.categories.findFirst({ where: eq(categories.slug, cat.slug) });
    if (!existing) await db.insert(categories).values(cat);
  }
  const allCategories = await db.query.categories.findMany();
  const catMap = new Map(allCategories.map((c) => [c.slug, c.id]));

  // Seed tags
  const allTagNames = new Set<string>();
  sampleArticles.forEach((a) => a.tagNames.forEach((t) => allTagNames.add(t)));
  for (const tagName of allTagNames) {
    const existing = await db.query.tags.findFirst({ where: eq(tags.name, tagName) });
    if (!existing) await db.insert(tags).values({ name: tagName });
  }
  const allTags = await db.query.tags.findMany();
  const tagMap = new Map(allTags.map((t) => [t.name, t.id]));

  // Seed articles
  for (const article of sampleArticles) {
    const existing = await db.query.articles.findFirst({ where: eq(articles.number, article.number) });
    if (!existing) {
      const catId = catMap.get(article.categorySlug);
      if (!catId) continue;
      const [{ id }] = await db.insert(articles).values({
        number: article.number,
        title: article.title,
        slug: article.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, ""),
        description: article.description,
        content: article.content,
        image: article.image,
        date: article.date,
        readTime: article.readTime,
        categoryId: catId,
        featured: article.featured,
        published: "true",
      }).$returningId();

      // Link tags
      for (const tagName of article.tagNames) {
        const tagId = tagMap.get(tagName);
        if (tagId) await db.insert(articleTags).values({ articleId: id, tagId });
      }

      // Seed sample comments for first article
      if (article.number === "001") {
        await db.insert(comments).values({
          articleId: id,
          guestName: "技术爱好者",
          guestEmail: "reader@example.com",
          content: "写得太好了！期待更多关于云原生的文章。",
          status: "approved",
        });
        await db.insert(comments).values({
          articleId: id,
          guestName: "后端开发小王",
          guestEmail: "dev@example.com",
          content: "Spring Boot 到 K8s 的迁移确实是个大坑，感同身受。",
          status: "approved",
        });
      }
    }
  }

  // Seed works
  for (const work of sampleWorks) {
    const existing = await db.query.works.findFirst({ where: eq(works.title, work.title) });
    if (!existing) await db.insert(works).values(work);
  }

  // Seed books
  for (const book of sampleBooks) {
    const existing = await db.query.books.findFirst({ where: eq(books.title, book.title) });
    if (!existing) await db.insert(books).values(book);
  }

  console.log("Seeding complete!");
}

seed().catch(console.error);
