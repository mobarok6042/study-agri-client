import { useCallback, useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import CattlePhoto from "@/components/CattlePhoto.jsx";
import ManageRationDialog from "@/components/ManageRationDialog.jsx";
import StatTile from "@/components/StatTile.jsx";
import { api } from "@/lib/api.js";
import { amount, todayISO, tk } from "@/lib/format.js";

const GROUP_LABEL = { fodder: "Fodder", ingredient: "Ingredient", concentrate: "Concentrated feed" };

// Details of one cattle: its ration, weight log, food cost to date and the day-by-day cost.
export default function CattleDetail() {
  const { id } = useParams();
  const { type } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [managing, setManaging] = useState(false);
  const [weightDate, setWeightDate] = useState(todayISO());
  const [weightKg, setWeightKg] = useState("");
  const [savingWeight, setSavingWeight] = useState(false);

  const load = useCallback(() => api(`/animals/${id}`).then(setData), [id]);

  useEffect(() => {
    setError("");
    setData(null);
    load().catch((err) => setError(err.message));
  }, [load]);

  async function addWeight(e) {
    e.preventDefault();
    setError("");
    setSavingWeight(true);
    try {
      await api(`/animals/${id}/weights`, { method: "POST", body: { weight: Number(weightKg), date: weightDate } });
      setWeightKg("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingWeight(false);
    }
  }

  const backLink = (
    <Link to={`/dashboard/cattle-list?type=${type}`} className="text-sm font-medium text-brand underline">
      ← Back to cattle list
    </Link>
  );

  if (error && !data) {
    return (
      <div className="space-y-4">
        {backLink}
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }
  if (!data) return <p className="py-12 text-center text-sm text-muted-foreground">Loading...</p>;

  const { animal, summary, ration, byFood, daily, weights, missingPrices } = data;
  const isActive = animal.status === "active";
  const label = animal.type === "cow" ? "Cow" : "Goat";
  const sold = animal.status === "sold";

  return (
    <div className="space-y-6">
      {backLink}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
          <div>
            <CardTitle className="text-xl text-brand">
              {label} {animal.tag}
            </CardTitle>
            <CardDescription>
              {animal.breed} · bought {new Date(animal.buyingDate).toLocaleDateString()}
              {animal.age !== null && animal.age !== undefined ? ` · ${animal.age} months old` : ""}
            </CardDescription>
          </div>
          <div className="flex items-center gap-3">
            {sold ? <Badge variant="outline">Sold</Badge> : <Badge variant="secondary">Active</Badge>}
            {isActive && <Button onClick={() => setManaging(true)}>Manage ration</Button>}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-[1fr_auto]">
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <StatTile label="Buying price" value={tk(animal.buyingPrice)} />
              <StatTile label="Live weight at purchase" value={`${amount(animal.weight)} kg`} />
              <StatTile label="Current weight" value={`${amount(summary.currentWeight)} kg`} />
              {sold && <StatTile label="Sold for" value={tk(animal.price)} />}
              {sold && <StatTile label="Sold on" value={new Date(animal.soldAt).toLocaleDateString()} />}
              {animal.notes && <StatTile label="Notes" value={animal.notes} />}
            </div>
            <CattlePhoto animal={animal} onChanged={load} size="lg" />
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-lg bg-muted p-4 text-sm sm:grid-cols-4">
            <StatTile label="Farming for" value={`${summary.daysOnFeed} ${summary.daysOnFeed === 1 ? "day" : "days"}`} />
            <StatTile label="Fodder per day" value={tk(summary.fodderPerDay)} />
            <StatTile label="Food per day" value={tk(summary.foodPerDay)} />
            <StatTile label="Daily cost (food + fodder + Tk 50)" value={tk(summary.dailyCost)} />
            <StatTile label="Food cost to date" value={tk(summary.foodCost)} />
            <StatTile label="Fodder cost to date" value={tk(summary.fodderCost)} />
            <StatTile label="Extra cost to date" value={tk(summary.extraCost)} />
            <StatTile label="Buying price (not in total)" value={tk(summary.buyingPrice)} />
            <StatTile label="Food kg per day" value={`${amount(summary.feedKgPerDay)} kg`} />
            <StatTile label="Total cost" value={tk(summary.totalCost)} strong />
          </div>
          <p className="text-xs text-muted-foreground">
            Total cost = food cost to date + extra cost to date (Tk {summary.extraPerDay} for every day on feed) + fodder
            cost to date. The buying price is not included. Each day uses that day's weight, ration and ingredient
            prices. A change applies from the day it is made.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-brand">Current ration</CardTitle>
          <CardDescription>
            {ration.effectiveFrom
              ? `In force since ${new Date(ration.effectiveFrom).toLocaleDateString()}. Kg per day uses today's weight.`
              : "No ration yet. Use Manage ration to add food."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {missingPrices.length > 0 && (
            <Alert className="mb-4">
              <AlertDescription>
                No price found for: {missingPrices.join(", ")}. Those foods count as Tk 0 until they are priced.
              </AlertDescription>
            </Alert>
          )}
          {ration.items.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Food</th>
                    <th className="py-2 pr-3 font-semibold">Kg per 100 kg</th>
                    <th className="py-2 pr-3 font-semibold">Kg per day now</th>
                    <th className="py-2 pr-3 font-semibold">Price per kg now</th>
                    <th className="py-2 font-semibold">Cost per day now</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {ration.items.map((item, index) => (
                    <tr key={`${item.kind}-${item.mealId ?? item.name}-${index}`}>
                      <td className="py-2 pr-3">
                        <span className="font-medium">{item.name}</span>{" "}
                        <Badge variant="outline">{GROUP_LABEL[item.group]}</Badge>
                      </td>
                      <td className="py-2 pr-3">{item.kgPer100kg}</td>
                      <td className="py-2 pr-3">{amount(item.kgPerDay)} kg</td>
                      <td className="py-2 pr-3">{item.pricePerKg === null ? "no price" : tk(item.pricePerKg)}</td>
                      <td className="py-2">{tk(item.costPerDay)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-brand">Food cost by item</CardTitle>
            <CardDescription>Total kg and cost from the buying day to today.</CardDescription>
          </CardHeader>
          <CardContent>
            {byFood.length === 0 ? (
              <p className="text-sm text-muted-foreground">No food costed yet.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Food</th>
                    <th className="py-2 pr-3 font-semibold">Kg</th>
                    <th className="py-2 font-semibold">Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {byFood.map((row) => (
                    <tr key={`${row.kind}-${row.name}`}>
                      <td className="py-2 pr-3">
                        {row.name} <Badge variant="outline">{GROUP_LABEL[row.group]}</Badge>
                      </td>
                      <td className="py-2 pr-3">{amount(row.kg)}</td>
                      <td className="py-2">{tk(row.cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-brand">Weight log</CardTitle>
            <CardDescription>Food is recalculated from the day each weight is recorded.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isActive && (
              <form onSubmit={addWeight} className="grid gap-3 sm:grid-cols-[160px_1fr_auto] sm:items-end">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Date</p>
                  <Input type="date" value={weightDate} max={todayISO()} onChange={(e) => setWeightDate(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Weight (kg)</p>
                  <Input
                    type="number"
                    min="0"
                    step="0.1"
                    placeholder="kg"
                    aria-label="Weight in kg"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" disabled={savingWeight}>
                  {savingWeight ? "Saving..." : "Add weight"}
                </Button>
              </form>
            )}
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3 font-semibold">From</th>
                  <th className="py-2 font-semibold">Weight</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {[...weights].reverse().map((w) => (
                  <tr key={`${w.key}-${w.kg}`}>
                    <td className="py-2 pr-3">{new Date(`${w.key}T00:00:00`).toLocaleDateString()}</td>
                    <td className="py-2">{amount(w.kg)} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-brand">Daily cost</CardTitle>
          <CardDescription>
            One row per day on feed, newest first. Food uses that day's weight, ration and prices; Tk{" "}
            {summary.extraPerDay} extra is added every day.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {daily.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              This animal has not started on feed yet (its buying date is in the future).
            </p>
          ) : (
            <div className="fade-scroll max-h-105 overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 border-b bg-card text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Date</th>
                    <th className="py-2 pr-3 font-semibold">Weight</th>
                    <th className="py-2 pr-3 font-semibold">Food kg</th>
                    <th className="py-2 pr-3 font-semibold">Food cost</th>
                    <th className="py-2 pr-3 font-semibold">Fodder cost</th>
                    <th className="py-2 pr-3 font-semibold">Extra</th>
                    <th className="py-2 pr-3 font-semibold">Daily total</th>
                    <th className="py-2 font-semibold">Total so far</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {[...daily].reverse().map((day) => (
                    <tr key={day.date}>
                      <td className="py-2 pr-3">{new Date(`${day.date}T00:00:00`).toLocaleDateString()}</td>
                      <td className="py-2 pr-3">{amount(day.weight)} kg</td>
                      <td className="py-2 pr-3">{amount(day.feedKg)}</td>
                      <td className="py-2 pr-3">{tk(day.feedCost)}</td>
                      <td className="py-2 pr-3">{tk(day.fodderCost)}</td>
                      <td className="py-2 pr-3">{tk(day.extra)}</td>
                      <td className="py-2 pr-3">{tk(day.total)}</td>
                      <td className="py-2">{tk(day.totalSoFar)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {managing && (
        <ManageRationDialog animal={animal} onClose={() => setManaging(false)} onSaved={load} />
      )}
    </div>
  );
}
