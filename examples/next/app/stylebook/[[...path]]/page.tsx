import '@aoxborrow/stylebook/styles.css';
import type { Metadata } from 'next';
import { pageTitle, scan } from '@aoxborrow/stylebook/scan';
import { StylebookClient } from '@/app/stylebook/[[...path]]/client';

// the files are read on each request, so a new story shows up on the next load
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ path?: string[] }>;
}

// Next writes the tab's title from here, over the one the component sets: give it the same one
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { path = [] } = await params;
  return {
    title: pageTitle(await scan(process.cwd()), `/${path.join('/')}`),
    robots: { index: false, follow: false },
  };
}

// the stylebook on a route of the site: this page scans the project's files on the server, and
// the client part beside it brings the code. Every address under /stylebook is this one page
export default async function StylebookPage() {
  const manifest = await scan(process.cwd());
  return <StylebookClient manifest={manifest} />;
}
