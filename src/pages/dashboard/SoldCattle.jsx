import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import StatTile from "@/components/StatTile.jsx";
import { api } from "@/lib/api.js";
import { downloadCattleYearPdf } from "@/lib/cattle-pdf.js";
import { tk } from "@/lib/format.js";

const round2 = (n) => Math.round(n * 100) / 100;

const SORT_OPTIONS = {
  recent: "Recently sold",
  profitDesc: "Profit: highest to lowest",
  profitAsc: "Profit: lowest to highest",
  sellingDesc: "Selling price: highest to lowest",
  sellingAsc: "Selling price: lowest to highest",
};

const COMPARE_BY = {
  profitDesc: (x, y) => y.profit - x.profit,
  profitAsc: (x, y) => x.profit - y.profit,
  sellingDesc: (x, y) => y.sellingPrice - x.sellingPrice,
  sellingAsc: (x, y) => x.sellingPrice - y.sellingPrice,
  recent: (x, y) => new Date(y.animal.soldAt) - new Date(x.animal.soldAt),
};

// Sold animals with buying price, total cost, farming duration and profit or loss.
// Total cost and days come from the server's cost summary, which stops at the sale date.
export default function SoldCattle() {
  const { type, farm } = useOutletContext();
  const label = type === "cow" ? "cow" : "goat";
  const [animals, setAnimals] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(null); // year bought: filters the list and the PDF
  const [sortBy, setSortBy] = useState("recent");

  const load = useCallback(
    () =>
      api(`/animals?type=${type}`)
        .then((data) => setAnimals(data.animals))
        .catch((err) => setError(err.message)),
    [type]
  );

  useEffect(() => {
    setLoading(true);
    setError("");
    load().finally(() => setLoading(false));
  }, [load]);

  // Years that cattle were bought in, newest first.
  const years = useMemo(
    () => [...new Set(animals.map((a) => new Date(a.buyingDate).getFullYear()))].sort((x, y) => y - x),
    [animals]
  );
  const selectedYear = year ?? years[0] ?? new Date().getFullYear();
  const yearAnimals = useMemo(
    () => animals.filter((a) => new Date(a.buyingDate).getFullYear() === selectedYear),
    [animals, selectedYear]
  );
  const anySold = animals.some((a) => a.status === "sold");

  const rows = useMemo(
    () =>
      yearAnimals
        .filter((a) => a.status === "sold")
        .map((a) => {
          const buyingPrice = Number(a.buyingPrice) || 0;
          const totalCost = Number(a.cost?.totalCost) || 0;
          const sellingPrice = Number(a.price) || 0;
          return {
            animal: a,
            buyingPrice,
            totalCost,
            days: a.cost?.daysOnFeed ?? 0,
            sellingPrice,
            profit: round2(sellingPrice - totalCost),
          };
        })
        .sort(COMPARE_BY[sortBy]),
    [yearAnimals, sortBy]
  );

  const totals = rows.reduce(
    (sum, r) => ({
      selling: sum.selling + r.sellingPrice,
      cost: sum.cost + r.totalCost,
    }),
    { selling: 0, cost: 0 }
  );
  const netProfit = round2(totals.selling - totals.cost);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl text-brand">Sold {label}s</CardTitle>
        <CardDescription>
          Profit or loss = selling price − total cost (buying price, food, fodder and daily extra).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {animals.length > 0 && (
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-1">
                <label htmlFor="sold-year" className="text-sm font-medium">
                  Year bought
                </label>
                <select
                  id="sold-year"
                  value={selectedYear}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="block h-9 rounded-md border bg-transparent px-3 text-sm"
                >
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="sold-sort" className="text-sm font-medium">
                  Sort by
                </label>
                <select
                  id="sold-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="block h-9 rounded-md border bg-transparent px-3 text-sm"
                >
                  {Object.entries(SORT_OPTIONS).map(([value, text]) => (
                    <option key={value} value={value}>
                      {text}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Button
              variant="outline"
              disabled={yearAnimals.length === 0}
              onClick={() =>
                downloadCattleYearPdf({ farmName: farm?.farmName, type, year: selectedYear, animals: yearAnimals })
              }
            >
              Download PDF ({yearAnimals.length})
            </Button>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : !anySold ? (
          <p className="text-sm text-muted-foreground">No {label}s sold yet.</p>
        ) : rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No {label}s bought in {selectedYear} have been sold.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted p-4 text-sm sm:grid-cols-4">
              <StatTile label="Sold" value={`${rows.length} ${rows.length === 1 ? label : `${label}s`}`} />
              <StatTile label="Total selling price" value={tk(totals.selling)} />
              <StatTile label="Total cost" value={tk(totals.cost)} />
              <StatTile
                label={netProfit >= 0 ? "Net profit" : "Net loss"}
                value={tk(Math.abs(netProfit))}
                strong
              />
            </div>

            <div className="fade-scroll max-h-105 overflow-auto">
              <table className="w-full min-w-225 text-left text-sm">
                <thead className="sticky top-0 border-b bg-card text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Tag</th>
                    <th className="py-2 pr-3 font-semibold">Sold on</th>
                    <th className="py-2 pr-3 text-right font-semibold">Buying price</th>
                    <th className="py-2 pr-3 text-right font-semibold">Total cost</th>
                    <th className="py-2 pr-3 text-right font-semibold">Farming duration</th>
                    <th className="py-2 pr-3 text-right font-semibold">Selling price</th>
                    <th className="py-2 text-right font-semibold">Profit / loss</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rows.map((r) => (
                    <tr key={r.animal._id}>
                      <td className="py-3 pr-3 font-semibold">{r.animal.tag}</td>
                      <td className="py-3 pr-3">{new Date(r.animal.soldAt).toLocaleDateString()}</td>
                      <td className="py-3 pr-3 text-right">{tk(r.buyingPrice)}</td>
                      <td className="py-3 pr-3 text-right">{tk(r.totalCost)}</td>
                      <td className="py-3 pr-3 text-right">
                        {r.days} {r.days === 1 ? "day" : "days"}
                      </td>
                      <td className="py-3 pr-3 text-right">{tk(r.sellingPrice)}</td>
                      <td
                        className={`py-3 text-right font-semibold ${
                          r.profit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"
                        }`}
                      >
                        {r.profit >= 0 ? "Profit " : "Loss "}
                        {tk(Math.abs(r.profit))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
