"use client";

import SummaryCards from "./components/SummaryCards";
import DeliveriesTable from "./components/DeliveriesTable";
import VacationHistoryTable from "./components/VacationHistoryTable";
import FarmVisitsTable from "./components/FarmVisitsTable";
import MilkTestRequestsTable from "./components/MilkTestRequestsTable";

export default function DashboardPage() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <section>
          <SummaryCards />
        </section>

        <section>
          <DeliveriesTable />
        </section>

        <section>
          <VacationHistoryTable />
        </section>

        <section>
          <FarmVisitsTable />
        </section>

        <section>
          <MilkTestRequestsTable />
        </section>
      </div>
    </div>
  );
}
