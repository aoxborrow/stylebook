'use client';

import { Cell, Columns, THEME_ALIASES } from '@/patterns/shadcn/board';
import { ActivateAgentDialog } from '@/patterns/shadcn/board-02/cards/activate-agent-dialog';
import { AnalyticsCard } from '@/patterns/shadcn/board-02/cards/analytics-card';
import { AnomalyAlert } from '@/patterns/shadcn/board-02/cards/anomaly-alert';
import { BarChartCard } from '@/patterns/shadcn/board-02/cards/bar-chart-card';
import { BookAppointment } from '@/patterns/shadcn/board-02/cards/book-appointment';
import { CodespacesCard } from '@/patterns/shadcn/board-02/cards/codespaces-card';
import { ContributionsActivity } from '@/patterns/shadcn/board-02/cards/contributions-activity';
import { Contributors } from '@/patterns/shadcn/board-02/cards/contributors';
import { EnvironmentVariables } from '@/patterns/shadcn/board-02/cards/environment-variables';
import { FeedbackForm } from '@/patterns/shadcn/board-02/cards/feedback-form';
import { FileUpload } from '@/patterns/shadcn/board-02/cards/file-upload';
import { GithubProfile } from '@/patterns/shadcn/board-02/cards/github-profile';
import { IconPreviewGrid } from '@/patterns/shadcn/board-02/cards/icon-preview-grid';
import { InviteTeam } from '@/patterns/shadcn/board-02/cards/invite-team';
import { Invoice } from '@/patterns/shadcn/board-02/cards/invoice';
import { LiveWaveformCard } from '@/patterns/shadcn/board-02/cards/live-waveform';
import { NoTeamMembers } from '@/patterns/shadcn/board-02/cards/no-team-members';
import { NotFound } from '@/patterns/shadcn/board-02/cards/not-found-card';
import { ObservabilityCard } from '@/patterns/shadcn/board-02/cards/observability-card';
import { PieChartCard } from '@/patterns/shadcn/board-02/cards/pie-chart-card';
import { ReportBug } from '@/patterns/shadcn/board-02/cards/report-bug';
import { ShippingAddress } from '@/patterns/shadcn/board-02/cards/shipping-address';
import { Shortcuts } from '@/patterns/shadcn/board-02/cards/shortcuts';
import { SkeletonLoading } from '@/patterns/shadcn/board-02/cards/skeleton-loading';
import { SleepReport } from '@/patterns/shadcn/board-02/cards/sleep-report';
import { StyleOverview } from '@/patterns/shadcn/board-02/cards/style-overview';
import { TypographySpecimen } from '@/patterns/shadcn/board-02/cards/typography-specimen';
import { UIElements } from '@/patterns/shadcn/board-02/cards/ui-elements';
import { UsageCard } from '@/patterns/shadcn/board-02/cards/usage-card';
import { Visitors } from '@/patterns/shadcn/board-02/cards/visitors';
import { WeeklyFitnessSummary } from '@/patterns/shadcn/board-02/cards/weekly-fitness-summary';

// the second of the two boards shadcn/create shows a theme on (02 in its switcher), as a pattern:
// 31 cards of made-up UI (an invoice, a team invite, charts, a file upload) from the stock
// components, here under this site's theme. It shows what the theme does to shadcn's own
// designs, where the Bento shows the site's.
//
// The cards are shadcn's, copied from the Base UI copy of its `preview` block
// (github.com/shadcn-ui/ui, apps/v4/registry/bases/base/blocks/preview, at commit b37b8de86abf),
// under its license (LICENSE.md here). The CLI can't add them: the registry lists the block's
// index and none of its cards. Three things were changed, and the cards are otherwise as
// written, formatted to this repo's style:
// - the stock components come from @/components/ui
// - each icon is the lucide one, in place of the create tool's icon-library switch
// - the classes for its other styles (style-lyra:, style-sera: and so on) are gone, and the two
//   cards that name the picked style and font take them from site.ts
// One file is renamed: not-found.tsx is not-found-card.tsx, since Next would take the first for
// a route's not-found page.
// One badge lost its colors: "Requires Observability Plus" set chart-5 text on a chart-1 fill,
// which reads where a theme's chart colors are shades of one hue and not here, where they are
// five hues. It is a plain secondary badge.
// The waveform card stops a microphone stream that arrives after listening has stopped, which
// shadcn's copy leaves on.
// Two cards the board doesn't show (assign-issue, bar-visualizer) aren't here
export default function Shadcn02() {
  return (
    <Columns className={THEME_ALIASES}>
      <Cell>
        <StyleOverview />
      </Cell>
      <Cell>
        <TypographySpecimen />
      </Cell>
      <Cell>
        <CodespacesCard />
      </Cell>
      <Cell>
        <Invoice />
      </Cell>
      <Cell>
        <IconPreviewGrid />
      </Cell>
      <Cell>
        <UIElements />
      </Cell>
      <Cell>
        <ObservabilityCard />
      </Cell>
      <Cell>
        <ShippingAddress />
      </Cell>
      <Cell>
        <EnvironmentVariables />
      </Cell>
      <Cell>
        <BarChartCard />
      </Cell>
      <Cell>
        <InviteTeam />
      </Cell>
      <Cell>
        <ActivateAgentDialog />
      </Cell>
      <Cell>
        <SkeletonLoading />
      </Cell>
      <Cell>
        <PieChartCard />
      </Cell>
      <Cell>
        <NoTeamMembers />
      </Cell>
      <Cell>
        <ReportBug />
      </Cell>
      <Cell>
        <Contributors />
      </Cell>
      <Cell>
        <FeedbackForm />
      </Cell>
      <Cell>
        <BookAppointment />
      </Cell>
      <Cell>
        <SleepReport />
      </Cell>
      <Cell>
        <GithubProfile />
      </Cell>
      <Cell>
        <WeeklyFitnessSummary />
      </Cell>
      <Cell>
        <FileUpload />
      </Cell>
      <Cell>
        <AnalyticsCard />
      </Cell>
      <Cell>
        <UsageCard />
      </Cell>
      <Cell>
        <Shortcuts />
      </Cell>
      <Cell>
        <AnomalyAlert />
      </Cell>
      <Cell>
        <LiveWaveformCard />
      </Cell>
      <Cell>
        <Visitors />
      </Cell>
      <Cell>
        <ContributionsActivity />
      </Cell>
      <Cell>
        <NotFound />
      </Cell>
    </Columns>
  );
}
