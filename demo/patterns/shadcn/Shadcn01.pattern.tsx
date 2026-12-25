'use client';

import { Cell, Columns, THEME_ALIASES } from '@/patterns/shadcn/board';
import { AccountAccess } from '@/patterns/shadcn/board-01/cards/account-access';
import { CardOverview } from '@/patterns/shadcn/board-01/cards/card-overview';
import { ClaimableBalance } from '@/patterns/shadcn/board-01/cards/claimable-balance';
import { ContributionHistory } from '@/patterns/shadcn/board-01/cards/contribution-history';
import { CoverArt } from '@/patterns/shadcn/board-01/cards/cover-art';
import { DividendIncome } from '@/patterns/shadcn/board-01/cards/dividend-income';
import { EmptyConnectBank } from '@/patterns/shadcn/board-01/cards/empty-connect-bank';
import { EmptyDistributeTrack } from '@/patterns/shadcn/board-01/cards/empty-distribute-track';
import { EmptyExploreCatalog } from '@/patterns/shadcn/board-01/cards/empty-explore-catalog';
import { Faq } from '@/patterns/shadcn/board-01/cards/faq';
import { FrontDoor } from '@/patterns/shadcn/board-01/cards/front-door';
import { IndexInvesting } from '@/patterns/shadcn/board-01/cards/index-investing';
import { KitchenIsland } from '@/patterns/shadcn/board-01/cards/kitchen-island';
import { LoadingCard } from '@/patterns/shadcn/board-01/cards/loading-card';
import { NewMilestone } from '@/patterns/shadcn/board-01/cards/new-milestone';
import { NotificationSettings } from '@/patterns/shadcn/board-01/cards/notification-settings';
import { Payments } from '@/patterns/shadcn/board-01/cards/payments';
import { PayoutThreshold } from '@/patterns/shadcn/board-01/cards/payout-threshold';
import { PowerUsage } from '@/patterns/shadcn/board-01/cards/power-usage';
import { Preferences } from '@/patterns/shadcn/board-01/cards/preferences';
import { QrConnect } from '@/patterns/shadcn/board-01/cards/qr-connect';
import { ReceivingMethod } from '@/patterns/shadcn/board-01/cards/receiving-method';
import { RecentTransactions } from '@/patterns/shadcn/board-01/cards/recent-transactions';
import { ReleaseCatalog } from '@/patterns/shadcn/board-01/cards/release-catalog';
import { RollerShades } from '@/patterns/shadcn/board-01/cards/roller-shades';
import { SavingsProgress } from '@/patterns/shadcn/board-01/cards/savings-progress';
import { SavingsTargets } from '@/patterns/shadcn/board-01/cards/savings-targets';
import { SidebarNav } from '@/patterns/shadcn/board-01/cards/sidebar-nav';
import { SocialLinks } from '@/patterns/shadcn/board-01/cards/social-links';
import { StockPerformance } from '@/patterns/shadcn/board-01/cards/stock-performance';
import { SyncingState } from '@/patterns/shadcn/board-01/cards/syncing-state';
import { TransferFunds } from '@/patterns/shadcn/board-01/cards/transfer-funds';
import { UpcomingPayments } from '@/patterns/shadcn/board-01/cards/upcoming-payments';

// the first of the two boards shadcn/create shows a theme on (01 in its switcher, the one it
// opens on), as a pattern: 33 cards of made-up UI (payments, a transactions table, charts, a
// sidebar, smart-home controls) from the stock components, here under this site's theme.
//
// The cards are shadcn's, copied from the Base UI copy of its `preview-02` block
// (github.com/shadcn-ui/ui, apps/v4/registry/bases/base/blocks/preview-02, at commit
// b37b8de86abf), under its license (LICENSE.md here), and changed as board 02's are
// (Shadcn02.tsx). Three cards asked the create tool whether the picked style is a rounded one,
// for their charts' bars: they are rounded, as this site's style is. Two cards the board doesn't
// show (album-card, catalog-toolbar) aren't here.
//
// The original gives four cards a column of twice the width. Here they are rows of their own,
// two across where there is room, between the cards that came before them and the ones after
export default function Shadcn01() {
  return (
    <div className={THEME_ALIASES}>
      <Columns>
        <Cell>
          <ContributionHistory />
        </Cell>
        <Cell>
          <EmptyDistributeTrack />
        </Cell>
        <Cell>
          <QrConnect />
        </Cell>
        <Cell>
          <DividendIncome />
        </Cell>
        <Cell>
          <IndexInvesting />
        </Cell>
        <Cell>
          <SyncingState />
        </Cell>
        <Cell>
          <PayoutThreshold />
        </Cell>
        <Cell>
          <ClaimableBalance />
        </Cell>
        <Cell>
          <Preferences />
        </Cell>
        <Cell>
          <SavingsProgress />
        </Cell>
        <Cell>
          <KitchenIsland />
        </Cell>
      </Columns>
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)] items-start gap-4 @5xl:grid-cols-12">
        <div className="@5xl:col-span-8">
          <SavingsTargets />
        </div>
        <div className="@5xl:col-span-4">
          <SidebarNav />
        </div>
        <div className="@5xl:col-span-6">
          <RecentTransactions />
        </div>
        <div className="@5xl:col-span-6">
          <ReleaseCatalog />
        </div>
      </div>
      <Columns>
        <Cell>
          <Faq />
        </Cell>
        <Cell>
          <Payments />
        </Cell>
        <Cell>
          <FrontDoor />
        </Cell>
        <Cell>
          <AccountAccess />
        </Cell>
        <Cell>
          <CardOverview />
        </Cell>
        <Cell>
          <TransferFunds />
        </Cell>
        <Cell>
          <CoverArt />
        </Cell>
        <Cell>
          <LoadingCard />
        </Cell>
        <Cell>
          <ReceivingMethod />
        </Cell>
        <Cell>
          <PowerUsage />
        </Cell>
        <Cell>
          <EmptyConnectBank />
        </Cell>
        <Cell>
          <UpcomingPayments />
        </Cell>
        <Cell>
          <RollerShades />
        </Cell>
        <Cell>
          <StockPerformance />
        </Cell>
        <Cell>
          <EmptyExploreCatalog />
        </Cell>
        <Cell>
          <NewMilestone />
        </Cell>
        <Cell>
          <SocialLinks />
        </Cell>
        <Cell>
          <NotificationSettings />
        </Cell>
      </Columns>
    </div>
  );
}
