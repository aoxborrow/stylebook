import { PlanCard } from '@/components/PlanCard';
import { Badge } from '@/components/ui/badge';
import { PlanNote } from '@/patterns/cards/PlanNote';

// the pricing page's three plans, side by side
export default function Pricing() {
  return (
    <div className="grid gap-4 sm:grid-cols-3 max-w-[777px]">
      <PlanCard name="Solo" price="$0" />
      <div>
        <Badge className="mb-2">Most chosen</Badge>
        <PlanCard name="Team" price="$20" tone="featured" />
      </div>
      <PlanCard name="Business" price="$80" />
      <PlanNote />
    </div>
  );
}
