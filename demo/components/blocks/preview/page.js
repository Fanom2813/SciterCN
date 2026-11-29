import { ActivateAgentDialog } from "./activate-agent-dialog.js";
import { AnalyticsCard } from "./analytics-card.js";
import { AnomalyAlert } from "./anomaly-alert.js";
import { AssignIssue } from "./assign-issue.js";
import { BarChartCard } from "./bar-chart-card.js";
import { BarVisualizerCard } from "./bar-visualizer.js";
import { BookAppointment } from "./book-appointment.js";
import { CodespacesCard } from "./codespaces-card.js";
import { ContributionsActivity } from "./contributions-activity.js";
import { Contributors } from "./contributors.js";
import { EnvironmentVariables } from "./environment-variables.js";
import { FeedbackForm } from "./feedback-form.js";
import { FileUpload } from "./file-upload.js";
import { GithubProfile } from "./github-profile.js";
import { IconPreviewGrid } from "./icon-preview-grid.js";
import { InviteTeam } from "./invite-team.js";
import { Invoice } from "./invoice.js";
import { LiveWaveformCard } from "./live-waveform.js";
import { NoTeamMembers } from "./no-team-members.js";
import { NotFound } from "./not-found.js";
import { ObservabilityCard } from "./observability-card.js";
import { PieChartCard } from "./pie-chart-card.js";
import { ReportBug } from "./report-bug.js";
import { ShippingAddress } from "./shipping-address.js";
import { Shortcuts } from "./shortcuts.js";
import { SkeletonLoading } from "./skeleton-loading.js";
import { SleepReport } from "./sleep-report.js";
import { StyleOverview } from "./style-overview.js";
import { TypographySpecimen } from "./typography-specimen.js";
import { UIElements } from "./ui-elements.js";
import { UsageCard } from "./usage-card.js";
import { Visitors } from "./visitors.js";
import { WeeklyFitnessSummary } from "./weekly-fitness-summary.js";

// shadcn lays the cards out in a fixed 7-column grid (3000px wide, scrolled horizontally). Sciter has
// no CSS columns, so the same 7 columns are fixed-width flex columns in a wrapping row: as many as fit
// side by side, the rest wrap below. Gaps are 24px (shadcn: 40px) so three columns fit at 1280px.
const Column = (props, kids) => <div class="flex w-[380px] flex-col gap-4 p-px md:gap-6">{kids}</div>;

export default function Page() {
  return <div class="w-full bg-muted p-4 md:p-6 dark:bg-background">
    <div class="flex w-full flex-wrap items-start justify-center gap-4 md:gap-6" data-slot="capture-target">
      <Column>
        <StyleOverview />
        <TypographySpecimen />
        <CodespacesCard />
        <Invoice />
      </Column>
      <Column>
        <IconPreviewGrid />
        <UIElements />
        <ObservabilityCard />
        <ShippingAddress />
      </Column>
      <Column>
        <EnvironmentVariables />
        <BarChartCard />
        <InviteTeam />
        <ActivateAgentDialog />
        <AssignIssue />
      </Column>
      <Column>
        <SkeletonLoading />
        <PieChartCard />
        <NoTeamMembers />
        <ReportBug />
        <Contributors />
      </Column>
      <Column>
        <FeedbackForm />
        <BookAppointment />
        <SleepReport />
        <GithubProfile />
      </Column>
      <Column>
        <WeeklyFitnessSummary />
        <FileUpload />
        <AnalyticsCard />
        <UsageCard />
        <Shortcuts />
      </Column>
      <Column>
        <AnomalyAlert />
        <LiveWaveformCard />
        <BarVisualizerCard />
        <Visitors />
        <ContributionsActivity />
        <NotFound />
      </Column>
    </div>
  </div>;
}
