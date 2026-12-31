import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

/** A plan with its price and a button to choose it. */
export function PlanCard({
  name,
  price,
  tone = 'plain',
}: {
  name: string;
  price: string;
  tone?: 'plain' | 'featured';
}) {
  const [chosen, setChosen] = useState(false);
  return (
    <Card data-tone={tone} className={tone === 'featured' ? 'border-primary' : undefined}>
      <CardHeader>
        <CardTitle>{name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-3xl font-semibold">{price}</p>
        <Button className="mt-4" onClick={() => setChosen(true)}>
          {chosen ? 'Chosen' : 'Choose plan'}
        </Button>
      </CardContent>
    </Card>
  );
}
