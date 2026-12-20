import { Bus, BedDouble, UtensilsCrossed, Ticket, Wallet } from "lucide-react";
import type { IStoryExpenses } from "@/models/Story";
import { BUDGET_TAG_META, cn, formatCurrency } from "@/lib/utils";

interface ExpenseTableProps {
  expenses: IStoryExpenses;
}

const EXPENSE_ROWS = [
  { key: "transport", label: "Transport", icon: Bus },
  { key: "stay", label: "Stay & Accommodation", icon: BedDouble },
  { key: "food", label: "Food & Drinks", icon: UtensilsCrossed },
  { key: "entryFees", label: "Entry Fees & Activities", icon: Ticket },
] as const;

export function ExpenseTable({ expenses }: ExpenseTableProps) {
  const budgetMeta = BUDGET_TAG_META[expenses.budgetTag];
  const total = expenses.total || 0;

  return (
    <section className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div>
          <h3 className="font-serif text-xl font-semibold">
            Expense Breakdown
          </h3>
          <p className="text-xs text-muted-foreground">
            Actual trip costs shared by the traveler
          </p>
        </div>
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
            budgetMeta.badgeClass
          )}
        >
          {budgetMeta.label} Trip
        </span>
      </div>

      <div className="mt-4 divide-y divide-border/60">
        {EXPENSE_ROWS.map(({ key, label, icon: Icon }) => {
          const amount = expenses[key] ?? 0;
          const share = total > 0 ? Math.round((amount / total) * 100) : 0;

          return (
            <div
              key={key}
              className="flex items-center justify-between py-3 text-sm"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary text-foreground">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-medium text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">
                    {share}% of total
                  </p>
                </div>
              </div>
              <span className="font-semibold tabular-nums text-foreground">
                {formatCurrency(amount)}
              </span>
            </div>
          );
        })}

        <div className="flex items-center justify-between pt-4">
          <div className="flex items-center gap-2 text-base font-semibold text-foreground">
            <Wallet className="h-5 w-5 text-accent" />
            Total Trip Cost
          </div>
          <span className="font-serif text-2xl font-bold tabular-nums text-foreground">
            {formatCurrency(total)}
          </span>
        </div>
      </div>
    </section>
  );
}
