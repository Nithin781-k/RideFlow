import { BusBookingWorkflow } from '../../components/bus/BusBookingWorkflow';

export function BusSearchPage() {
  return (
    <main className="dashboard-page">
      <div className="dashboard-container">
        <section className="panel">
          <span className="eyebrow">Public Bus Schedules</span>
          <h1>Find &amp; Reserve Bus Tickets</h1>
          <p className="muted-text">
            Browse verified bus operators, view live seat availability, and hold seats for 5
            minutes.
          </p>
        </section>
        <BusBookingWorkflow />
      </div>
    </main>
  );
}
