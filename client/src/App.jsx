import MainLayout from "./components/layout/MainLayout";

function App() {
  return (
    <MainLayout
      title="Dashboard"
      description="Welcome back. Here's your financial overview."
    >
      <section className="min-h-[1000px] space-y-6">
        <div className="rounded-xl border border-border-default bg-surface p-6">
          <h2 className="text-lg font-semibold text-navy-900">
            Welcome to Perch
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Your personal finance dashboard starts here.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border-default bg-surface p-6">
            <p className="text-sm text-text-secondary">Total Balance</p>
            <h3 className="mt-2 text-2xl font-bold text-navy-900">
              $12,500.00
            </h3>
          </div>

          <div className="rounded-xl border border-border-default bg-surface p-6">
            <p className="text-sm text-text-secondary">Monthly Expenses</p>
            <h3 className="mt-2 text-2xl font-bold text-expense">
              $1,250.00
            </h3>
          </div>
        </div>

        <div className="rounded-xl border border-border-default bg-surface p-6">
          Scroll down to test the sticky Header.
        </div>
      </section>
    </MainLayout>
  );
}

export default App;