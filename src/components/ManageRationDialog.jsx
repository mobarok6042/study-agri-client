import { useEffect, useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StatTile from "@/components/StatTile.jsx";
import { amount, tk } from "@/lib/format.js";
import { api } from "@/lib/api.js";

const GROUP_LABEL = { fodder: "Fodder", ingredient: "Ingredient", concentrate: "Concentrated feed" };
const FOOD_TYPES = [
  { value: "fodder", label: "Fodder" },
  { value: "ingredient", label: "Ingredient" },
  { value: "meal", label: "Concentrated feed" },
];

// Manage one animal's ration. Amounts are kg per 100 kg of the animal's weight per day.
// Each save applies from today on; earlier days keep the ration they had.
export default function ManageRationDialog({ animal, onClose, onSaved }) {
  const label = animal.type === "cow" ? "cow" : "goat";
  const [report, setReport] = useState(null); // ration, cost summary and prices, from the server
  const [ingredients, setIngredients] = useState([]);
  const [meals, setMeals] = useState([]);
  const [foodKind, setFoodKind] = useState("fodder");
  const [choice, setChoice] = useState(null);
  const [kg, setKg] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([api(`/rations?animalId=${animal._id}`), api("/ingredients"), api(`/meals?type=${animal.type}`)])
      .then(([reportData, ingredientData, mealData]) => {
        setReport(reportData);
        setIngredients(ingredientData.ingredients);
        setMeals(mealData.meals);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [animal._id, animal.type]);

  // Saves the whole ration. The server prices it again and sends the report back.
  async function saveItems(items) {
    setSaving(true);
    setError("");
    try {
      const data = await api("/rations", {
        method: "PUT",
        body: {
          animalId: animal._id,
          items: items.map((item) =>
            item.kind === "meal"
              ? { kind: "meal", mealId: item.mealId, kgPer100kg: item.kgPer100kg }
              : { kind: "ingredient", ingredient: item.ingredient, kgPer100kg: item.kgPer100kg }
          ),
        },
      });
      setReport(data);
      onSaved?.();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function addFood(e) {
    e.preventDefault();
    const amountValue = Number(kg);
    if (!choice) {
      setError(foodKind === "meal" ? "Choose a concentrated feed." : `Choose ${foodKind === "fodder" ? "a fodder" : "an ingredient"}.`);
      return;
    }
    if (!(amountValue > 0)) {
      setError("Enter kg per 100 kg above 0.");
      return;
    }

    const entry =
      foodKind === "meal"
        ? { kind: "meal", mealId: choice, kgPer100kg: amountValue }
        : { kind: "ingredient", ingredient: choice, kgPer100kg: amountValue };
    // Adding a food that is already in the ration replaces its amount.
    const same = (item) =>
      item.kind === entry.kind && (entry.kind === "meal" ? item.mealId === choice : item.ingredient === choice);
    const current = report.ration.items;
    const next = current.some(same) ? current.map((item) => (same(item) ? entry : item)) : [...current, entry];

    if (await saveItems(next)) {
      setChoice(null);
      setKg("");
    }
  }

  const removeItem = (index) => saveItems(report.ration.items.filter((_, i) => i !== index));

  const foodOptions =
    foodKind === "meal"
      ? meals.map((m) => ({ value: m._id, label: `${m.name} · ${m.costPerKg}/kg` }))
      : ingredients
          .filter((i) => (foodKind === "fodder" ? i.category === "fodder" : i.category !== "fodder"))
          .map((i) => ({ value: i.name, label: `${i.name} · ${i.pricePerKg}/kg` }));

  const summary = report?.summary;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogTitle className="text-xl text-brand">Manage ration for {animal.tag}</DialogTitle>
        <DialogDescription>
          {label}
          {animal.breed ? ` · ${animal.breed}` : ""}. Amounts are kg per 100 kg of body weight per day.
        </DialogDescription>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading || !report ? (
          !error && <p className="text-sm text-muted-foreground">Loading...</p>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted p-4 text-sm sm:grid-cols-4">
              <StatTile label="Current weight" value={`${amount(report.weight)} kg`} />
              <StatTile label="Farming for" value={`${summary.daysOnFeed} ${summary.daysOnFeed === 1 ? "day" : "days"}`} />
              <StatTile label="Fodder per day" value={tk(summary.fodderPerDay)} />
              <StatTile label="Food per day" value={tk(summary.foodPerDay)} />
              <StatTile label="Extra per day" value={tk(summary.extraPerDay)} />
              <StatTile label="Daily cost" value={tk(summary.dailyCost)} />
              <StatTile label="Food cost so far" value={tk(summary.foodCost)} />
              <StatTile label="Total cost" value={tk(summary.totalCost)} strong />
            </div>

            {report.missingPrices.length > 0 && (
              <Alert>
                <AlertDescription>
                  No price found for: {report.missingPrices.join(", ")}. Those foods count as Tk 0 until they are priced.
                </AlertDescription>
              </Alert>
            )}

            <form
              onSubmit={addFood}
              className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[150px_1fr_130px_auto] sm:items-end"
            >
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Food type</p>
                <Select
                  value={foodKind}
                  onValueChange={(value) => {
                    setFoodKind(value);
                    setChoice(null);
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FOOD_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Food</p>
                <Select value={choice} onValueChange={setChoice}>
                  <SelectTrigger className="w-full" aria-label="Food">
                    <SelectValue
                      placeholder={
                        foodKind === "meal"
                          ? "Choose concentrated feed"
                          : foodKind === "fodder"
                            ? "Choose fodder"
                            : "Choose ingredient"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {foodOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Kg per 100 kg</p>
                <Input
                  type="number"
                  min="0"
                  step="0.1"
                  placeholder="kg"
                  aria-label="Kg per 100 kg body weight"
                  value={kg}
                  onChange={(e) => setKg(e.target.value)}
                />
              </div>

              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Add food"}
              </Button>
            </form>
            {foodKind === "meal" && meals.length === 0 && (
              <p className="-mt-3 text-xs text-muted-foreground">
                No concentrated feeds saved for {label}s yet. Make one in "Make concentrated meal".
              </p>
            )}
            {foodKind === "fodder" && foodOptions.length === 0 && (
              <p className="-mt-3 text-xs text-muted-foreground">
                No fodder saved yet. Add one with the type Fodder in "Update food ingredient price".
              </p>
            )}

            {report.ration.items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No food added yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="py-2 pr-3 font-semibold">Food</th>
                      <th className="py-2 pr-3 font-semibold">Kg per 100 kg</th>
                      <th className="py-2 pr-3 font-semibold">Kg per day now</th>
                      <th className="py-2 pr-3 font-semibold">Price per kg</th>
                      <th className="py-2 pr-3 font-semibold">Cost per day</th>
                      <th className="py-2 font-semibold" />
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {report.ration.items.map((item, index) => (
                      <tr key={`${item.kind}-${item.mealId ?? item.ingredient}-${index}`}>
                        <td className="py-2 pr-3">
                          <span className="font-medium">{item.name}</span>{" "}
                          <Badge variant="outline">{GROUP_LABEL[item.group]}</Badge>
                        </td>
                        <td className="py-2 pr-3">{item.kgPer100kg}</td>
                        <td className="py-2 pr-3">{amount(item.kgPerDay)}</td>
                        <td className="py-2 pr-3">
                          {item.pricePerKg === null ? (
                            <span className="text-destructive">no price</span>
                          ) : (
                            tk(item.pricePerKg)
                          )}
                        </td>
                        <td className="py-2 pr-3">{tk(item.costPerDay)}</td>
                        <td className="py-2 text-right">
                          <Button size="sm" variant="outline" disabled={saving} onClick={() => removeItem(index)}>
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <p className="text-xs text-muted-foreground">
              Each change is saved right away and applies from today. Food per day = kg per 100 kg × weight ÷ 100 × the
              price that day. Total cost = food so far + fodder so far + {tk(summary.extraPerDay)} a day for every day on
              feed. The buying price is not included.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
