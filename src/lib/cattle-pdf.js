import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const round2 = (n) => Math.round(n * 100) / 100;

// Two decimals with thousands separators, e.g. "10,612.72". Plain ASCII so the PDF font renders it.
const money = (n) => Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dateOf = (value) => (value ? new Date(value).toLocaleDateString() : "—");

// Downloads a PDF of every cattle of one type bought in one year: cost, sale and profit or loss per animal,
// with totals. Profit or loss is counted for sold cattle only.
export function downloadCattleYearPdf({ farmName, type, year, animals }) {
  const label = type === "cow" ? "Cow" : "Goat";
  const doc = new jsPDF({ orientation: "landscape" });

  doc.setFontSize(16);
  doc.text(`${farmName || "Farm"} - ${label} list ${year}`, 14, 16);
  doc.setFontSize(9);
  doc.setTextColor(90);
  doc.text(
    `${animals.length} ${label.toLowerCase()}${animals.length === 1 ? "" : "s"} bought in ${year}. Profit or loss is for sold cattle only. Created ${new Date().toLocaleDateString()}.`,
    14,
    23
  );
  doc.setTextColor(0);

  let sumBuying = 0;
  let sumCost = 0;
  let sumSelling = 0;
  let sumProfit = 0;
  let soldCount = 0;

  const body = animals.map((a) => {
    const sold = a.status === "sold";
    const buying = Number(a.buyingPrice) || 0;
    const cost = Number(a.cost?.totalCost) || 0;
    const selling = sold ? Number(a.price) || 0 : 0;
    const profit = sold ? round2(selling - cost) : 0;

    sumBuying += buying;
    sumCost += cost;
    if (sold) {
      soldCount += 1;
      sumSelling += selling;
      sumProfit += profit;
    }

    return [
      a.tag,
      a.breed || "—",
      dateOf(a.buyingDate),
      money(buying),
      sold ? "Sold" : "Active",
      sold ? dateOf(a.soldAt) : "—",
      sold ? money(selling) : "—",
      String(a.cost?.daysOnFeed ?? 0),
      money(cost),
      sold ? `${profit >= 0 ? "Profit " : "Loss "}${money(Math.abs(profit))}` : "—",
    ];
  });

  autoTable(doc, {
    startY: 28,
    head: [
      [
        "Tag",
        "Breed",
        "Bought on",
        "Buying price",
        "Status",
        "Sold on",
        "Selling price",
        "Days farming",
        "Total cost",
        "Profit / loss",
      ],
    ],
    body,
    foot: [
      [
        `${animals.length} total`,
        "",
        "",
        money(sumBuying),
        `${soldCount} sold`,
        "",
        money(sumSelling),
        "",
        money(sumCost),
        `${sumProfit >= 0 ? "Profit " : "Loss "}${money(Math.abs(sumProfit))}`,
      ],
    ],
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [15, 61, 46], textColor: 255 },
    footStyles: { fillColor: [226, 239, 232], textColor: 20, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [247, 250, 248] },
  });

  doc.save(`${label.toLowerCase()}-list-${year}.pdf`);
}
