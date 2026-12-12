import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import StatTile from "@/components/StatTile.jsx";
import { api } from "@/lib/api.js";
import { tk } from "@/lib/format.js";

// Compact farm details: one card with who runs the farm, when it was registered, and the herd totals.
export default function FarmDetails() {
  const { farm } = useOutletContext();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/farm/summary")
      .then(setSummary)
      .catch((err) => setError(err.message));
  }, []);

  const profitLabel = summary && summary.totalProfit < 0 ? "Total loss" : "Total profit";

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-lg font-bold text-brand">{farm.farmName}</h2>
          <p className="text-xs text-muted-foreground">
            {farm.ownerName} · {farm.location} · since {new Date(farm.createdAt).toLocaleDateString()}
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {summary ? (
          <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted p-3 text-sm sm:grid-cols-4">
            <StatTile label="Active cattle" value={`${summary.counts.active}`} />
            <StatTile label="Sold cattle" value={`${summary.counts.sold}`} />
            <StatTile label="Selling cash" value={tk(summary.totalSellingPrice)} />
            <StatTile label={profitLabel} value={tk(Math.abs(summary.totalProfit))} strong />
          </div>
        ) : (
          !error && <p className="text-sm text-muted-foreground">Loading...</p>
        )}

        <p className="line-clamp-2 text-sm text-muted-foreground">{farm.description}</p>
      </CardContent>
    </Card>
  );
}
