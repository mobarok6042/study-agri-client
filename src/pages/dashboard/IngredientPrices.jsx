import { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/lib/api.js";

const pad = (n) => String(n).padStart(2, "0");
const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const formatDay = (value) => (value ? new Date(value).toLocaleDateString() : "—");

const COLORS = ["#1f7a4d", "#f5b335", "#36a269", "#0f3d2e", "#d9534f", "#5b7cfa", "#8e44ad", "#16a085"];

// Simple line chart of price per kg over time, one line per ingredient.
function PriceChart({ entries }) {
  if (entries.length === 0) {
    return <p className="py-10 text-center text-sm text-muted-foreground">No price history in this range.</p>;
  }

  const W = 720;
  const H = 300;
  const P = { left: 56, right: 20, top: 16, bottom: 40 };
  const times = entries.map((e) => new Date(e.date).getTime());
  const minT = Math.min(...times);
  const maxT = Math.max(...times);
  const maxP = Math.max(...entries.map((e) => e.pricePerKg), 1);

  const x = (t) =>
    maxT === minT ? P.left + (W - P.left - P.right) / 2 : P.left + ((t - minT) / (maxT - minT)) * (W - P.left - P.right);
  const y = (p) => H - P.bottom - (p / maxP) * (H - P.top - P.bottom);

  const names = [...new Set(entries.map((e) => e.name))];
  const series = names.map((name, i) => ({
    name,
    color: COLORS[i % COLORS.length],
    points: entries
      .filter((e) => e.name === name)
      .map((e) => ({ x: x(new Date(e.date).getTime()), y: y(e.pricePerKg), e })),
  }));

  return (
    <div className="space-y-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Ingredient price chart">
        {/* Y axis labels and grid */}
        {[0, maxP / 2, maxP].map((value) => (
          <g key={value}>
            <line x1={P.left} x2={W - P.right} y1={y(value)} y2={y(value)} stroke="#e5e7eb" />
            <text x={P.left - 8} y={y(value) + 4} textAnchor="end" fontSize="11" fill="#5b6b63">
              {value.toFixed(0)}
            </text>
          </g>
        ))}
        {/* X axis labels: first and last date */}
        <text x={P.left} y={H - 12} fontSize="11" fill="#5b6b63">{new Date(minT).toLocaleDateString()}</text>
        <text x={W - P.right} y={H - 12} textAnchor="end" fontSize="11" fill="#5b6b63">{new Date(maxT).toLocaleDateString()}</text>

        {series.map((s) => (
          <g key={s.name}>
            {s.points.length > 1 && (
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth="2.5"
                points={s.points.map((p) => `${p.x},${p.y}`).join(" ")}
              />
            )}
            {s.points.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r="4" fill={s.color}>
                <title>{`${s.name}: ${p.e.pricePerKg} on ${new Date(p.e.date).toLocaleDateString()}`}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>

      <div className="flex flex-wrap gap-4 text-sm">
        {series.map((s) => (
          <span key={s.name} className="inline-flex items-center gap-2">
            <span className="size-3 rounded-full" style={{ background: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function IngredientPrices() {
  const [ingredients, setIngredients] = useState([]);
  const [edits, setEdits] = useState({}); // name -> { price, date } while a row is being changed
  const [newItem, setNewItem] = useState({ name: "", category: "", pricePerKg: "", date: todayIso() });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(null);

  const [chartOpen, setChartOpen] = useState(false);
  const [filter, setFilter] = useState({ name: "", from: "", to: "" });
  const [history, setHistory] = useState([]);

  async function load() {
    const data = await api("/ingredients");
    setIngredients(data.ingredients);
    setEdits({});
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  // The chart's history reloads whenever the filters change.
  useEffect(() => {
    if (!chartOpen) return;
    const params = new URLSearchParams();
    if (filter.name) params.set("name", filter.name);
    if (filter.from) params.set("from", filter.from);
    if (filter.to) params.set("to", filter.to);
    const query = params.toString();
    api(`/ingredients/history${query ? `?${query}` : ""}`)
      .then((data) => setHistory(data.entries))
      .catch((err) => setError(err.message));
  }, [chartOpen, filter]);

  async function savePrice(name, pricePerKg, date, category) {
    setError("");
    setMessage("");
    setBusy(name);
    try {
      await api("/ingredients", { method: "PUT", body: { name, pricePerKg, date, category } });
      setMessage(`Saved ${name} at ${pricePerKg} per kg on ${formatDay(date)}.`);
      await load();
      if (chartOpen) setFilter((f) => ({ ...f }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  }

  async function addItem(e) {
    e.preventDefault();
    await savePrice(newItem.name.trim(), newItem.pricePerKg, newItem.date, newItem.category);
    setNewItem({ name: "", category: "", pricePerKg: "", date: todayIso() });
  }

  const chartNames = ingredients.map((i) => i.name);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-brand">Food ingredient prices</CardTitle>
            <CardDescription>
              Price per kilogram. Each change is saved with its date. These prices are used for concentrated meals.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {message && (
              <Alert>
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            {ingredients.length === 0 ? (
              <p className="text-sm text-muted-foreground">No ingredients yet. Add one on the right.</p>
            ) : (
              <div className="space-y-2">
                <ul className="space-y-3">
                  {ingredients.map((item) => {
                    const edit = edits[item.name];
                    const price = edit?.price ?? String(item.pricePerKg);
                    const date = edit?.date ?? todayIso();
                    const changed = edit !== undefined && edit.price !== String(item.pricePerKg);
                    return (
                      <li key={item.name} className="glass space-y-3 rounded-xl p-4">
                        {/* Name on its own line so long names are never cut off. */}
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="min-w-0 wrap-break-word text-base font-semibold">{item.name}</h3>
                            <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium capitalize text-accent-foreground">
                              {item.category ?? "type not set"}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted-foreground">
                            Current {item.pricePerKg} per kg · since {formatDay(item.priceDate)}
                          </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
                          <div className="space-y-1">
                            <span className="text-xs font-medium text-muted-foreground">Price per kg</span>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              aria-label={`New price per kg of ${item.name}`}
                              value={price}
                              onChange={(e) =>
                                setEdits((s) => ({ ...s, [item.name]: { price: e.target.value, date } }))
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <span className="text-xs font-medium text-muted-foreground">Date</span>
                            <Input
                              type="date"
                              aria-label={`Date of new price for ${item.name}`}
                              value={date}
                              onChange={(e) =>
                                setEdits((s) => ({ ...s, [item.name]: { price, date: e.target.value } }))
                              }
                            />
                          </div>
                          <Button
                            className="w-full sm:w-28"
                            disabled={busy === item.name || !changed}
                            onClick={() => savePrice(item.name, price, date)}
                          >
                            Save
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-brand">Add ingredient</CardTitle>
            <CardDescription>New ingredient with its price and date. Use an existing name to change its price.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={addItem} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ing-name">Ingredient name</Label>
                <Input
                  id="ing-name"
                  value={newItem.name}
                  onChange={(e) => setNewItem((n) => ({ ...n, name: e.target.value }))}
                  placeholder="e.g. Lentil husk"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ing-category">Ingredient type</Label>
                <select
                  id="ing-category"
                  className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                  value={newItem.category}
                  onChange={(e) => setNewItem((n) => ({ ...n, category: e.target.value }))}
                  required
                >
                  <option value="" disabled>
                    Choose a type
                  </option>
                  <option value="granular">Granular</option>
                  <option value="supplement">Supplement</option>
                  <option value="fodder">Fodder</option>
                </select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ing-price">Price per kg</Label>
                  <Input
                    id="ing-price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={newItem.pricePerKg}
                    onChange={(e) => setNewItem((n) => ({ ...n, pricePerKg: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ing-date">Date</Label>
                  <Input
                    id="ing-date"
                    type="date"
                    value={newItem.date}
                    onChange={(e) => setNewItem((n) => ({ ...n, date: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={busy !== null}>
                Save ingredient
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {chartOpen && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-brand">Price chart</CardTitle>
            <CardDescription>Price history per kg. Choose an ingredient and a date range.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-wrap items-end gap-4">
              <div className="space-y-2">
                <Label htmlFor="chart-name">Ingredient</Label>
                <select
                  id="chart-name"
                  className="h-9 rounded-md border bg-transparent px-3 text-sm"
                  value={filter.name}
                  onChange={(e) => setFilter((f) => ({ ...f, name: e.target.value }))}
                >
                  <option value="">All ingredients</option>
                  {chartNames.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="chart-from">From</Label>
                <Input id="chart-from" type="date" className="w-40" value={filter.from} onChange={(e) => setFilter((f) => ({ ...f, from: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="chart-to">To</Label>
                <Input id="chart-to" type="date" className="w-40" value={filter.to} onChange={(e) => setFilter((f) => ({ ...f, to: e.target.value }))} />
              </div>
              <Button variant="outline" onClick={() => setFilter({ name: "", from: "", to: "" })}>
                Clear filters
              </Button>
            </div>

            <PriceChart entries={history} />

            {history.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-4 font-semibold">Date</th>
                      <th className="py-2 pr-4 font-semibold">Ingredient</th>
                      <th className="py-2 pr-4 font-semibold">Type</th>
                      <th className="py-2 font-semibold">Price per kg</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {[...history].reverse().map((e) => (
                      <tr key={e._id}>
                        <td className="py-2 pr-4">{formatDay(e.date)}</td>
                        <td className="py-2 pr-4">{e.name}</td>
                        <td className="py-2 pr-4 capitalize">{e.category ?? "—"}</td>
                        <td className="py-2">{e.pricePerKg}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="flex justify-center">
        <Button size="lg" variant={chartOpen ? "outline" : "default"} onClick={() => setChartOpen((o) => !o)}>
          {chartOpen ? "Hide price chart" : "Get price chart"}
        </Button>
      </div>
    </div>
  );
}
