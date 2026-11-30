import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import QuickQuotation from "@/models/QuickQuotation";
import Hotel from "@/models/Hotel";

// ── GET /api/quick-quotations/code/[code] — Fetch public quick quote by code ───
export async function GET(req, { params }) {
  try {
    const { code } = await params;
    if (!code) {
      return NextResponse.json({ error: "Quick quotation code is required" }, { status: 400 });
    }

    await connectDB();

    const quickQuotation = await QuickQuotation.findOne({
      quickQuoteCode: code.toUpperCase().trim(),
    })
      .populate("createdBy", "name email phone role image")
      .lean();

    if (!quickQuotation) {
      return NextResponse.json({ error: "Proposal not found or has been removed" }, { status: 404 });
    }

    // ── Fetch real hotel photos from Hotel collection for stays lacking images ──
    try {
      const hotelIdSet = new Set();
      const collectHotelIds = (staysList) => {
        if (!Array.isArray(staysList)) return;
        staysList.forEach((s) => {
          if (s?.hotelId && mongoose.Types.ObjectId.isValid(s.hotelId)) {
            hotelIdSet.add(s.hotelId.toString());
          }
        });
      };

      collectHotelIds(quickQuotation.hotelStays);
      if (Array.isArray(quickQuotation.accommodationOptions)) {
        quickQuotation.accommodationOptions.forEach((opt) => collectHotelIds(opt?.hotelStays));
      }

      if (hotelIdSet.size > 0) {
        const hotels = await Hotel.find({ _id: { $in: Array.from(hotelIdSet) } })
          .select("_id name images")
          .lean();
        const hotelMap = {};
        hotels.forEach((h) => {
          const hImages = (h.images || []).map((img) => (typeof img === "string" ? img : img?.url)).filter(Boolean);
          hotelMap[h._id.toString()] = hImages;
        });

        const injectHotelImages = (staysList) => {
          if (!Array.isArray(staysList)) return;
          staysList.forEach((s) => {
            if ((!s.images || s.images.length === 0) && s.hotelId) {
              const hImages = hotelMap[s.hotelId.toString()];
              if (hImages && hImages.length > 0) {
                s.images = hImages;
                s.hotelImages = hImages;
              }
            }
          });
        };

        injectHotelImages(quickQuotation.hotelStays);
        if (Array.isArray(quickQuotation.accommodationOptions)) {
          quickQuotation.accommodationOptions.forEach((opt) => injectHotelImages(opt?.hotelStays));
        }
      }
    } catch (popErr) {
      console.error("[QuickQuote Hotel Image Population Error]", popErr);
    }

    // Asynchronous non-blocking view tracking (faster response without DB write delay)
    QuickQuotation.updateOne(
      { _id: quickQuotation._id },
      {
        $inc: { viewsCount: 1 },
        $set: {
          lastViewedAt: new Date(),
          ...(quickQuotation.status === "sent" ? { status: "viewed" } : {}),
        },
      }
    ).catch((e) => console.error("[QuickQuote GET ViewTracking Error]", e));

    return NextResponse.json({ quickQuotation });
  } catch (err) {
    console.error("[GET /api/quick-quotations/code/:code]", err);
    return NextResponse.json({ error: err.message || "Failed to load proposal" }, { status: 500 });
  }
}

// ── POST /api/quick-quotations/code/[code] — Client Action (Accept / Request Booking) ─
export async function POST(req, { params }) {
  try {
    const { code } = await params;
    const body = await req.json();
    const { action, notes } = body;

    await connectDB();

    const quickQuotation = await QuickQuotation.findOne({
      quickQuoteCode: code.toUpperCase().trim(),
    });

    if (!quickQuotation) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
    }

    if (action === "accept") {
      quickQuotation.status = "accepted";
      const optNote = body.selectedOptionLabel ? `[Accepted Tier: ${body.selectedOptionLabel}]` : "";
      if (notes || optNote) {
        quickQuotation.client.notes = [quickQuotation.client?.notes, optNote, notes].filter(Boolean).join(" | ");
      }
      if (body.acceptedPrice && Number(body.acceptedPrice) > 0) {
        quickQuotation.pricing.finalPrice = Number(body.acceptedPrice);
      }
      await quickQuotation.save();

      return NextResponse.json({
        message: "Thank you! Your proposal has been accepted. Our operations team will contact you shortly.",
        quickQuotation,
      });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (err) {
    console.error("[POST /api/quick-quotations/code/:code]", err);
    return NextResponse.json({ error: err.message || "Failed to process request" }, { status: 500 });
  }
}
