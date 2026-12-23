import { useCallback, useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { Camera } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import CattlePhoto from "@/components/CattlePhoto.jsx";
import ManageRationDialog from "@/components/ManageRationDialog.jsx";
import { api } from "@/lib/api.js";

// The first few words of a description, for the phone list. Adds "…" when there is more.
const firstWords = (text, count = 4) => {
  const words = (text || "").trim().split(/\s+/).filter(Boolean);
  return words.slice(0, count).join(" ") + (words.length > count ? "…" : "");
};

export default function CattleList() {
  const { type } = useOutletContext();
  const navigate = useNavigate();
  const label = type === "cow" ? "cow" : "goat";
  const [animals, setAnimals] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [rationFor, setRationFor] = useState(null); // animal whose ration dialog is open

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

        {loading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : animals.length === 0 ? (
          <p className="text-sm text-muted-foreground">No {label}s added yet. Use "Add {label}" in the menu.</p>
        ) : active.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active {label}s. Sold {label}s are listed on the Sold cattle page.
          </p>
        ) : (
          <>
            {/* Phones: one card per cattle, so nothing runs past the screen width. */}
            <ul className="space-y-3 md:hidden">
              {active.map((a) => (
                <li
                  key={a._id}
                  onClick={() => navigate(`/dashboard/cattle/${a._id}?type=${type}`)}
                  className="glass flex cursor-pointer items-center gap-3 rounded-xl border p-3"
                >
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-accent">
                    {a.photo ? (
                      <img src={a.photo} alt={`Cattle ${a.tag}`} className="size-full object-cover" loading="lazy" />
                    ) : (
                      <Camera className="size-5 text-muted-foreground" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-brand">{a.tag}</p>
                    <p className="truncate text-sm text-muted-foreground">{firstWords(a.notes) || "No description"}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0"
                    onClick={(e) => {
                      e.stopPropagation(); // the card click (opening the cattle page) must not fire
                      setRationFor(a);
                    }}
                  >
                    Ration
                  </Button>
                </li>
              ))}
            </ul>

            {/* Larger screens: the full table. */}
            <div className="hidden overflow-x-auto md:block">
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
          </>
        )}

        {rationFor && <ManageRationDialog animal={rationFor} onClose={() => setRationFor(null)} />}
      </CardContent>
    </Card>
  );
}
