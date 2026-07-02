"use client";

import { useState } from "react";
import { Download, Navigation, Loader2 } from "lucide-react";
import Link from "next/link";
import jsPDF from "jspdf";

interface Props {
  booking: any;
  isLive: boolean;
  tripId?: string;
}

export default function PassengerTicketActions({ booking, isLive, tripId }: Props) {
  const [downloading, setDownloading] = useState(false);

  const downloadPDF = async () => {
    setDownloading(true);
    try {
      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: [148, 100] });

      const trip = booking.tripId;
      const from = trip?.routeId?.from || "—";
      const to   = trip?.routeId?.to   || "—";
      const date = trip?.date           || "—";
      const time = trip?.departureTime  || "—";
      const seats = booking.seats?.join(", ") || "—";
      const ref   = booking.bookingRef  || "—";
      const amount = `Rs. ${(booking.totalAmount || 0).toLocaleString()}`;
      const vehicle = trip?.vehicleId?.plateNo || "—";
      const operator = trip?.vehicleId?.operatorId?.name || "SabariNepal";
      const passengers = booking.passengers?.map((p: any) => p.name).join(", ") || "—";
      const payStatus = (booking.paymentStatus || "pending").toUpperCase();

      // ─── Background ────────────────────────────────────────────────────────
      // Deep brand gradient (left panel)
      doc.setFillColor(26, 32, 74);      // dark navy
      doc.rect(0, 0, 100, 100, "F");

      // Light section (right stub)
      doc.setFillColor(248, 249, 252);
      doc.rect(100, 0, 48, 100, "F");

      // Accent strip at top
      doc.setFillColor(232, 64, 12);     // brand orange
      doc.rect(0, 0, 148, 3, "F");

      // Decorative circles on left
      doc.setFillColor(255, 255, 255, 0.04);
      doc.circle(8, 8, 28, "F");
      doc.circle(95, 92, 35, "F");

      // ─── Brand Name ─────────────────────────────────────────────────────────
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(255, 255, 255);
      doc.text("SabariNepal", 10, 16);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(180, 190, 210);
      doc.text("OFFICIAL E-TICKET", 10, 21);

      // ─── Route ──────────────────────────────────────────────────────────────
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text(from, 10, 40);

      doc.setFontSize(11);
      doc.setTextColor(232, 64, 12);
      doc.text("→", 10 + doc.getTextWidth(from) + 3, 40);

      doc.setFontSize(22);
      doc.setTextColor(255, 255, 255);
      doc.text(to, 10 + doc.getTextWidth(from) + 10, 40);

      // Route line
      doc.setDrawColor(232, 64, 12);
      doc.setLineWidth(0.5);
      doc.line(10, 43, 90, 43);

      // ─── Details grid ───────────────────────────────────────────────────────
      const labelColor: [number, number, number] = [130, 145, 170];
      const valueColor: [number, number, number] = [255, 255, 255];

      const col1 = 10, col2 = 38, col3 = 65;
      const row1 = 54, row2 = 68, row3 = 82;

      const field = (label: string, value: string, x: number, y: number) => {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(6);
        doc.setTextColor(...labelColor);
        doc.text(label.toUpperCase(), x, y - 4);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(...valueColor);
        doc.text(value, x, y);
      };

      field("Date",       date,    col1, row1);
      field("Time",       time,    col2, row1);
      field("Seat(s)",    seats,   col3, row1);
      field("Passengers", passengers.length > 20 ? passengers.slice(0,18)+"…" : passengers, col1, row2);
      field("Vehicle",    vehicle, col2, row2);
      field("Amount",     amount,  col3, row2);

      // Paid badge
      doc.setFillColor(payStatus === "PAID" ? 16 : 180, payStatus === "PAID" ? 185 : 60, payStatus === "PAID" ? 129 : 12);
      doc.roundedRect(col1, row3 - 6, 28, 8, 2, 2, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7);
      doc.setTextColor(255, 255, 255);
      doc.text(payStatus, col1 + 14, row3 - 0.5, { align: "center" });

      // ─── Dashed separator ───────────────────────────────────────────────────
      doc.setDrawColor(80, 90, 120);
      doc.setLineDash([2, 2]);
      doc.line(100, 5, 100, 95);
      doc.setLineDash([]);

      // Perforation circles
      doc.setFillColor(26, 32, 74);
      doc.circle(100, 0, 4, "F");
      doc.circle(100, 100, 4, "F");

      // ─── Stub (right side) ──────────────────────────────────────────────────
      const sx = 104;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(26, 32, 74);
      doc.text("BOOKING REF", sx, 14);

      doc.setFontSize(14);
      doc.setTextColor(232, 64, 12);
      doc.text(ref, sx, 23);

      doc.setDrawColor(220, 225, 235);
      doc.setLineWidth(0.3);
      doc.line(sx, 27, 144, 27);

      const stubField = (label: string, value: string, y: number) => {
        doc.setFont("helvetica", "normal");
        doc.setFontSize(5.5);
        doc.setTextColor(140, 150, 170);
        doc.text(label.toUpperCase(), sx, y - 4);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(26, 32, 74);
        doc.text(value, sx, y);
      };

      stubField("From",     from,     38);
      stubField("To",       to,       50);
      stubField("Seat(s)",  seats,    62);
      stubField("Operator", operator, 74);

      // Barcode-style decorative element
      doc.setFillColor(26, 32, 74);
      const bx = sx, by = 82, bw = 40, bh = 10;
      const bars = [1,2,1,3,2,1,2,1,3,1,2,1,1,2,3,1,2,1];
      let bxPos = bx;
      bars.forEach((w, i) => {
        if (i % 2 === 0) {
          doc.setFillColor(26, 32, 74);
          doc.rect(bxPos, by, w * 1.2, bh, "F");
        }
        bxPos += w * 1.2 + 0.8;
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(5);
      doc.setTextColor(140, 150, 170);
      doc.text(ref + " • " + seats, sx + 20, by + bh + 4, { align: "center" });

      // Embed QR code from booking data if available
      if (booking.qrCode) {
        try {
          // Convert data URL to image
          const qrImg = booking.qrCode;
          doc.addImage(qrImg, "PNG", sx + 4, 88, 16, 16);
        } catch {
          // QR image failed to embed, skip silently
        }
      }

      doc.save(`SabariNepal_${ref}.pdf`);
    } catch (err) {
      console.error("PDF error:", err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-2">
      {isLive && tripId && (
        <Link
          href={`/track/${tripId}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg transition-colors text-xs shadow-sm"
        >
          <Navigation size={12} /> Track
        </Link>
      )}
      <button
        onClick={downloadPDF}
        disabled={downloading}
        title="Download PDF Ticket"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-brand/5 text-gray-600 hover:text-brand font-bold rounded-lg transition-colors text-xs border border-gray-200 hover:border-brand/30"
      >
        {downloading ? (
          <Loader2 size={12} className="animate-spin" />
        ) : (
          <Download size={12} />
        )}
        {downloading ? "Generating..." : "PDF"}
      </button>
    </div>
  );
}
