import '@aoxborrow/stylebook/styles.css';
import type { Metadata } from 'next';
import { scan } from '@aoxborrow/stylebook/scan';
import { StylebookClient } from '@/app/stylebook/[[...path]]/client';

export const metadata: Metadata = { robots: { index: false, follow: false } };

// the files are read on each request, so a new story shows up on the next load
export const dynamic = 'force-dynamic';

// the stylebook on a route of the site: this page scans the project's files on the server, and
// the client part beside it brings the code. Every address under /stylebook is this one page
export default async function StylebookPage() {
  const manifest = await scan(process.cwd());
  return <StylebookClient manifest={manifest} />;
}
