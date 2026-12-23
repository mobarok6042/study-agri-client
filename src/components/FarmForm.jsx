import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import PhotoSourceButtons from "@/components/PhotoSourceButtons.jsx";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, readImage } from "@/lib/api.js";

const emptyForm = { farmName: "", ownerName: "", location: "", description: "" };

function ImagePicker({ id, label, hint, preview, onChange, rounded = false }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div
        className={
          rounded
            ? "flex size-28 items-center justify-center overflow-hidden rounded-full border-2 border-dashed bg-accent"
            : "flex h-36 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed bg-accent"
        }
      >
        {preview ? (
          <img src={preview} alt="" className="size-full object-cover" />
        ) : (
          <span className="px-2 text-center text-xs text-muted-foreground">No photo</span>
        )}
      </div>
      <PhotoSourceButtons onChange={onChange} />
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export default function FarmForm({ onCreated }) {
  const [values, setValues] = useState(emptyForm);
  const [dpImage, setDpImage] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }));

  async function handleFile(e, setImage) {
    setError("");
    try {
      setImage(await readImage(e.target.files?.[0]));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api("/farm", {
        method: "POST",
        body: { ...values, dpImage, coverImage },
      });
      await onCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl text-brand">Register your farm</CardTitle>
        <CardDescription>Tell us about your farm. You can use the dashboard after you save.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="farmName">Farm name</Label>
              <Input id="farmName" name="farmName" value={values.farmName} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ownerName">Farm owner's name</Label>
              <Input id="ownerName" name="ownerName" value={values.ownerName} onChange={handleChange} required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" placeholder="Village, district, country" value={values.location} onChange={handleChange} required />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
            <ImagePicker
              id="dpImage"
              label="Farm DP (profile photo)"
              hint="Square photo. Large photos are optimized automatically."
              preview={dpImage}
              rounded
              onChange={(e) => handleFile(e, setDpImage)}
            />
            <ImagePicker
              id="coverImage"
              label="Cover photo"
              hint="Wide photo. Large photos are optimized automatically."
              preview={coverImage}
              onChange={(e) => handleFile(e, setCoverImage)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">About the farm</Label>
            <Textarea id="description" name="description" rows={4} value={values.description} onChange={handleChange} required />
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {saving ? "Saving farm..." : "Save farm"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
