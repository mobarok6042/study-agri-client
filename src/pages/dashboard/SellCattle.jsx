import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api.js";

export default function SellCattle() {
  const { type } = useOutletContext();
  const label = type === "cow" ? "cow" : "goat";
  const [animals, setAnimals] = useState([]);
  const [prices, setPrices] = useState({});
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    const data = await api(`/animals?type=${type}`);
    setAnimals(data.animals);
  }, [type]);

  useEffect(() => {
    setError("");
    load().catch((err) => setError(err.message));
  }, [load]);

  const active = animals.filter((a) => a.status === "active");
  const sold = animals.filter((a) => a.status === "sold");

  async function sell(animal) {
    setError("");
    setBusyId(animal._id);
    try {
      await api(`/animals/${animal._id}/sell`, {
        method: "POST",
        body: { price: prices[animal._id] },
      });
      setPrices((p) => ({ ...p, [animal._id]: "" }));
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-brand">Sell {label}s</CardTitle>
          <CardDescription>Enter a price and sell an active {label}.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {active.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active {label}s to sell.</p>
          ) : (
            <ul className="divide-y">
              {active.map((a) => (
                <li key={a._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{a.tag}</p>
                    <p className="text-xs text-muted-foreground">{a.weight !== null ? `${a.weight} kg` : "weight n/a"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="1"
                      placeholder="Price"
                      className="w-32"
                      aria-label={`Selling price for ${a.tag}`}
                      value={prices[a._id] ?? ""}
                      onChange={(e) => setPrices((p) => ({ ...p, [a._id]: e.target.value }))}
                    />
                    <Button size="sm" disabled={busyId === a._id} onClick={() => sell(a)}>
                      Sell
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-brand">Sold {label}s</CardTitle>
          <CardDescription>{sold.length} sold</CardDescription>
        </CardHeader>
        <CardContent>
          {sold.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing sold yet.</p>
          ) : (
            <ul className="divide-y">
              {sold.map((a) => (
                <li key={a._id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{a.tag}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.soldAt ? new Date(a.soldAt).toLocaleDateString() : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{a.price}</span>
                    <Badge variant="outline">Sold</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
