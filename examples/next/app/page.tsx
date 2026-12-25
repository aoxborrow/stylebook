import Link from 'next/link';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';

// the site itself: one page that uses the two components, so neither is an orphan
export default function HomePage() {
  return (
    <main className="mx-auto max-w-md p-8">
      <Card title="Example site">
        <p className="text-sm text-muted-foreground">
          The site's own page. Its design system is at <Link href="/showcase">/showcase</Link>.
        </p>
        <Button className="mt-4">Do the thing</Button>
      </Card>
    </main>
  );
}
