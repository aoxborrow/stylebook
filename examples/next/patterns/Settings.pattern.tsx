import { Button } from '@/components/Button';
import { Card } from '@/components/Card';

// a team's settings, on two cards: the components in use together, with any markup around them
export default function Settings() {
  return (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
      <Card title="Plan">
        <p className="text-sm text-muted-foreground">Team, 5 seats, renews on 1 March.</p>
        <div className="mt-4 flex gap-2">
          <Button>Upgrade</Button>
          <Button variant="outline">Manage seats</Button>
        </div>
      </Card>
      <Card title="Danger zone">
        <p className="text-sm text-muted-foreground">Deleting the team removes every site in it.</p>
        <Button variant="outline" className="mt-4">
          Delete team
        </Button>
      </Card>
    </div>
  );
}
