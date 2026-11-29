import { AccountAccess } from "./account-access.js";
import { CardOverview } from "./card-overview.js";
import { ClaimableBalance } from "./claimable-balance.js";
import { ContributionHistory } from "./contribution-history.js";
import { CoverArt } from "./cover-art.js";
import { DividendIncome } from "./dividend-income.js";
import { EmptyConnectBank } from "./empty-connect-bank.js";
import { EmptyDistributeTrack } from "./empty-distribute-track.js";
import { EmptyExploreCatalog } from "./empty-explore-catalog.js";
import { Faq } from "./faq.js";
import { FrontDoor } from "./front-door.js";
import { IndexInvesting } from "./index-investing.js";
import { KitchenIsland } from "./kitchen-island.js";
import { LoadingCard } from "./loading-card.js";
import { NewMilestone } from "./new-milestone.js";
import { NotificationSettings } from "./notification-settings.js";
import { Payments } from "./payments.js";
import { PayoutThreshold } from "./payout-threshold.js";
import { PowerUsage } from "./power-usage.js";
import { Preferences } from "./preferences.js";
import { QrConnect } from "./qr-connect.js";
import { ReceivingMethod } from "./receiving-method.js";
import { RecentTransactions } from "./recent-transactions.js";
import { ReleaseCatalog } from "./release-catalog.js";
import { RollerShades } from "./roller-shades.js";
import { SavingsProgress } from "./savings-progress.js";
import { SavingsTargets } from "./savings-targets.js";
import { SidebarNav } from "./sidebar-nav.js";
import { SocialLinks } from "./social-links.js";
import { StockPerformance } from "./stock-performance.js";
import { SyncingState } from "./syncing-state.js";
import { TransferFunds } from "./transfer-funds.js";
import { UpcomingPayments } from "./upcoming-payments.js";

// shadcn lays the cards out in a fixed 3000px, 7-column grid inside a horizontal scroller. Sciter has
// no CSS columns, so each shadcn column is a 380px flex column and the columns wrap (the double-width
// column is 784px from md up and stacks its pairs below that).
export default function Page() {
  return <div class="w-full bg-muted p-6 dark:bg-background">
    <div class="flex flex-wrap items-start justify-center gap-6" data-slot="capture-target">
      <div class="flex w-[380px] flex-col gap-6 p-1">
        <ContributionHistory />
        <EmptyDistributeTrack />
        <QrConnect />
        <DividendIncome />
        <IndexInvesting />
        <SyncingState />
      </div>
      <div class="flex w-[380px] flex-col gap-6 p-1">
        <PayoutThreshold />
        <ClaimableBalance />
        <Preferences />
        <SavingsProgress />
        <KitchenIsland />
      </div>
      <div class="flex w-[380px] flex-col gap-6 p-1 md:w-[784px]">
        <SavingsTargets />
        <RecentTransactions />
        <div class="flex flex-wrap items-start gap-6">
          <div class="flex w-[376px] flex-col gap-6">
            <SidebarNav />
            <Faq />
          </div>
          <div class="flex w-[376px] flex-col gap-6">
            <Payments />
            <FrontDoor />
          </div>
        </div>
        <ReleaseCatalog />
      </div>
      <div class="flex w-[380px] flex-col gap-6 p-1">
        <AccountAccess />
        <CardOverview />
        <TransferFunds />
        <CoverArt />
        <LoadingCard />
      </div>
      <div class="flex w-[380px] flex-col gap-6 p-1">
        <ReceivingMethod />
        <PowerUsage />
        <EmptyConnectBank />
        <UpcomingPayments />
        <RollerShades />
      </div>
      <div class="flex w-[380px] flex-col gap-6 p-1">
        <StockPerformance />
        <EmptyExploreCatalog />
        <NewMilestone />
        <SocialLinks />
        <NotificationSettings />
      </div>
    </div>
  </div>;
}
