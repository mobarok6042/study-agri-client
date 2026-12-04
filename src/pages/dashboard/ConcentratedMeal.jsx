import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api } from "@/lib/api.js";

const emptyRow = { ingredient: "", amount: "" };

// Granular ingredients are a % of the mix; supplements are kg per 100 kg of granular feed.
const UNIT = {
  granular: { label: "% of mix", short: "%" },
  supplement: { label: "kg per 100 kg", short: " kg/100 kg" },
};

const TYPE_LABEL = { granular: "Granular", supplement: "Supplement" };

export default function ConcentratedMeal() {
  const { type } = useOutletContext();
  const label = type === "cow" ? "cow" : "goat";
  const [ingredients, setIngredients] = useState([]);
  const [meals, setMeals] = useState([]);
  const [name, setName] = useState("");
  const [rows, setRows] = useState([emptyRow]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const [ing, mealData] = await Promise.all([api("/ingredients"), api(`/meals?type=${type}`)]);
    setIngredients(ing.ingredients);
    setMeals(mealData.meals);
  }

  useEffect(() => {
    setError("");
    setMessage("");
    load().catch((err) => setError(err.message));
  }, [type]);

  // Only granular and supplement ingredients can go in a concentrate.
  const usable = useMemo(
    () => ingredients.filter((i) => i.category === "granular" || i.category === "supplement"),
    [ingredients]
  );
  const byName = useMemo(() => new Map(ingredients.map((i) => [i.name, i])), [ingredients]);

  // Preview, using the same rules as the server.
  const granularTotal = rows.reduce((sum, r) => {
    const cat = byName.get(r.ingredient)?.category;
    return cat === "granular" ? sum + (Number(r.amount) || 0) : sum;
  }, 0);
  const supplementKg = rows.reduce((sum, r) => {
    const cat = byName.get(r.ingredient)?.category;
    return cat === "supplement" ? sum + (Number(r.amount) || 0) : sum;
  }, 0);
  const batchKg = 100 + supplementKg;
  const batchCost = rows.reduce((sum, r) => {
    const found = byName.get(r.ingredient);
    if (!found || (found.category !== "granular" && found.category !== "supplement")) return sum;
    return sum + found.pricePerKg * (Number(r.amount) || 0);
  }, 0);
  const costPerKg = batchKg > 0 ? batchCost / batchKg : 0;
  const granularOk = Math.abs(granularTotal - 100) <= 0.5;

  const updateRow = (index, field, value) =>
    setRows((list) => list.map((row, i) => (i === index ? { ...row, [field]: value } : row)));

  async function save(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const body = {
        type,
        name: name.trim(),
        items: rows.filter((r) => r.ingredient).map((r) => ({ ingredient: r.ingredient, amount: r.amount })),
      };
      const data = await api("/meals", { method: "POST", body });
      setMessage(
        `Saved "${data.meal.name}": ${data.meal.costPerKg} per kg for a ${data.meal.totalKg} kg batch.`
      );
      setName("");
      setRows([emptyRow]);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteMeal(meal) {
    if (!window.confirm(`Delete "${meal.name}"? It leaves this list. Rations that already use it keep their past costs.`)) {
      return;
    }
    setError("");
    setMessage("");
    try {
      await api(`/meals/${meal._id}`, { method: "DELETE" });
      setMessage(`Deleted "${meal.name}".`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const noUsable = usable.length === 0;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-brand">Make concentrated meal for {label}s</CardTitle>
          <CardDescription>
            Name the feed. Granular ingredients are a percentage of the mix (total 100%). Supplements are weight
            per 100 kg of granular feed. The price per kg is worked out from the saved ingredient prices.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={save} className="space-y-5">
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
              {noUsable && (
                <Alert>
                  <AlertDescription>
                    No granular or supplement ingredients found yet. Add them with a price and a type in "Update food
                    ingredient price". Ingredients saved without a type are not listed here.
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="meal-name">Feed name</Label>
                <Input
                  id="meal-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Growing concentrate"
                  required
                />
              </div>

              <div className="space-y-3">
                <div className="hidden grid-cols-[minmax(0,1fr)_200px_96px] gap-3 px-1 text-xs font-semibold uppercase text-muted-foreground sm:grid">
                  <span>Ingredient</span>
                  <span>Amount</span>
                  <span />
                </div>
                {rows.map((row, index) => {
                  const cat = byName.get(row.ingredient)?.category;
                  const unit = UNIT[cat];
                  return (
                    <div
                      key={index}
                      className="glass grid items-start gap-3 rounded-xl p-3 sm:grid-cols-[minmax(0,1fr)_200px_96px]"
                    >
                      <div className="min-w-0 space-y-1">
                        <Select value={row.ingredient} onValueChange={(v) => updateRow(index, "ingredient", v)}>
                          <SelectTrigger className="w-full data-[size=default]:h-9" aria-label="Ingredient">
                            <SelectValue placeholder="Choose ingredient" />
                          </SelectTrigger>
                          <SelectContent>
                            {usable.map((i) => (
                              <SelectItem key={i.name} value={i.name}>
                                {i.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          Type: {cat ? TYPE_LABEL[cat] : "not selected"}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <Input
                          type="number"
                          min="0"
                          step="0.1"
                          placeholder={unit ? unit.label : "amount"}
                          aria-label={unit ? unit.label : "amount"}
                          value={row.amount}
                          onChange={(e) => updateRow(index, "amount", e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">{unit ? unit.label : "Choose an ingredient first"}</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        disabled={rows.length === 1}
                        onClick={() => setRows((list) => list.filter((_, i) => i !== index))}
                      >
                        Remove
                      </Button>
                    </div>
                  );
                })}
              </div>

              <div className="grid gap-3 rounded-lg bg-muted p-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs uppercase text-muted-foreground">Granular total</p>
                  <p className={granularOk ? "font-semibold" : "font-semibold text-destructive"}>
                    {granularTotal.toFixed(1)}% {granularOk ? "" : "(must be 100%)"}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase text-muted-foreground">Batch weight</p>
                  <p className="font-semibold">{batchKg.toFixed(1)} kg</p>
                  <p className="text-xs text-muted-foreground">100 kg granular + {supplementKg.toFixed(1)} kg supplement</p>
                </div>
                <div>
                  <p className="text-xs uppercase text-muted-foreground">Price per kg</p>
                  <p className="font-semibold">{costPerKg.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">batch cost {batchCost.toFixed(2)}</p>
                </div>
              </div>

              <div className="flex flex-wrap justify-between gap-3">
                <Button type="button" variant="outline" onClick={() => setRows((list) => [...list, emptyRow])}>
                  Add ingredient
                </Button>
                <Button type="submit" disabled={saving || !granularOk || noUsable}>
                  {saving ? "Saving..." : "Save feed"}
                </Button>
              </div>
            </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-brand">Saved {label} feeds</CardTitle>
          <CardDescription>{meals.length} saved</CardDescription>
        </CardHeader>
        <CardContent>
          {meals.length === 0 ? (
            <p className="text-sm text-muted-foreground">No feeds saved yet.</p>
          ) : (
            <ul className="space-y-4">
              {meals.map((meal) => (
                <li key={meal._id} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{meal.name}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{meal.costPerKg} per kg</Badge>
                      <Button size="sm" variant="outline" onClick={() => deleteMeal(meal)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                  {meal.totalKg !== undefined && (
                    <p className="mt-1 text-xs text-muted-foreground">Batch {meal.totalKg} kg · cost {meal.totalCost}</p>
                  )}
                  <p className="mt-2 text-xs text-muted-foreground">
                    {meal.items
                      .map((i) =>
                        i.category === "supplement"
                          ? `${i.ingredient} ${i.amount} kg/100 kg`
                          : `${i.ingredient} ${i.amount ?? i.percent}%`
                      )
                      .join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
