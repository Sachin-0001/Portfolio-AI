import { NextRequest } from 'next/server';
import { save } from '@/lib/blog-api';
import { refuseUnlessOwner } from '@/lib/session';

export async function POST(request: NextRequest) {
  return (await refuseUnlessOwner(request)) ?? save(request, null);
}
