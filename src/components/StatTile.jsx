// A label and a value, used in summary grids.
export default function StatTile({ label, value, strong = false }) {
  return (
    <div>
      <p className="text-xs uppercase text-muted-foreground">{label}</p>
      <p className={strong ? "text-base font-bold text-brand" : "font-semibold"}>{value}</p>
    </div>
  );
}
