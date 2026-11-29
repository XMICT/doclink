import { NextRequest, NextResponse } from 'next/server';
import { rewriteToMarkdown } from '@/modules/docs/llms/negotiation';

export default function proxy(request: NextRequest) {
  const markdownUrl = rewriteToMarkdown(request);
  if (markdownUrl) return NextResponse.rewrite(markdownUrl);

  return NextResponse.next();
}
