import '@aoxborrow/showcase/styles.css';
import type { Metadata } from 'next';
import { scan } from '@aoxborrow/showcase/scan';
import { ShowcaseClient } from '@/app/showcase/[[...path]]/client';

export const metadata: Metadata = { robots: { index: false, follow: false } };

// the files are read on each request, so a new story shows up on the next load
export const dynamic = 'force-dynamic';

// the showcase on a route of the site: this page scans the project's files on the server, and
// the client part beside it brings the code. Every address under /showcase is this one page
export default async function ShowcasePage() {
  const manifest = await scan(process.cwd());
  return <ShowcaseClient manifest={manifest} />;
}
