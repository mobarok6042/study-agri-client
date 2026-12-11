import { useCallback, useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import CattlePhoto from "@/components/CattlePhoto.jsx";
import ManageRationDialog from "@/components/ManageRationDialog.jsx";
import { api } from "@/lib/api.js";
import { downloadCattleYearPdf } from "@/lib/cattle-pdf.js";

export default function CattleList() {
  const { type, farm } = useOutletContext();
  const navigate = useNavigate();
  const label = type === "cow" ? "cow" : "goat";
  const [animals, setAnimals] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [rationFor, setRationFor] = useState(null); // animal whose ration dialog is open
  const [year, setYear] = useState(null); // year bought, chosen for the PDF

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

  // This list shows only active cattle. Sold cattle are on the Sold cattle page.
  const active = animals.filter((a) => a.status === "active");

  // Years that cattle were bought in, newest first. The PDF covers one of them.
  const years = [...new Set(animals.map((a) => new Date(a.buyingDate).getFullYear()))].sort((x, y) => y - x);
  const selectedYear = year ?? years[0] ?? new Date().getFullYear();
  const yearAnimals = animals.filter((a) => new Date(a.buyingDate).getFullYear() === selectedYear);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl text-brand">{label[0].toUpperCase() + label.slice(1)} list</CardTitle>
        <CardDescription>
          {active.length} active {label}{active.length === 1 ? "" : "s"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {animals.length > 0 && (
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <label htmlFor="cattle-year" className="text-sm font-medium">
                Year bought
              </label>
              <select
                id="cattle-year"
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
        ) : animals.length === 0 ? (
          <p className="text-sm text-muted-foreground">No {label}s added yet. Use "Add {label}" in the menu.</p>
        ) : active.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active {label}s. Sold {label}s are listed on the Sold cattle page.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="py-2 pr-4 font-semibold">Photo</th>
                  <th className="py-2 pr-4 font-semibold">Tag</th>
                  <th className="py-2 pr-4 font-semibold">Age</th>
                  <th className="py-2 pr-4 font-semibold">Weight</th>
                  <th className="py-2 pr-4 font-semibold">Added</th>
                  <th className="py-2 pr-4 font-semibold">Farming for</th>
                  <th className="py-2 pr-4 font-semibold">Total cost</th>
                  <th className="py-2 font-semibold">Ration</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {active.map((a) => (
                  <tr
                    key={a._id}
                    className="cursor-pointer hover:bg-accent/60"
                    onClick={() => navigate(`/dashboard/cattle/${a._id}?type=${type}`)}
                  >
                    <td className="py-3 pr-4">
                      <CattlePhoto animal={a} onChanged={load} />
                    </td>
                    <td className="py-3 pr-4 font-semibold">{a.tag}</td>
                    <td className="py-3 pr-4">{a.age !== null ? `${a.age} months` : "—"}</td>
                    <td className="py-3 pr-4">{`${a.cost?.currentWeight ?? a.weight} kg`}</td>
                    <td className="py-3 pr-4">{new Date(a.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 pr-4">
                      {a.cost ? `${a.cost.daysOnFeed} ${a.cost.daysOnFeed === 1 ? "day" : "days"}` : "—"}
                    </td>
                    <td className="py-3 pr-4">
                      {a.cost ? a.cost.totalCost.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}
                    </td>
                    <td className="py-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation(); // keep the row click (opening the cattle page) from firing
                          setRationFor(a);
                        }}
                      >
                        Manage ration
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {rationFor && <ManageRationDialog animal={rationFor} onClose={() => setRationFor(null)} />}
      </CardContent>
    </Card>
  );
}
