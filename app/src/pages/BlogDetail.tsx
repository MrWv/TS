import { useParams, Link, useNavigate } from 'react-router';
import { useState, useEffect } from 'react';
import { trpc } from '@/providers/trpc';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/Layout';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function BlogDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const articleId = parseInt(id || '0');
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  const [commentName, setCommentName] = useState('');
  const [commentEmail, setCommentEmail] = useState('');
  const [commentContent, setCommentContent] = useState('');

  const { data: article, isLoading } = trpc.article.byId.useQuery({ id: articleId }, { enabled: articleId > 0 });
  const { data: commentList } = trpc.comment.list.useQuery({ articleId }, { enabled: articleId > 0 });
  const { data: likeCount } = trpc.like.count.useQuery({ articleId }, { enabled: articleId > 0 });
  const { data: hasLiked } = trpc.like.hasLiked.useQuery({ articleId }, { enabled: articleId > 0 });
  const { data: relatedArticles } = trpc.article.related.useQuery({ id: articleId, limit: 3 }, { enabled: articleId > 0 });

  const toggleLike = trpc.like.toggle.useMutation({
    onSuccess: () => {
      utils.like.count.invalidate({ articleId });
      utils.like.hasLiked.invalidate({ articleId });
    },
  });

  const createComment = trpc.comment.create.useMutation({
    onSuccess: () => {
      utils.comment.list.invalidate({ articleId });
      setCommentContent('');
    },
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [articleId]);

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    createComment.mutate({
      articleId,
      content: commentContent,
      guestName: isAuthenticated ? undefined : commentName || undefined,
      guestEmail: isAuthenticated ? undefined : commentEmail || undefined,
    });
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border border-kairo-mid-gray border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  if (!article) {
    return (
      <Layout>
        <div className="min-h-screen flex items-center justify-center text-center">
          <div>
            <h1 className="font-prata text-h2-large text-white mb-4">文章不存在</h1>
            <button onClick={() => navigate('/blog')} className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em]">&larr; 返回博客</button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* Header */}
      <section className="pt-32 pb-12">
        <div className="container-kairo max-w-4xl">
          <Link to="/blog" className="inline-flex items-center font-mono text-[0.75rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em] mb-8">&larr; 返回博客</Link>
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">[{article.number}]</span>
            <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">{article.date}</span>
            <span className="text-[0.75rem] text-kairo-warm-gray"><span className="text-kairo-mid-gray">( </span>{article.category?.name}<span className="text-kairo-mid-gray"> )</span></span>
            <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">{article.readTime}</span>
          </div>
          <h1 className="font-prata text-[2.5rem] md:text-[3rem] text-white leading-[1.15] mb-8">{article.title}</h1>
          <p className="font-dm text-[1.125rem] text-kairo-warm-gray leading-[1.6]">{article.description}</p>
          <div className="flex flex-wrap gap-2 mt-6">
            {article.tags?.map((tag) => (
              <span key={tag} className="bg-kairo-card-gray rounded-[0.25rem] px-3 py-1 font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em]">{tag}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Image */}
      <section className="pb-12">
        <div className="container-kairo max-w-5xl">
          <div className="rounded-[0.75rem] overflow-hidden"><img src={article.image || '/images/article-1.jpg'} alt={article.title} className="w-full object-cover max-h-[500px]" /></div>
        </div>
      </section>

      {/* Content */}
      <section className="pb-24">
        <div className="container-kairo max-w-3xl">
          <article className="prose-kairo prose-invert prose-lg max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {article.content}
            </ReactMarkdown>
          </article>

          {/* Like & Share */}
          <div className="mt-16 pt-8 border-t border-kairo-border-gray">
            <div className="flex items-center gap-6">
              <button onClick={() => toggleLike.mutate({ articleId })}
                className={`flex items-center gap-2 rounded-[0.25rem] px-4 py-2 transition-all duration-300 ${hasLiked ? 'bg-kairo-red-accent text-white' : 'bg-kairo-card-gray text-kairo-mid-gray hover:text-white'}`}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1.314C12.438-3.248 23.534 4.735 8 15-7.534 4.736 3.562-3.248 8 1.314z" />
                </svg>
                <span className="font-mono text-[0.75rem] tracking-[0.05em]">{likeCount ?? 0}</span>
              </button>
              {!isAuthenticated && (
                <p className="font-dm text-[0.875rem] text-kairo-mid-gray">
                  <Link to="/login" className="text-kairo-warm-gray hover:text-white transition-colors underline">登录</Link> 后可点赞和评论
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Comments */}
      <section className="pb-24 border-t border-kairo-border-gray pt-16">
        <div className="container-kairo max-w-3xl">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 评论 )</p>
          <h2 className="font-prata text-h2-large text-white mb-8">{commentList?.length ?? 0} 条评论</h2>

          {/* Comment Form */}
          <form onSubmit={handleComment} className="mb-12 space-y-4">
            {!isAuthenticated && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="你的名字" value={commentName} onChange={(e) => setCommentName(e.target.value)} required={!isAuthenticated}
                  className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[0.875rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors" />
                <input type="email" placeholder="邮箱" value={commentEmail} onChange={(e) => setCommentEmail(e.target.value)} required={!isAuthenticated}
                  className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[0.875rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors" />
              </div>
            )}
            <textarea value={commentContent} onChange={(e) => setCommentContent(e.target.value)} rows={4} required placeholder={isAuthenticated ? "写下你的评论..." : "写下你的评论（登录后可使用昵称评论）..."}
              className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[0.875rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors resize-y" />
            <button type="submit" disabled={createComment.isPending}
              className="bg-white text-kairo-black font-prata text-[0.875rem] font-medium px-6 py-3 rounded-[1.25rem] hover:bg-kairo-warm-gray transition-colors disabled:opacity-50">
              {createComment.isPending ? '发送中...' : '发表评论'}
            </button>
          </form>

          {/* Comment List */}
          <div className="space-y-6">
            {commentList?.map((comment) => (
              <div key={comment.id} className="border-t border-kairo-border-gray pt-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-prata text-[1rem] text-white">{comment.user?.name || comment.localUser?.displayName || comment.guestName || '匿名'}</span>
                  <span className="font-mono text-[0.75rem] text-kairo-mid-gray tracking-[0.05em]">
                    {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString('zh-CN') : ''}
                  </span>
                </div>
                <p className="font-dm text-[1rem] text-kairo-warm-gray leading-[1.6]">{comment.content}</p>
              </div>
            ))}
            {(!commentList || commentList.length === 0) && (
              <p className="font-dm text-[0.875rem] text-kairo-mid-gray text-center py-8">还没有评论，来抢沙发吧！</p>
            )}
          </div>
        </div>
      </section>

      {/* Related */}
      {relatedArticles && relatedArticles.length > 0 && (
        <section className="pb-24 border-t border-kairo-border-gray pt-16">
          <div className="container-kairo">
            <h2 className="font-prata text-h2-large text-white mb-10">相关文章</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedArticles.map((a) => (
                <Link key={a.id} to={`/blog/${a.id}`} className="group block">
                  <div className="relative overflow-hidden rounded-[0.75rem]" style={{ aspectRatio: '4/5' }}>
                    <img src={a.image || '/images/article-1.jpg'} alt={a.title} className="w-full h-full object-cover transition-transform duration-[600ms] group-hover:scale-105" loading="lazy" />
                  </div>
                  <div className="pt-4">
                    <span className="text-[0.75rem] text-kairo-warm-gray"><span className="text-kairo-mid-gray">( </span>{a.category?.name}<span className="text-kairo-mid-gray"> )</span></span>
                    <h3 className="font-prata text-[1.25rem] text-white group-hover:text-kairo-warm-gray transition-colors duration-300 mt-1">{a.title}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
