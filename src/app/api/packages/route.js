import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Package from "@/models/Package";
import { sanitizePackagePayload } from "@/lib/sanitizePackage";

// ── GET /api/packages — List all packages ─────────────────────────────────────
export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status"); // "draft" | "published" | null (all)
    const destination = searchParams.get("destination");
    const limitParam = searchParams.get("limit");
    const fetchAll = limitParam === "all";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const limit = fetchAll ? 0 : Math.max(1, parseInt(limitParam || "20", 10) || 20);
    const skip = fetchAll ? 0 : (page - 1) * limit;

    const filter = {};
    if (status) filter.status = status;
    if (destination) {
      filter.$or = [
        { title: { $regex: destination, $options: "i" } },
        { destination: { $regex: destination, $options: "i" } },
      ];
    }

    let query = Package.find(filter)
      .select("-itinerary -instructions") // keep list lean
      .sort({ createdAt: -1 });

    if (!fetchAll) {
      query = query.skip(skip).limit(limit);
    }

    const [packages, total] = await Promise.all([
      query.lean(),
      Package.countDocuments(filter),
    ]);

    return NextResponse.json({
      packages,
      pagination: {
        total,
        page: fetchAll ? 1 : page,
        limit: fetchAll ? total : limit,
        pages: fetchAll ? (total > 0 ? 1 : 0) : Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error("[GET /api/packages]", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// ── POST /api/packages — Create a new package ─────────────────────────────────
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!["superuser", "admin"].includes(session.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();

    const body = await request.json();
    const sanitizedBody = sanitizePackagePayload(body);

    const pkg = await Package.create({
      ...sanitizedBody,
      createdBy: session.user.id,
    });

    return NextResponse.json({ package: pkg }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/packages]", err);
    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map((e) => e.message);
      return NextResponse.json({ error: messages.join(", ") }, { status: 422 });
    }
    return NextResponse.json({ error: err.message || "Server error" }, { status: 500 });
  }
}
