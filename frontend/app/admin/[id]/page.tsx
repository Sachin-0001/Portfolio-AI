import { notFound, redirect } from 'next/navigation';
import Editor from '@/components/blog/Editor';
import { postById } from '@/lib/blog-store';
import { isOwner } from '@/lib/session';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isOwner())) redirect('/admin');
  const { id } = await params;
  if (id === 'new') return <Editor post={null} />;
  const post = UUID.test(id) ? await postById(id) : null;
  if (!post) notFound();
  return <Editor post={post} />;
}
