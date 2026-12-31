import Link from 'next/link';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';

// the site itself: one page that uses the three components, so none is an orphan
export default function HomePage() {
  return (
    <main className="mx-auto max-w-md p-8">
      <Card title="Example site">
        <Badge tone="accent">New</Badge>
        <p className="text-sm text-muted-foreground">
          The site's own page.
          {/* the stylebook is a route of the dev server only (next.config.ts) */}
          {process.env.NODE_ENV === 'development' && (
            <>
              {' '}
              Its design system is at <Link href="/stylebook">/stylebook</Link>.
            </>
          )}
        </p>
        <Button className="mt-4">Do the thing</Button>
      </Card>
    </main>
  );
}
