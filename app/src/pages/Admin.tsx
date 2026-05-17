import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { trpc } from '@/providers/trpc';
import Layout from '@/components/Layout';

export default function Admin() {
  const { user, isAdmin, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && (!user || !isAdmin)) navigate('/');
  }, [user, isAdmin, isLoading, navigate]);

  const { data: articles } = trpc.article.adminList.useQuery(undefined, { enabled: isAdmin });
  const { data: comments } = trpc.comment.adminList.useQuery(undefined, { enabled: isAdmin });
  const { data: contacts } = trpc.contact.adminList.useQuery(undefined, { enabled: isAdmin });
  const { data: contactStats } = trpc.contact.adminStats.useQuery(undefined, { enabled: isAdmin });

  const utils = trpc.useUtils();

  const updateCommentStatus = trpc.comment.adminUpdateStatus.useMutation({
    onSuccess: () => utils.comment.adminList.invalidate(),
  });
  const deleteComment = trpc.comment.adminDelete.useMutation({
    onSuccess: () => utils.comment.adminList.invalidate(),
  });
  const updateContactStatus = trpc.contact.adminUpdateStatus.useMutation({
    onSuccess: () => { utils.contact.adminList.invalidate(); utils.contact.adminStats.invalidate(); },
  });
  const deleteContact = trpc.contact.adminDelete.useMutation({
    onSuccess: () => { utils.contact.adminList.invalidate(); utils.contact.adminStats.invalidate(); },
  });
  const deleteArticle = trpc.article.adminDelete.useMutation({
    onSuccess: () => utils.article.adminList.invalidate(),
  });

  if (isLoading) return <Layout><div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border border-kairo-mid-gray border-t-transparent rounded-full animate-spin" /></div></Layout>;
  if (!isAdmin) return null;

  return (
    <Layout>
      <section className="pt-32 pb-16">
        <div className="container-kairo">
          <p className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-4">( 管理 )</p>
          <h1 className="font-prata text-display-xl text-white mb-6">管理后台</h1>
          <p className="font-dm text-[1rem] text-kairo-warm-gray">欢迎，{user?.name}</p>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="pb-16">
        <div className="container-kairo">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: '文章总数', value: String(articles?.length ?? 0) },
              { label: '评论总数', value: String(comments?.length ?? 0) },
              { label: '新消息', value: String(contactStats?.new ?? 0) },
              { label: '总消息', value: String(contactStats?.total ?? 0) },
            ].map((s) => (
              <div key={s.label} className="bg-kairo-card-gray rounded-[0.75rem] p-6">
                <p className="font-cormorant italic text-[2rem] text-white leading-none mb-2">{s.value}</p>
                <p className="font-mono text-[0.65rem] uppercase text-kairo-mid-gray tracking-[0.05em]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Articles */}
      <section className="pb-16">
        <div className="container-kairo">
          <h2 className="font-prata text-h2-medium text-white mb-6">文章管理</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-t border-kairo-border-gray">
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">编号</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">标题</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">分类</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">状态</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">操作</th>
                </tr>
              </thead>
              <tbody>
                {articles?.map((a) => (
                  <tr key={a.id} className="border-t border-kairo-border-gray">
                    <td className="font-mono text-[0.75rem] text-kairo-mid-gray py-3 pr-4">[{a.number}]</td>
                    <td className="font-dm text-[0.875rem] text-white py-3 pr-4">
                      <Link to={`/blog/${a.id}`} className="hover:text-kairo-warm-gray transition-colors">{a.title}</Link>
                    </td>
                    <td className="font-mono text-[0.75rem] text-kairo-warm-gray py-3 pr-4">{a.category?.name}</td>
                    <td className="py-3 pr-4">
                      <span className={`font-mono text-[0.65rem] uppercase tracking-[0.05em] px-2 py-0.5 rounded-[0.25rem] ${a.published === 'true' ? 'bg-green-900/30 text-green-400' : 'bg-kairo-border-gray text-kairo-mid-gray'}`}>
                        {a.published === 'true' ? '已发布' : '草稿'}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <button onClick={() => { if (confirm('确认删除这篇文章？')) deleteArticle.mutate({ id: a.id }); }}
                        className="font-mono text-[0.65rem] uppercase text-kairo-red-accent hover:text-white transition-colors tracking-[0.05em]">删除</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Comments */}
      <section className="pb-16 border-t border-kairo-border-gray pt-16">
        <div className="container-kairo">
          <h2 className="font-prata text-h2-medium text-white mb-6">评论管理</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-t border-kairo-border-gray">
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">作者</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">内容</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">状态</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">操作</th>
                </tr>
              </thead>
              <tbody>
                {comments?.map((c) => (
                  <tr key={c.id} className="border-t border-kairo-border-gray">
                    <td className="font-dm text-[0.875rem] text-white py-3 pr-4 whitespace-nowrap">
                      {c.user?.name || c.localUser?.displayName || c.guestName || '匿名'}
                    </td>
                    <td className="font-dm text-[0.875rem] text-kairo-warm-gray py-3 pr-4 max-w-xs truncate">{c.content}</td>
                    <td className="py-3 pr-4">
                      <span className={`font-mono text-[0.65rem] uppercase tracking-[0.05em] px-2 py-0.5 rounded-[0.25rem] ${c.status === 'approved' ? 'bg-green-900/30 text-green-400' : c.status === 'pending' ? 'bg-yellow-900/30 text-yellow-400' : 'bg-kairo-border-gray text-kairo-mid-gray'}`}>
                        {c.status === 'approved' ? '已通过' : c.status === 'pending' ? '待审核' : '已拒绝'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 flex gap-2">
                      {c.status !== 'approved' && (
                        <button onClick={() => updateCommentStatus.mutate({ id: c.id, status: 'approved' })}
                          className="font-mono text-[0.65rem] uppercase text-green-400 hover:text-white transition-colors tracking-[0.05em]">通过</button>
                      )}
                      {c.status !== 'rejected' && (
                        <button onClick={() => updateCommentStatus.mutate({ id: c.id, status: 'rejected' })}
                          className="font-mono text-[0.65rem] uppercase text-yellow-400 hover:text-white transition-colors tracking-[0.05em]">拒绝</button>
                      )}
                      <button onClick={() => { if (confirm('确认删除这条评论？')) deleteComment.mutate({ id: c.id }); }}
                        className="font-mono text-[0.65rem] uppercase text-kairo-red-accent hover:text-white transition-colors tracking-[0.05em]">删除</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Contacts */}
      <section className="pb-24 border-t border-kairo-border-gray pt-16">
        <div className="container-kairo">
          <h2 className="font-prata text-h2-medium text-white mb-6">消息管理</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-t border-kairo-border-gray">
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">姓名</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">邮箱</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">消息</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">状态</th>
                  <th className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] py-3 pr-4">操作</th>
                </tr>
              </thead>
              <tbody>
                {contacts?.map((c) => (
                  <tr key={c.id} className="border-t border-kairo-border-gray">
                    <td className="font-dm text-[0.875rem] text-white py-3 pr-4">{c.name}</td>
                    <td className="font-mono text-[0.75rem] text-kairo-warm-gray py-3 pr-4">{c.email}</td>
                    <td className="font-dm text-[0.875rem] text-kairo-warm-gray py-3 pr-4 max-w-xs truncate">{c.message}</td>
                    <td className="py-3 pr-4">
                      <span className={`font-mono text-[0.65rem] uppercase tracking-[0.05em] px-2 py-0.5 rounded-[0.25rem] ${c.status === 'new' ? 'bg-yellow-900/30 text-yellow-400' : c.status === 'read' ? 'bg-kairo-border-gray text-kairo-mid-gray' : 'bg-green-900/30 text-green-400'}`}>
                        {c.status === 'new' ? '新消息' : c.status === 'read' ? '已读' : '已回复'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 flex gap-2">
                      {c.status === 'new' && (
                        <button onClick={() => updateContactStatus.mutate({ id: c.id, status: 'read' })}
                          className="font-mono text-[0.65rem] uppercase text-kairo-mid-gray hover:text-white transition-colors tracking-[0.05em]">标记已读</button>
                      )}
                      <button onClick={() => { if (confirm('确认删除这条消息？')) deleteContact.mutate({ id: c.id }); }}
                        className="font-mono text-[0.65rem] uppercase text-kairo-red-accent hover:text-white transition-colors tracking-[0.05em]">删除</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </Layout>
  );
}
