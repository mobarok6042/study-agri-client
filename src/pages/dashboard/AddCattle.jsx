import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Alert, AlertDescription } from "@/components/ui/alert";
import PhotoSourceButtons from "@/components/PhotoSourceButtons.jsx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BREEDS } from "@/data.js";
import { api, readImage } from "@/lib/api.js";

const pad = (n) => String(n).padStart(2, "0");

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const emptyForm = { buyingDate: todayIso(), buyingPrice: "", weight: "", extraPerDay: "50", breed: "", age: "", notes: "" };

// Shows the ID the server will give, so the user can see it before saving.
function previewId(type, buyingDate, animals) {
  if (!buyingDate) return "";
  const [year, month] = buyingDate.split("-").map(Number);
  const boughtThatMonth = animals.filter((a) => {
    if (a.type !== type || !a.buyingDate) return false;
    const d = new Date(a.buyingDate);
    return d.getFullYear() === year && d.getMonth() + 1 === month;
  }).length;
  const prefix = type === "cow" ? "C" : "G";
  return `${prefix}${pad(month)}${String(year).slice(-2)}${pad(boughtThatMonth + 1)}00`;
}

export default function AddCattle() {
  const { type } = useOutletContext();
  const label = type === "cow" ? "cow" : "goat";
  const breeds = BREEDS[type];

  const [form, setForm] = useState(emptyForm);
  const [photo, setPhoto] = useState(null); // data URL of the chosen photo
  const [animals, setAnimals] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const data = await api(`/animals?type=${type}`);
    setAnimals(data.animals);
  }, [type]);

  // Switching cow / goat changes the breed list, so clear the breed choice.
  useEffect(() => {
    setError("");
    setMessage("");
    setForm((f) => ({ ...f, breed: "" }));
    load().catch((err) => setError(err.message));
  }, [load]);

  const active = animals.filter((a) => a.status === "active");
  const nextId = previewId(type, form.buyingDate, animals);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handlePhoto(e) {
    setError("");
    try {
      setPhoto(await readImage(e.target.files?.[0]));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const data = await api("/animals", {
        method: "POST",
        body: { type, ...form, photo },
      });
      setMessage(`Added ${label} ${data.animal.idNumber}.`);
      setForm({ ...emptyForm, buyingDate: form.buyingDate });
      setPhoto(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-brand">Add {label}</CardTitle>
          <CardDescription>
            Record a newly bought {label}. The ID is created automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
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

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="buyingDate">Buying date</Label>
                <Input id="buyingDate" name="buyingDate" type="date" value={form.buyingDate} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="buyingPrice">Cattle buying price</Label>
                <Input id="buyingPrice" name="buyingPrice" type="number" min="0" step="0.01" value={form.buyingPrice} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Live weight (kg)</Label>
                <Input id="weight" name="weight" type="number" min="0" step="0.1" value={form.weight} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="extraPerDay">Extra cost per day (Tk)</Label>
                <Input id="extraPerDay" name="extraPerDay" type="number" min="0" step="0.01" value={form.extraPerDay} onChange={handleChange} required />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label>Breed</Label>
                <Select value={form.breed} onValueChange={(breed) => setForm((f) => ({ ...f, breed }))}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose a breed" />
                  </SelectTrigger>
                  <SelectContent>
                    {breeds.map((b) => (
                      <SelectItem key={b} value={b}>
                        {b}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age in months (optional)</Label>
                <Input id="age" name="age" type="number" min="0" value={form.age} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label>Generated ID</Label>
                <div className="flex h-9 items-center rounded-md border bg-muted px-3 font-mono text-sm">
                  {nextId || "—"}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="cattlePhoto">Photo of {label} (optional)</Label>
              <div className="flex items-center gap-4">
                <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed bg-accent">
                  {photo ? (
                    <img src={photo} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="px-2 text-center text-xs text-muted-foreground">No photo</span>
                  )}
                </div>
                <PhotoSourceButtons onChange={handlePhoto} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={3} value={form.notes} onChange={handleChange} />
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={saving || !form.breed}>
              {saving ? "Adding..." : `Add ${label}`}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-brand">Current {label}s</CardTitle>
          <CardDescription>{active.length} active</CardDescription>
        </CardHeader>
        <CardContent>
          {active.length === 0 ? (
            <p className="text-sm text-muted-foreground">No {label}s added yet.</p>
          ) : (
            <ul className="divide-y">
              {active.map((a) => (
                <li key={a._id} className="flex items-center gap-3 py-3">
                  {a.photo ? (
                    <img src={a.photo} alt="" className="size-12 shrink-0 rounded-md object-cover" />
                  ) : (
                    <div className="size-12 shrink-0 rounded-md bg-accent" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-mono font-semibold">{a.idNumber ?? a.tag}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {a.breed ?? "Breed n/a"} · {a.weight !== null ? `${a.weight} kg` : "weight n/a"}
                      {a.buyingPrice !== undefined && ` · bought ${a.buyingPrice}`}
                    </p>
                  </div>
                  <Badge variant="secondary">Active</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
