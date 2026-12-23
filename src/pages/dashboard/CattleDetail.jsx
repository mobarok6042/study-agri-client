import { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useOutletContext, useParams } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import CattlePhoto from "@/components/CattlePhoto.jsx";
import PhotoComparison from "@/components/PhotoComparison.jsx";
import CattleNotes from "@/components/CattleNotes.jsx";
import SectionNav from "@/components/SectionNav.jsx";
import ManageRationDialog from "@/components/ManageRationDialog.jsx";
import StatTile from "@/components/StatTile.jsx";
import { api } from "@/lib/api.js";
import { amount, todayISO, tk } from "@/lib/format.js";

const GROUP_LABEL = { fodder: "Fodder", ingredient: "Ingredient", concentrate: "Concentrated feed" };

// Day keys come from the server as YYYY-MM-DD; show them in the local date format.
const dayLabel = (key) => new Date(`${key}T00:00:00`).toLocaleDateString();

// Details of one cattle: its ration, weight log, food cost to date and the day-by-day cost.
// Changes this cattle's extra cost per day. The new value applies to every day on feed.
function ExtraCostEditor({ animal, value, onSaved }) {
  const [draft, setDraft] = useState(String(value));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setDraft(String(value)), [value]);

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api(`/animals/${animal._id}/extra`, { method: "PUT", body: { extraPerDay: draft } });
      await onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const unchanged = draft === "" || draft === String(value);

  return (
    <form onSubmit={save} className="mt-4 flex flex-wrap items-end gap-3 rounded-lg border p-4">
      <div className="space-y-2">
        <Label htmlFor="extra-per-day">Extra cost per day (Tk)</Label>
        <Input
          id="extra-per-day"
          type="number"
          min="0"
          step="0.01"
          className="w-40"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
      </div>
      <Button type="submit" disabled={saving || unchanged}>
        {saving ? "Saving..." : "Save extra cost"}
      </Button>
      <p className="w-full text-xs text-muted-foreground">
        Applies to every day on feed, so the cost above updates right away. Set 0 for no extra cost.
      </p>
      {error && <p className="w-full text-sm text-destructive">{error}</p>}
    </form>
  );
}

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

  // periods defaults to [] so an older server response without it still renders.
  const { animal, summary, ration, byFood, periods = [], weights, missingPrices } = data;
  const isActive = animal.status === "active";
  const label = animal.type === "cow" ? "Cow" : "Goat";
  const sold = animal.status === "sold";

  // A sold cattle's record is closed. Visitors are sent to the sold cattle list instead of its page.
  if (sold) return <Navigate to={`/dashboard/sold-cattle?type=${type}`} replace />;

  // Sections shown in the sub navigation. Each id matches a section below.
  const sections = [
    { id: "details", label: "Cattle details" },
    ...(animal.photo && animal.previousPhoto?.url ? [{ id: "before-after", label: "Before and after" }] : []),
    { id: "notes", label: "Daily notes" },
    { id: "ration", label: "Current ration" },
    { id: "feed-and-weights", label: "Food and weight" },
    { id: "cost-record", label: "Cost record" },
  ];

  return (
    <div className="space-y-6">
      {backLink}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <SectionNav items={sections} />

      <Card id="details" className="scroll-mt-44">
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
            <StatTile label="Daily cost (food + fodder + extra)" value={tk(summary.dailyCost)} />
            <StatTile label="Food cost to date" value={tk(summary.foodCost)} />
            <StatTile label="Fodder cost to date" value={tk(summary.fodderCost)} />
            <StatTile label="Extra cost to date" value={tk(summary.extraCost)} />
            <StatTile label="Buying price" value={tk(summary.buyingPrice)} />
            <StatTile label="Food kg per day" value={`${amount(summary.feedKgPerDay)} kg`} />
            <StatTile label="Total cost" value={tk(summary.totalCost)} strong />
          </div>
          <p className="text-xs text-muted-foreground">
            Total cost = buying price + food cost to date + fodder cost to date + extra cost to date (Tk{" "}
            {summary.extraPerDay} for every day on feed). Every day is costed at the current ingredient prices, so a price
            change updates this cost. A ration change applies from the day it is made.
          </p>
          {isActive && <ExtraCostEditor animal={animal} value={summary.extraPerDay} onSaved={load} />}
        </CardContent>
      </Card>

      {animal.photo && animal.previousPhoto?.url && (
        <Card id="before-after" className="scroll-mt-44">
          <CardHeader>
            <CardTitle className="text-lg text-brand">Before and after</CardTitle>
            <CardDescription>The photo this cattle had before it was changed, next to the current one.</CardDescription>
          </CardHeader>
          <CardContent>
            <PhotoComparison before={animal.previousPhoto} after={animal.photo} tag={animal.tag} />
          </CardContent>
        </Card>
      )}

      <div id="notes" className="scroll-mt-44">
        <CattleNotes animalId={animal._id} />
      </div>

      <Card id="ration" className="scroll-mt-44">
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

      <div id="feed-and-weights" className="grid scroll-mt-44 gap-6 xl:grid-cols-2">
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

      <Card id="cost-record" className="scroll-mt-44">
        <CardHeader>
          <CardTitle className="text-lg text-brand">Cost record</CardTitle>
          <CardDescription>
            Cost for each stretch of days on feed, at the current ingredient prices. A new row starts whenever the ration
            changes. Total till date starts from the buying price and adds each row.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="fade-scroll max-h-105 overflow-auto">
            <table className="w-full min-w-225 text-left text-sm">
              <thead className="sticky top-0 border-b bg-card text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2 pr-3 font-semibold">Start date</th>
                  <th className="py-2 pr-3 font-semibold">End date</th>
                  <th className="py-2 pr-3 font-semibold">Ration</th>
                  <th className="py-2 pr-3 text-right font-semibold">Days feeding</th>
                  <th className="py-2 pr-3 text-right font-semibold">Food cost</th>
                  <th className="py-2 pr-3 text-right font-semibold">Fodder cost</th>
                  <th className="py-2 pr-3 text-right font-semibold">Extra cost</th>
                  <th className="py-2 pr-3 text-right font-semibold">Ration total cost</th>
                  <th className="py-2 text-right font-semibold">Total cost till date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="py-2 pr-3">{new Date(animal.buyingDate).toLocaleDateString()}</td>
                  <td className="py-2 pr-3 text-muted-foreground">—</td>
                  <td className="py-2 pr-3 text-muted-foreground">Buying price</td>
                  <td className="py-2 pr-3 text-right">—</td>
                  <td className="py-2 pr-3 text-right">—</td>
                  <td className="py-2 pr-3 text-right">—</td>
                  <td className="py-2 pr-3 text-right">—</td>
                  <td className="py-2 pr-3 text-right">—</td>
                  <td className="py-2 text-right">{tk(summary.buyingPrice)}</td>
                </tr>
                {periods.map((period) => (
                  <tr key={period.from}>
                    <td className="py-2 pr-3">{dayLabel(period.from)}</td>
                    <td className="py-2 pr-3">
                      {period.to === todayISO() ? `${dayLabel(period.to)} (today)` : dayLabel(period.to)}
                    </td>
                    <td className="py-2 pr-3 text-muted-foreground">
                      {period.ration.length > 0 ? period.ration.map((item) => item.name).join(", ") : "No ration"}
                    </td>
                    <td className="py-2 pr-3 text-right">{period.days}</td>
                    <td className="py-2 pr-3 text-right">{tk(period.foodCost)}</td>
                    <td className="py-2 pr-3 text-right">{tk(period.fodderCost)}</td>
                    <td className="py-2 pr-3 text-right">{tk(period.extraCost)}</td>
                    <td className="py-2 pr-3 text-right">{tk(period.cost)}</td>
                    <td className="py-2 text-right font-semibold">{tk(period.totalTillDate)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t font-semibold">
                  <td className="py-3 pr-3" colSpan={8}>
                    Total cost till date
                  </td>
                  <td className="py-3 text-right text-brand">{tk(summary.totalCost)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
          {periods.length === 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              This animal has not started on feed yet (its buying date is in the future).
            </p>
          )}
        </CardContent>
      </Card>

      {managing && (
        <ManageRationDialog animal={animal} onClose={() => setManaging(false)} onSaved={load} />
      )}
    </div>
  );
}
