"use client";

import { useState, useEffect, use, useMemo } from "react";
import Image from "next/image";
import {
  Zap, Calendar, Users, MapPin, Hotel, Car, Check, AlertCircle,
  IndianRupee, MessageSquare, Mail, Printer, Sparkles, Heart,
  Mountain, Palmtree, Castle, Trees, Flame, Compass, ChevronRight,
  ShieldCheck, Clock, CheckCircle2, Phone, X, Award, ExternalLink,
  ChevronDown, ChevronUp, ChevronsUpDown, Star, Layers, Loader2, Share2, Copy, CheckCheck,
  UserCheck, Download, FileText, Utensils, Gift, BedDouble, Building2
} from "lucide-react";
import { getActivityIcon, getStayForDay, getMealsFromStay, MEAL_PLAN_DESCRIPTIONS, getMealPlanLabel } from "@/components/quick-quotations/QuickItinerarySection";
import { convertPackageInstructionsToSpecialInstructions } from "@/lib/formatPackageInstructions";
import { getCategoryBadgeClass } from "@/components/packages/AccommodationPanel";

const DEFAULT_ADVISORY_POLICIES = [
  "<p><strong>🏨 Hotel Check-in & Check-out:</strong> Standard hotel check-in time is typically 12:00 PM / 2:00 PM and check-out is 10:00 AM / 11:00 AM. Early check-in or late check-out is strictly subject to hotel availability and discretion.</p>",
  "<p><strong>🪪 Mandatory Photo Identification:</strong> Valid Government-issued Photo ID (Aadhaar Card / Passport / Voter ID / Driving License) is mandatory for every adult traveler upon check-in. PAN cards are not accepted as valid address proof.</p>",
  "<p><strong>🚗 Dedicated Chauffeur & Vehicle Guidelines:</strong> Chauffeur details and vehicle number will be dispatched via WhatsApp 24 hours prior to travel. AC will remain switched off during steep uphill ghat drives or stationary waiting.</p>",
  "<p><strong>💳 Booking Confirmation & Vouchers:</strong> Hotel confirmation vouchers will be issued post receipt of the agreed booking advance token. Balance amount is payable as per the mutually agreed payment schedule.</p>",
];

const THEMES = {
  honeymoon: {
    id: "honeymoon",
    label: "Honeymoon & Romance",
    emoji: "💕",
    icon: Heart,
    bgImage: "/themes/honeymoon.jpg",
    color: "from-rose-500 via-pink-600 to-purple-600",
    badge: "bg-rose-50 text-rose-700 border-rose-200",
    badgePrint: "bg-rose-500/30 text-rose-200 border-rose-400/50",
    badgeScreen: "bg-rose-500/20 text-rose-300 border-rose-400/30",
    tagline: "Romantic Escapes, Candlelight Dinners & Sunset Stays 💕",
  },
  mountain: {
    id: "mountain",
    label: "Mountain & Hills",
    emoji: "🏔️",
    icon: Mountain,
    bgImage: "/themes/mountain.jpg",
    color: "from-emerald-500 via-teal-600 to-cyan-700",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    badgePrint: "bg-emerald-500/30 text-emerald-200 border-emerald-400/50",
    badgeScreen: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30",
    tagline: "Misty Peaks, Pine Valleys & Fresh Alpine Escapes 🏔️",
  },
  beach: {
    id: "beach",
    label: "Beach & Coastal",
    emoji: "🏖️",
    icon: Palmtree,
    bgImage: "/themes/beach.jpg",
    color: "from-cyan-500 via-blue-600 to-indigo-600",
    badge: "bg-cyan-50 text-cyan-700 border-cyan-200",
    badgePrint: "bg-cyan-500/30 text-cyan-200 border-cyan-400/50",
    badgeScreen: "bg-cyan-500/20 text-cyan-300 border-cyan-400/30",
    tagline: "Golden Sands, Turquoise Waves & Houseboat Cruises 🏖️",
  },
  heritage: {
    id: "heritage",
    label: "Heritage & Forts",
    emoji: "🏰",
    icon: Castle,
    bgImage: "/themes/heritage.jpg",
    color: "from-purple-600 via-amber-600 to-orange-600",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    badgePrint: "bg-amber-500/30 text-amber-200 border-amber-400/50",
    badgeScreen: "bg-amber-500/20 text-amber-300 border-amber-400/30",
    tagline: "Historic Architecture, Palaces & Imperial Haveli Stays 🏰",
  },
  safari: {
    id: "safari",
    label: "Nature & Safari",
    emoji: "🌴",
    icon: Trees,
    bgImage: "/themes/safari.jpg",
    color: "from-amber-500 via-emerald-600 to-green-700",
    badge: "bg-amber-50 text-amber-800 border-amber-200",
    badgePrint: "bg-emerald-600/30 text-emerald-200 border-emerald-500/50",
    badgeScreen: "bg-emerald-500/20 text-emerald-300 border-emerald-400/30",
    tagline: "Wildlife Sanctuaries, Lush Tea Gardens & Jungle Resorts 🌴",
  },
  adventure: {
    id: "adventure",
    label: "Adventure & Thrill",
    emoji: "⚡",
    icon: Flame,
    bgImage: "/themes/adventure.jpg",
    color: "from-orange-500 via-rose-600 to-indigo-700",
    badge: "bg-orange-50 text-orange-700 border-orange-200",
    badgePrint: "bg-orange-500/30 text-orange-200 border-orange-400/50",
    badgeScreen: "bg-orange-500/20 text-orange-300 border-orange-400/30",
    tagline: "High-Altitude Passes, Rafting & Unforgettable Road Trips ⚡",
  },
  general: {
    id: "general",
    label: "Curated Holiday Experience",
    emoji: "✈️",
    icon: Compass,
    bgImage: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&q=80",
    color: "from-indigo-600 via-blue-600 to-cyan-600",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    badgePrint: "bg-indigo-500/30 text-indigo-200 border-indigo-400/50",
    badgeScreen: "bg-indigo-500/20 text-indigo-300 border-indigo-400/30",
    tagline: "Handcrafted Itineraries, Premium Stays & Seamless Logistics ✈️",
  },
};

const MEAL_PLANS = {
  EP: "Room Only (EP - No Meals Included)",
  CP: "Daily Breakfast Included (CP - Bed & Breakfast)",
  MAP: "Breakfast + Dinner Included (MAP - Half Board)",
  AP: "All Meals Included (AP - Breakfast, Lunch & Dinner)",
  "": "Standard Meal Plan",
};

export default function QuickQuotationPublicPage({ params }) {
  const resolvedParams = use(params);
  const code = resolvedParams.code;

  const [quickQuote, setQuickQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [acceptModalOpen, setAcceptModalOpen] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const [acceptedSuccess, setAcceptedSuccess] = useState(false);
  const [clientNotes, setClientNotes] = useState("");
  const [selectedOptionIdx, setSelectedOptionIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [openPreviewDays, setOpenPreviewDays] = useState(() => new Set([0]));
  const [openPolicies, setOpenPolicies] = useState(() => new Set(["exclusions", 0]));
  const [pdfFormatModalOpen, setPdfFormatModalOpen] = useState(false);
  const [pdfMode, setPdfMode] = useState("original");
  const [isPreparingPdf, setIsPreparingPdf] = useState(false);

  useEffect(() => {
    fetch(`/api/quick-quotations/code/${code}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setQuickQuote(data.quickQuotation);
      })
      .catch((err) => setError(err.message || "Failed to load proposal"))
      .finally(() => setLoading(false));
  }, [code]);

  const availableOptions = useMemo(() => {
    if (quickQuote?.accommodationOptions && quickQuote.accommodationOptions.length > 0) {
      return quickQuote.accommodationOptions;
    }
    return [
      {
        label: "Standard",
        hotelStays: quickQuote?.hotelStays || [],
      },
    ];
  }, [quickQuote?.accommodationOptions, quickQuote?.hotelStays]);

  const activeStays = useMemo(() => {
    const opt = availableOptions[selectedOptionIdx] || availableOptions[0];
    const rawStays = (opt?.hotelStays && opt.hotelStays.length > 0)
      ? opt.hotelStays
      : (opt?.nights && opt.nights.length > 0)
      ? opt.nights
      : (quickQuote?.hotelStays || []);

    return rawStays.map((s, idx) => ({
      ...s,
      cityName: s.cityName || quickQuote?.tripDetails?.destination || "Destination",
      hotelName: s.hotelName || "Quality Certified Hotel",
      roomType: s.roomType || "Deluxe AC Room",
      mealPlan: s.mealPlan || "CP",
      starRating: s.starRating || 3,
      nights: s.nights || 1,
      category: s.category || "Standard",
      features: s.features || [],
      matchedFeatures: s.matchedFeatures || [],
      hotelActivities: s.hotelActivities || [],
      selectedAddOns: s.selectedAddOns || [],
      images: s.images || s.hotelImages || [],
      hotelImages: s.hotelImages || s.images || [],
      roomImages: s.roomImages || [],
    }));
  }, [availableOptions, selectedOptionIdx, quickQuote]);

  const resolvedInstructions = useMemo(() => {
    if (!quickQuote) return [];
    if (Array.isArray(quickQuote.specialInstructions) && quickQuote.specialInstructions.length > 0) {
      const valid = quickQuote.specialInstructions.filter((s) => typeof s === "string" && s.trim().length > 0);
      if (valid.length > 0) return valid;
    }
    if (Array.isArray(quickQuote.instructions) && quickQuote.instructions.length > 0) {
      const converted = convertPackageInstructionsToSpecialInstructions(quickQuote);
      if (converted && converted.length > 0) return converted;
    }
    return DEFAULT_ADVISORY_POLICIES;
  }, [quickQuote]);

  function handleCopyLink() {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  const getPdfFileName = () => {
    const rawName = (quickQuote?.client?.name || "Guest")
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
    const quoteCode = quickQuote?.quickQuoteCode || code;
    return `PMH_${rawName || "Guest"}_${quoteCode}`;
  };

  useEffect(() => {
    if (quickQuote && typeof document !== "undefined") {
      document.title = getPdfFileName();
    }
  }, [quickQuote, code]);

  const handleExportPdf = (mode) => {
    setIsPreparingPdf(true);
    setPdfMode(mode);
    if (typeof document !== "undefined") {
      document.title = getPdfFileName();
      if (mode === "compressed") {
        document.body.classList.add("print-compressed");
      } else {
        document.body.classList.remove("print-compressed");
      }
    }

    // Give browser time to load and decode compressed images before opening print dialog
    setTimeout(() => {
      setIsPreparingPdf(false);
      setPdfFormatModalOpen(false);
      window.print();
    }, mode === "compressed" ? 500 : 150);
  };

  useEffect(() => {
    const handleAfterPrint = () => {
      if (typeof document !== "undefined") {
        document.body.classList.remove("print-compressed");
      }
      setPdfMode("original");
      setIsPreparingPdf(false);
    };
    window.addEventListener("afterprint", handleAfterPrint);
    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#090d16] text-white p-6 space-y-4">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-rose-500/30 via-pink-500/20 to-amber-500/30 border border-rose-500/40 flex items-center justify-center animate-pulse shadow-xl shadow-rose-500/10">
            <Sparkles className="w-8 h-8 text-rose-300" />
          </div>
          <div className="absolute inset-0 rounded-3xl bg-rose-500/20 animate-ping opacity-25" />
        </div>
        <div className="text-center space-y-1.5">
          <p className="text-[15px] font-black text-white tracking-wide font-serif">Curating Your Private Travel Proposal</p>
          <p className="text-[12px] font-bold text-slate-400">Plan My Honeymoon • Loading stays, route &amp; pricing...</p>
        </div>
      </div>
    );
  }

  if (error || !quickQuote) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#090d16] text-white p-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h2 className="text-[20px] font-black">Proposal Not Available</h2>
        <p className="text-[13px] text-slate-400 max-w-md">
          {error || "This proposal link may have expired or is no longer active. Please contact your travel specialist for an updated quote."}
        </p>
      </div>
    );
  }

  const { client, tripDetails, passengers, hotelStays = [], vehicle, pricing, inclusions = [], exclusions = [], createdBy } = quickQuote;

  const themeKey = tripDetails?.theme || "general";
  const currentTheme = THEMES[themeKey] || THEMES.general;
  const ThemeIcon = currentTheme.icon;

  const getDestinationImage = (destination, fallbackImage) => {
    const dest = String(destination || "").toLowerCase();
    if (dest.includes("kashmir") || dest.includes("srinagar") || dest.includes("gulmarg") || dest.includes("pahalgam") || dest.includes("sonmarg")) {
      return "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=1200&q=80";
    }
    if (dest.includes("goa") || dest.includes("beach")) {
      return "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1200&q=80";
    }
    if (dest.includes("manali") || dest.includes("shimla") || dest.includes("himachal") || dest.includes("kullu") || dest.includes("kasol")) {
      return "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1200&q=80";
    }
    if (dest.includes("kerala") || dest.includes("munnar") || dest.includes("alleppey") || dest.includes("wayanad") || dest.includes("kochi")) {
      return "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80";
    }
    if (dest.includes("rajasthan") || dest.includes("jaipur") || dest.includes("udaipur") || dest.includes("jodhpur") || dest.includes("jaisalmer")) {
      return "https://images.unsplash.com/photo-1599661046289-e31897846e41?w=1200&q=80";
    }
    if (dest.includes("gangtok") || dest.includes("darjeeling") || dest.includes("sikkim") || dest.includes("pelling")) {
      return "https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1200&q=80";
    }
    if (dest.includes("andaman") || dest.includes("havelock") || dest.includes("port blair")) {
      return "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=1200&q=80";
    }
    if (dest.includes("ladakh") || dest.includes("leh") || dest.includes("pangong")) {
      return "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=1200&q=80";
    }
    if (dest.includes("bali") || dest.includes("indonesia") || dest.includes("ubud")) {
      return "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=80";
    }
    if (dest.includes("maldives") || dest.includes("water villa")) {
      return "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1200&q=80";
    }
    if (dest.includes("dubai") || dest.includes("uae")) {
      return "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80";
    }
    if (dest.includes("vietnam") || dest.includes("da nang") || dest.includes("hanoi")) {
      return "https://images.unsplash.com/photo-1528127269322-539801943592?w=1200&q=80";
    }
    return fallbackImage || currentTheme.bgImage || "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?w=1200&q=80";
  };

  const resolveImageUrl = (img) => {
    if (!img) return null;
    if (typeof img === "string" && (img.startsWith("http") || img.startsWith("/") || img.startsWith("data:"))) return img;
    if (typeof img === "object") {
      if (img.url && typeof img.url === "string") return img.url;
      if (img.secure_url && typeof img.secure_url === "string") return img.secure_url;
      if (img.src && typeof img.src === "string") return img.src;
    }
    return null;
  };

  const getCompressedImageUrl = (url, isCompressed = false, maxWidth = 380, quality = 35) => {
    if (!url || typeof url !== "string") return url;
    if (!isCompressed) return url;

    // Cloudinary transformation injection
    if (url.includes("res.cloudinary.com") && url.includes("/upload/")) {
      return url.replace(/\/upload\/(?:c_scale,[^\/]+\/)?/, `/upload/c_scale,w_${maxWidth},q_${quality},f_jpg/`);
    }

    // Unsplash parameter transformation
    if (url.includes("images.unsplash.com")) {
      try {
        const u = new URL(url);
        u.searchParams.set("w", String(maxWidth));
        u.searchParams.set("q", String(quality));
        u.searchParams.set("auto", "format");
        u.searchParams.delete("fit");
        return u.toString();
      } catch {
        let clean = url.replace(/w=\d+/, `w=${maxWidth}`).replace(/q=\d+/, `q=${quality}`);
        if (!clean.includes("w=")) clean += `&w=${maxWidth}`;
        if (!clean.includes("q=")) clean += `&q=${quality}`;
        return clean;
      }
    }

    return url;
  };

  const getStayImage = (stay) => {
    if (stay?.images && Array.isArray(stay.images) && stay.images.length > 0) {
      for (const img of stay.images) {
        const url = resolveImageUrl(img);
        if (url) return url;
      }
    }
    if (stay?.hotelImages && Array.isArray(stay.hotelImages) && stay.hotelImages.length > 0) {
      for (const img of stay.hotelImages) {
        const url = resolveImageUrl(img);
        if (url) return url;
      }
    }
    if (stay?.roomImages && Array.isArray(stay.roomImages) && stay.roomImages.length > 0) {
      for (const img of stay.roomImages) {
        const url = resolveImageUrl(img);
        if (url) return url;
      }
    }
    if (stay?.image) {
      const url = resolveImageUrl(stay.image);
      if (url) return url;
    }
    return "/no-hotel-image.svg";
  };

  const heroBackgroundImage =
    quickQuote.packageCoverImage?.url ||
    quickQuote.coverImage?.url ||
    (themeKey && themeKey !== "general" && currentTheme?.bgImage ? currentTheme.bgImage : null) ||
    getDestinationImage(tripDetails?.destination, currentTheme?.bgImage);

  const startDateStr = tripDetails?.startDate
    ? new Date(tripDetails.startDate).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
    : "Flexible Dates";
  const endDateStr = tripDetails?.endDate
    ? new Date(tripDetails.endDate).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
    : "Flexible Dates";

  const numPax = Math.max(1, passengers?.adults || 2);
  const totalRooms = Math.max(1, parseInt(passengers?.totalRooms, 10) || 1);
  const isCouple = numPax === 2 && (!passengers?.childrenCount || passengers?.childrenCount === 0);

  // Helper to dynamically calculate check-in and check-out dates for each stay leg
  const getStayDates = (stayIdx, currentStaysList) => {
    if (!tripDetails?.startDate) return null;
    try {
      const baseDate = new Date(tripDetails.startDate);
      if (isNaN(baseDate.getTime())) return null;

      let precedingNights = 0;
      for (let i = 0; i < stayIdx; i++) {
        precedingNights += Math.max(1, parseInt(currentStaysList[i]?.nights, 10) || 1);
      }

      const stayNights = Math.max(1, parseInt(currentStaysList[stayIdx]?.nights, 10) || 1);
      const checkIn = new Date(baseDate);
      checkIn.setDate(checkIn.getDate() + precedingNights);

      const checkOut = new Date(checkIn);
      checkOut.setDate(checkOut.getDate() + stayNights);

      const checkInStr = checkIn.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      const checkOutStr = checkOut.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

      return { checkInStr, checkOutStr, stayNights };
    } catch {
      return null;
    }
  };

  // Dynamic Tier-Adjusted Price when client toggles between option tiers
  const baseOption = availableOptions[0];
  const currentOption = availableOptions[selectedOptionIdx] || baseOption;

  const includeGst = Boolean(pricing?.includeGst);
  const gstRate = Number(pricing?.gstPercentage) || 5;

  const markupType = pricing?.markupType || "absolute";
  const markupPct = Number(pricing?.markupPercentage) || 0;
  const markupAmtFixed = Number(pricing?.markupAmount) || 0;

  const discountType = pricing?.discountType || "fixed";
  const discountVal = Number(pricing?.discountValue) || 0;
  const discountAmtFixed = Number(pricing?.discountAmount) || 0;

  // Exact option pricing resolver aligned with Direct Commercials
  const resolveOptionPricing = (opt, isBase = false) => {
    if (!opt) {
      return {
        basePrice: 0,
        markupAmount: 0,
        preTaxPrice: 0,
        gstAmount: 0,
        discountAmount: 0,
        finalPrice: 0,
      };
    }

    // 1. If opt has explicit finalPrice saved from Direct Commercials
    if (opt.finalPrice && Number(opt.finalPrice) > 0) {
      const fPrice = Number(opt.finalPrice);
      const bPrice = Number(opt.baseCost) || Number(opt.totalPrice) || fPrice;
      const mAmount = Number(opt.markupAmount) || (markupType === "percentage" ? Math.round((bPrice * markupPct) / 100) : markupAmtFixed);
      const ptPrice = Math.max(0, bPrice + mAmount);
      const gAmount = Number(opt.gstAmount) || (includeGst ? Math.round((ptPrice * gstRate) / 100) : 0);
      const dAmount = Number(opt.discountAmount) || (discountType === "percentage" ? Math.round(((ptPrice + gAmount) * Math.min(100, discountVal)) / 100) : (discountVal > 0 ? discountVal : discountAmtFixed));

      return {
        basePrice: bPrice,
        markupAmount: mAmount,
        preTaxPrice: ptPrice,
        gstAmount: gAmount,
        discountAmount: dAmount,
        finalPrice: fPrice,
      };
    }

    // 2. If opt has totalPrice saved from Direct Commercials (e.g. Option 1 = 25000, Option 2 = 35000)
    if (opt.totalPrice && Number(opt.totalPrice) > 0) {
      const bPrice = Number(opt.totalPrice);
      const mAmount = markupType === "percentage" ? Math.round((bPrice * markupPct) / 100) : markupAmtFixed;
      const ptPrice = Math.max(0, bPrice + mAmount);
      const gAmount = includeGst ? Math.round((ptPrice * gstRate) / 100) : 0;
      const dAmount = discountType === "percentage"
        ? Math.round(((ptPrice + gAmount) * Math.min(100, discountVal)) / 100)
        : (discountVal > 0 ? discountVal : discountAmtFixed);
      const fPrice = Math.max(0, ptPrice + gAmount - dAmount);

      return {
        basePrice: bPrice,
        markupAmount: mAmount,
        preTaxPrice: ptPrice,
        gstAmount: gAmount,
        discountAmount: dAmount,
        finalPrice: fPrice,
      };
    }

    // 3. If it's base option and pricing has totalPrice / finalPrice
    if (isBase) {
      const bPrice = Number(pricing?.totalPrice) || Number(pricing?.baseCost) || 0;
      const mAmount = markupType === "percentage" ? Math.round((bPrice * markupPct) / 100) : markupAmtFixed;
      const ptPrice = Math.max(0, bPrice + mAmount);
      const gAmount = includeGst ? Math.round((ptPrice * gstRate) / 100) : 0;
      const dAmount = discountType === "percentage"
        ? Math.round(((ptPrice + gAmount) * Math.min(100, discountVal)) / 100)
        : (discountVal > 0 ? discountVal : discountAmtFixed);
      const fPrice = Number(pricing?.finalPrice) > 0 ? Number(pricing.finalPrice) : Math.max(0, ptPrice + gAmount - dAmount);

      return {
        basePrice: bPrice,
        markupAmount: mAmount,
        preTaxPrice: ptPrice,
        gstAmount: gAmount,
        discountAmount: dAmount,
        finalPrice: fPrice,
      };
    }

    // 4. Fallback: compute from raw stays if nothing else exists
    const stays = (opt?.hotelStays && opt.hotelStays.length > 0) ? opt.hotelStays : (opt?.nights && opt.nights.length > 0 ? opt.nights : []);
    const rawStaysCost = stays.reduce((sum, s) => {
      const stayNights = Math.max(1, parseInt(s.nights, 10) || 1);
      const addOnsCost = (s.selectedAddOns || []).reduce((aSum, item) => aSum + (typeof item === "object" ? (Number(item?.price) || 0) : 0), 0);
      const legBase = (s.hasSplitSeasons && Number(s.totalCost) > 0) ? Number(s.totalCost) : ((Number(s.pricePerNight) || 0) * stayNights);
      return sum + ((legBase + addOnsCost) * totalRooms);
    }, 0);

    const mType = opt?.marginType || pricing?.packageMarginType || "absolute";
    const mVal = Number(opt?.margin !== undefined && opt?.margin > 0 ? opt.margin : (pricing?.packageMargin || 0));
    const marginAmt = mType === "percentage" ? (rawStaysCost * mVal) / 100 : mVal;
    const bPrice = rawStaysCost + marginAmt;
    const mAmount = markupType === "percentage" ? Math.round((bPrice * markupPct) / 100) : markupAmtFixed;
    const ptPrice = Math.max(0, bPrice + mAmount);
    const gAmount = includeGst ? Math.round((ptPrice * gstRate) / 100) : 0;
    const dAmount = discountType === "percentage" ? Math.round(((ptPrice + gAmount) * Math.min(100, discountVal)) / 100) : (discountVal > 0 ? discountVal : discountAmtFixed);
    const fPrice = Math.max(0, ptPrice + gAmount - dAmount);

    return {
      basePrice: bPrice,
      markupAmount: mAmount,
      preTaxPrice: ptPrice,
      gstAmount: gAmount,
      discountAmount: dAmount,
      finalPrice: fPrice,
    };
  };

  const basePricingResolved = resolveOptionPricing(baseOption, true);
  const currentPricingResolved = resolveOptionPricing(currentOption, selectedOptionIdx === 0);

  const finalPrice = currentPricingResolved.finalPrice;
  const discountAmount = currentPricingResolved.discountAmount;
  const originalPrice = discountAmount > 0 ? finalPrice + discountAmount : finalPrice;
  const discountPercent = originalPrice > 0 ? Math.round((discountAmount / originalPrice) * 100) : 0;

  const perPerson = Math.round(finalPrice / numPax);
  const perCouple = isCouple ? finalPrice : Math.round(perPerson * 2);
  const gstAmount = currentPricingResolved.gstAmount;

  // Advance Payment calculations (Absolute / Percentage)
  const advanceType = pricing?.advanceType || "absolute";
  const advancePercentage = Math.max(0, Math.min(100, Number(pricing?.advancePercentage) || 25));
  let advancePayment = 0;
  if (advanceType === "percentage") {
    advancePayment = Math.round((finalPrice * advancePercentage) / 100);
  } else if (Number(pricing?.advanceAmount) > 0) {
    advancePayment = Math.min(finalPrice, Number(pricing.advanceAmount));
  } else if (Number(pricing?.advancePayment) > 0) {
    advancePayment = Math.min(finalPrice, Number(pricing.advancePayment));
  } else {
    advancePayment = Math.round(finalPrice * 0.25);
  }
  const balancePayment = Math.max(0, finalPrice - advancePayment);
  const advancePct = finalPrice > 0 ? Math.round((advancePayment / finalPrice) * 100) : 0;

  const agentPhone = createdBy?.phone || quickQuote.agencyPhone || "919876543210";
  const rawAgentName = createdBy?.name || "";
  const isAgentSuperUser = !rawAgentName || rawAgentName.toLowerCase().replace(/[\s_-]/g, "") === "superuser";
  const agentName = isAgentSuperUser ? "Plan My Honeymoon Specialist" : rawAgentName;
  const agentEmail = createdBy?.email || "contact@planmyhoneymoon.com";

  // Accept Proposal Handler
  async function handleAcceptQuote() {
    setAccepting(true);
    try {
      const chosenOpt = availableOptions[selectedOptionIdx] || availableOptions[0];
      const res = await fetch(`/api/quick-quotations/code/${code}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept",
          notes: clientNotes,
          selectedOptionIndex: selectedOptionIdx,
          selectedOptionLabel: chosenOpt?.label || `Option ${selectedOptionIdx + 1}`,
          acceptedPrice: finalPrice,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to accept proposal");
      setAcceptedSuccess(true);
      setQuickQuote((prev) => ({ ...prev, status: "accepted" }));
    } catch (err) {
      alert(`Action failed: ${err.message}`);
    } finally {
      setAccepting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-rose-500 selection:text-white pb-24 lg:pb-12 print:p-0 print:m-0 print:pb-0 print:bg-white print:min-h-0 overflow-x-hidden print:overflow-visible">
      {/* ── 📄 PDF LUXURY COVER PAGE (Full A4 Page 1 in Print / PDF Only) ── */}
      <div className="hidden print:flex pdf-cover-page flex-col justify-between text-white relative overflow-hidden bg-slate-950 rounded-none w-full min-h-[297mm] h-[297mm] max-h-[297mm]">
        {/* Full Bleed Background Image with lighter luxury gradient */}
        <div className="absolute inset-0 z-0 w-full h-full">
          <img
            src={getCompressedImageUrl(heroBackgroundImage, pdfMode === "compressed", 800, 35)}
            alt={tripDetails?.title}
            className="w-full h-full object-cover opacity-75 filter brightness-100"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/20 to-slate-950/80" />
        </div>

        {/* Cover Header */}
        <div className="relative z-10 w-full flex flex-col items-center justify-center pt-0 pb-1 text-center">
          <img
            src="/logo-trimmed.png"
            alt="Plan My Honeymoon"
            className="w-1/2 max-w-[50%] h-auto object-contain filter brightness-110 drop-shadow-xl mx-auto"
          />
          <p className="text-[11.5px] sm:text-[12.5px] font-bold text-amber-300 tracking-wider uppercase mt-1.5 drop-shadow-sm">
            India&apos;s Leading Honeymoon Travel Company
 ,8           </p>
        </div>

        {/* Cover Center Content */}
        <div className="relative z-10 pt-2 pb-6 space-y-5 sm:space-y-6 max-w-4xl mt-auto mb-8">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`px-3.5 py-1 rounded-full ${currentTheme.badgePrint || "bg-rose-500/30 text-rose-200 border-rose-400/50"} text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 backdrop-blur-md`}>
              <span>{currentTheme.emoji || "✨"}</span>
              <span>{currentTheme.label}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-white border border-white/20 text-[11px] font-bold">
              {tripDetails?.nights} Nights / {tripDetails?.days} Days
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-[13px] font-black uppercase tracking-widest text-amber-300">
              Prepared Exclusively For
            </p>
            <h2 className="text-[32px] font-black text-white font-serif tracking-tight pdf-guest-name">
              {client?.name || "Our Valued Traveler"}
            </h2>
            <h1 className="text-[26px] font-black text-pink-400 leading-snug pdf-destination-heading pdf-cover-title">
              {tripDetails?.title}
            </h1>
            <p className="text-[13.5px] text-slate-300 font-medium italic">
              "{currentTheme.tagline}"
            </p>
          </div>

          {/* 4-Stat Overview Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 pt-2">
            <div className="p-2.5 sm:p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
              <p className="text-[9.5px] sm:text-[10px] font-black uppercase tracking-wider text-amber-300">📍 Destination</p>
              <p className="text-[12px] sm:text-[13px] font-black text-white truncate pdf-destination-heading">{tripDetails?.destination || "Custom Route"}</p>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
              <p className="text-[9.5px] sm:text-[10px] font-black uppercase tracking-wider text-sky-300">📅 Travel Dates</p>
              <p className="text-[11px] sm:text-[12px] font-black text-white">{startDateStr.split(",")[1]} - {endDateStr.split(",")[1]}</p>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
              <p className="text-[9.5px] sm:text-[10px] font-black uppercase tracking-wider text-purple-300">👥 Party Size</p>
              <p className="text-[11px] sm:text-[12px] font-black text-white">{numPax} Adults • {totalRooms} Room(s)</p>
            </div>
            <div className="p-2.5 sm:p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
              <p className="text-[9.5px] sm:text-[10px] font-black uppercase tracking-wider text-emerald-300">🚗 Dedicated Cab</p>
              <p className="text-[11px] sm:text-[12px] font-black text-white truncate">
                {vehicle?.vehicleType || "Private Sedan"} {vehicle?.model ? `— ${vehicle.model}` : ""} ({vehicle?.acType || "AC"})
              </p>
            </div>
          </div>

          {/* Inclusions Highlights Strip */}
          <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-wrap items-center justify-center sm:justify-between gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-slate-200 font-bold">
            <span>✨ Verified Handcrafted Stays</span>
            <span className="hidden sm:inline">•</span>
            <span>🚗 Dedicated Chauffeur</span>
            <span className="hidden sm:inline">•</span>
            <span>🗺️ Private Sightseeing</span>
            <span className="hidden sm:inline">•</span>
            <span>🛡️ 24x7 Trip Concierge</span>
          </div>
        </div>

        {/* Cover Footer Specialist Contact */}
        <div className="relative z-10 border-t border-white/20 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-slate-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-rose-500 to-amber-500 text-white font-black flex items-center justify-center text-[14px] flex-shrink-0">
              {agentName.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-[12px] font-bold text-white">{agentName} — Dedicated Honeymoon Specialist</p>
              <p className="text-slate-400">Phone/WhatsApp: {agentPhone}</p>
            </div>
          </div>
          <div className="sm:text-right space-y-1">
            <div className="inline-block px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-mono font-black text-[12px]">
              PROPOSAL #{quickQuote.quickQuoteCode}
            </div>
            <p className="text-[10.5px] text-slate-300">
              Issued: <strong>{new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</strong> • Quote Valid for 7 Days
            </p>
          </div>
        </div>
      </div>

      {/* ── Fixed Top Action Bar (Screen Only) ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between shadow-2xs print:hidden">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <img
            src="/logo.png"
            alt="Plan My Honeymoon"
            className="h-7 sm:h-8 md:h-9 w-auto max-w-[140px] sm:max-w-[220px] object-contain object-left flex-shrink-0"
          />
          <div className="flex items-center gap-1.5 sm:gap-2 pl-2 sm:pl-3 border-l border-slate-200 min-w-0">
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200 flex-shrink-0 font-mono">
              #{quickQuote.quickQuoteCode}
            </span>
            <span className="hidden md:inline-block text-[12px] font-bold text-slate-600 truncate max-w-xs lg:max-w-sm">
              {tripDetails?.title}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          {/* Share / Copy Proposal Link */}
          <button
            type="button"
            onClick={handleCopyLink}
            className={`h-9 px-2.5 sm:px-3 rounded-xl border text-[12px] font-bold transition-all flex items-center gap-1.5 shadow-2xs active:scale-95 ${
              copied
                ? "bg-emerald-50 text-emerald-800 border-emerald-300 ring-2 ring-emerald-400/30"
                : "border-slate-300 hover:bg-slate-100 text-slate-700"
            }`}
            title="Copy proposal link to share"
          >
            {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? "Copied!" : "Share"}</span>
          </button>

          {/* Print / Save PDF Button */}
          <button
            type="button"
            onClick={() => setPdfFormatModalOpen(true)}
            className="h-9 px-2.5 sm:px-3.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-[12px] transition-all flex items-center gap-1.5 shadow-2xs active:scale-95"
            title="Save PDF / Print"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">Save PDF</span>
          </button>

          {/* Accept / Confirm Action */}
          {quickQuote.status === "accepted" ? (
            <div className="h-9 px-3 sm:px-4 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 font-black text-[12px] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>Accepted</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAcceptModalOpen(true)}
              className="h-9 px-3.5 sm:px-5 rounded-xl bg-gradient-to-r from-rose-600 via-rose-700 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-black text-[12px] shadow-sm shadow-rose-500/25 transition-all flex items-center gap-1.5 active:scale-95 whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
              <span>Accept<span className="hidden sm:inline"> Proposal</span></span>
            </button>
          )}
        </div>
      </header>

      {/* ── Main Container (Pages 2+ in PDF/Print with guaranteed 4-sided margins on EVERY page) ── */}
      <main className="max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-6 sm:space-y-8 print:p-0 print:m-0 print:space-y-0">
        <table className="w-full border-collapse border-0 print-page-table">
          <thead className="hidden print:table-header-group">
            <tr>
              <td className="h-[14mm] p-0 border-0" />
            </tr>
          </thead>
          <tbody className="w-full">
            <tr>
              <td className="p-0 border-0 print:px-[16mm] space-y-8 print:space-y-4">
                {/* ── 🖨️ Dedicated Printable Header (Page 2+ in PDF/Print) ── */}
                <div className="hidden print:block mb-6 pb-3 border-b-2 border-slate-900 print-header">
                  <div className="flex items-center justify-end">
                    <div className="text-right space-y-0.5">
                      <span className="text-[11.5px] font-black uppercase text-slate-900 block font-mono">
                        PROPOSAL #{quickQuote.quickQuoteCode}
                      </span>
                      <p className="text-[9.5px] text-slate-500">
                        Specialist: <strong>{agentName}</strong> ({agentPhone})
                      </p>
                    </div>
                  </div>
                </div>

                {/* ── 1. Hero Showcase Banner (Screen Only - Hidden in Print to Avoid Duplicacy) ── */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl bg-slate-950 border border-slate-800 text-white print:hidden">
          {/* Background Theme / Cover Image with Reduced Overlay for Higher Vibrancy */}
          <div className="absolute inset-0 z-0">
            <img
              src={heroBackgroundImage}
              alt={tripDetails?.title || currentTheme.label}
              className="w-full h-full object-cover opacity-80 filter brightness-100 scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-black/10" />
          </div>

          {/* Hero Content */}
          <div className="relative z-10 p-4 sm:p-7 md:p-10 space-y-4 sm:space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full backdrop-blur-md text-[11px] font-black uppercase tracking-wider border shadow-sm ${currentTheme.badgeScreen || "bg-white/10 text-amber-300 border-white/15"}`}>
                  <ThemeIcon className="w-3.5 h-3.5" />
                  <span>{currentTheme.label}</span>
                </span>

                {isCouple && themeKey === "honeymoon" && (
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/30 backdrop-blur-md text-rose-200 text-[11px] font-black border border-rose-400/40">
                    <Sparkles className="w-3 h-3 text-rose-300" /> Couple Romantic Escape
                  </span>
                )}
                {isCouple && themeKey !== "honeymoon" && (
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-slate-200 text-[11px] font-bold border border-white/20">
                    <Users className="w-3 h-3 text-amber-300" /> 2 Travelers
                  </span>
                )}

                <span className="px-3 py-1 rounded-full bg-indigo-500/20 backdrop-blur-md text-indigo-200 text-[11px] font-bold border border-indigo-500/30">
                  Ref: {quickQuote.quickQuoteCode}
                </span>
              </div>

              {discountAmount > 0 && (
                <span className="px-3.5 py-1 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-[11.5px] sm:text-[12px] shadow-md shadow-rose-500/30">
                  Special Savings: Save ₹{discountAmount.toLocaleString("en-IN")} ({discountPercent}% OFF)
                </span>
              )}
            </div>

            <div className="space-y-2 max-w-3xl">
              <p className="text-[12px] sm:text-[13px] font-bold text-amber-300 tracking-wide uppercase">
                Prepared Exclusively for <span className="pdf-guest-name font-serif text-[13.5px] font-bold">{client?.name || "Our Valued Traveler"}</span>
              </p>
              <h1 className="text-[22px] sm:text-[30px] md:text-[36px] font-black leading-tight tracking-tight text-white font-serif pdf-destination-heading">
                {tripDetails?.title}
              </h1>
              <p className="text-[13px] sm:text-[14px] text-slate-300 font-medium">
                {currentTheme.tagline}
              </p>
            </div>

            {/* Quick Trip Overview Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t border-white/15">
              <div className="p-3 sm:p-3.5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
                <div className="flex items-center gap-1.5 text-amber-300 text-[10.5px] sm:text-[11px] font-black uppercase tracking-wider mb-1">
                  <MapPin className="w-3.5 h-3.5" /> Destination
                </div>
                <p className="text-[14px] sm:text-[15px] font-black text-white truncate">{tripDetails?.destination || "Custom Route"}</p>
              </div>

              <div className="p-3 sm:p-3.5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
                <div className="flex items-center gap-1.5 text-sky-300 text-[10.5px] sm:text-[11px] font-black uppercase tracking-wider mb-1">
                  <Calendar className="w-3.5 h-3.5" /> Dates &amp; Duration
                </div>
                <p className="text-[14px] sm:text-[15px] font-black text-white">{tripDetails?.nights}N / {tripDetails?.days}D</p>
                <p className="text-[10px] text-slate-400 font-semibold">{startDateStr.split(",")[1]} - {endDateStr.split(",")[1]}</p>
              </div>

              <div className="p-3 sm:p-3.5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10">
                <div className="flex items-center gap-1.5 text-purple-300 text-[10.5px] sm:text-[11px] font-black uppercase tracking-wider mb-1">
                  <Users className="w-3.5 h-3.5" /> Party Size
                </div>
                <p className="text-[13.5px] sm:text-[14px] font-black text-white">
                  {numPax} Adults
                  {passengers?.childrenCount > 0 ? `, ${passengers.childrenCount} Child${passengers.childrenCount > 1 ? "ren" : ""}` : ""}
                </p>
                <p className="text-[10px] text-slate-400 font-semibold">{passengers?.totalRooms || 1} Private Room(s)</p>
              </div>

              <div className="p-3 sm:p-3.5 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 hover:border-emerald-400/50 transition-colors">
                <div className="flex items-center gap-1.5 text-emerald-300 text-[10.5px] sm:text-[11px] font-black uppercase tracking-wider mb-1">
                  <Car className="w-3.5 h-3.5 text-emerald-400" /> Dedicated Cab ({vehicle?.acType || "AC"})
                </div>
                <p className="text-[13.5px] sm:text-[14.5px] font-black text-white truncate">
                  {vehicle?.vehicleType || "Private Sedan"} {vehicle?.model ? `— ${vehicle.model}` : ""}
                </p>
                <p className="text-[10px] text-emerald-200/90 font-medium truncate mt-0.5">
                  Chauffeur, Fuel, Tolls &amp; Parking Incl. • {vehicle?.seats || 4} Seater
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── 💑 Romantic Honeymoon Welcome Letter Box (Page 2 Top in Print) ── */}
        <div className="hidden print:block mb-5 print:mb-3.5 p-5 print:p-3.5 rounded-2xl bg-gradient-to-r from-rose-50/90 via-amber-50/70 to-rose-50/90 border-2 border-rose-300 avoid-break shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-rose-200/80">
            <div className="flex items-center gap-2">
              <span className="text-[18px]">💑</span>
              <h3 className="text-[13.5px] font-black text-rose-950 uppercase tracking-wider font-serif pdf-section-heading welcome-letter-title">
                A Warm Honeymoon Welcome
              </h3>
            </div>
            <span className="text-[10.5px] font-black text-rose-700 bg-white px-2.5 py-0.5 rounded-full border border-rose-300 pdf-guest-name">
              Handcrafted For {client?.name || "Our Valued Couple"}
            </span>
          </div>
          <p className="text-[11.5px] text-slate-700 leading-relaxed pt-2.5 italic">
            "Wishing you both a lifetime of immense love, shared laughter, and unforgettable moments as you embark on this magical honeymoon getaway. Every stay, romantic inclusion, and private journey in this proposal has been personally tailored to make your celebration extraordinary."
          </p>
        </div>


        {/* ── 2. Content Grid (8 cols Details + 4 cols Sticky Pricing) ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Details (8 cols on web, 12 cols in print) */}
          <div className="lg:col-span-8 print:col-span-12 print:w-full space-y-8">
            {/* ── Hotel Accommodation Portfolio Showcase ── */}
            {(() => {
              const renderStayCard = (stay, idx, currentStaysList) => {
                const planDesc = MEAL_PLAN_DESCRIPTIONS[stay.mealPlan] || {
                  meaning: `${stay.mealPlan} Meal Plan`,
                  badge: stay.mealPlan,
                  description: "Meals included as per plan",
                };
                const dates = getStayDates(idx, currentStaysList);
                const stayNights = Math.max(1, parseInt(stay.nights, 10) || 1);
                const addOnsTotal = (stay.selectedAddOns || []).reduce((sum, item) => {
                  return sum + (typeof item === "object" ? (Number(item.price) || 0) : 0);
                }, 0);

                return (
                  <div
                    key={idx}
                    className="p-5 print:p-2.5 rounded-3xl print:rounded-none bg-slate-50 print:bg-white border border-slate-200/90 print:border-0 print:border-b print:border-slate-200 flex flex-col gap-4 print:gap-2 hover:border-amber-400/80 transition-all group avoid-break break-inside-avoid hotel-card"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 flex-1 min-w-0">
                        {/* Screen & Print Hotel Photograph with Night Badge (16:9 Aspect Ratio) */}
                        <div className="w-24 h-16 sm:w-28 sm:h-20 print:w-28 print:h-[63px] print:aspect-[16/9] relative rounded-2xl print:rounded-lg overflow-hidden flex-shrink-0 border border-slate-200/90 bg-slate-100 shadow-2xs group-hover:border-amber-400 transition-all">
                          <img
                            src={getCompressedImageUrl(getStayImage(stay), pdfMode === "compressed", 360, 30)}
                            alt={stay.hotelName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            crossOrigin="anonymous"
                            loading="eager"
                            onError={(e) => {
                              e.currentTarget.src = "/no-hotel-image.svg";
                            }}
                          />
                          <span className="absolute bottom-1 left-1 bg-slate-950/80 text-amber-300 text-[8px] sm:text-[8.5px] font-mono font-bold px-1.5 py-0.2 rounded shadow-xs backdrop-blur-2xs">
                            {stayNights}N
                          </span>
                        </div>

                        <div className="space-y-1.5 flex-1 min-w-0">
                          {/* Location + Dates + Category Row */}
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[11.5px] font-black text-amber-900 bg-amber-100/80 px-2.5 py-0.5 rounded-lg border border-amber-300/80 flex items-center gap-1 shadow-2xs">
                              <MapPin className="w-3 h-3 text-amber-700" />
                              <span>{stay.cityName || tripDetails?.destination || "Destination"}</span>
                            </span>

                            {dates && (
                              <span className="text-[11px] font-bold text-slate-700 bg-white px-2.5 py-0.5 rounded-lg border border-slate-200 shadow-2xs flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-indigo-600" />
                                <span>{dates.checkInStr} → {dates.checkOutStr}</span>
                              </span>
                            )}

                            {stay.category && stay.category !== "None" && (
                              <span className={`text-[10.5px] font-black px-2 py-0.5 rounded-md border shadow-2xs ${getCategoryBadgeClass(stay.category)}`}>
                                {stay.category}
                              </span>
                            )}

                            <div className="flex text-amber-400">
                              {[...Array(stay.starRating || 3)].map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                          </div>

                          <h3 className="text-[17px] print:text-[14.5px] font-black text-slate-900 group-hover:text-amber-600 transition-colors leading-snug">
                            {stay.hotelName || "Quality Certified Hotel"}
                          </h3>

                          {/* Room Category & Occupancy */}
                          <div className="flex items-center gap-2 flex-wrap text-[12px] text-slate-600 font-semibold pt-0.5">
                            <span className="flex items-center gap-1 text-slate-900 font-bold bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                              <BedDouble className="w-3.5 h-3.5 text-amber-600" />
                              <span>{stay.roomType || "Deluxe AC Room"}</span>
                            </span>
                            <span className="text-slate-400">•</span>
                            <span>{totalRooms} {totalRooms === 1 ? "Room" : "Rooms"} ({numPax} {numPax === 1 ? "Guest" : "Guests"})</span>
                          </div>

                          {/* Room Features */}
                          {stay.features && stay.features.length > 0 && (
                            <div className="flex items-center gap-1.5 flex-wrap pt-1">
                              {stay.features.map((feat, fIdx) => (
                                <span
                                  key={fIdx}
                                  className="text-[10.5px] font-bold px-2 py-0.5 rounded-lg bg-white border border-slate-200/90 text-slate-700 shadow-2xs flex items-center gap-1"
                                >
                                  <span className="text-emerald-600 font-black">✓</span> {feat}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Clean Top-Right Meal Plan Pill */}
                      {stay.mealPlan && (
                        <div className="flex flex-col items-start sm:items-end justify-start flex-shrink-0 space-y-1">
                          <span className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 text-emerald-950 border border-emerald-300/80 text-[12px] font-black flex items-center gap-1.5 shadow-2xs">
                            <Utensils className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{planDesc.badge || `${stay.mealPlan} Plan`}</span>
                          </span>
                          <span className="text-[10.5px] text-emerald-800 font-bold text-right max-w-[190px] hidden sm:block">
                            {planDesc.description}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Special Hotel Experiences & Add-ons Box */}
                    {stay.selectedAddOns && stay.selectedAddOns.length > 0 && (
                      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-violet-50/80 via-purple-50/60 to-violet-50/80 border border-violet-200/90 space-y-2">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <span className="text-[11px] font-black uppercase tracking-wider text-violet-900 flex items-center gap-1.5">
                            <Gift className="w-3.5 h-3.5 text-violet-600" />
                            <span>Curated Hotel Add-ons &amp; Experiences:</span>
                          </span>
                          {addOnsTotal > 0 && (
                            <span className="text-[10.5px] font-black text-violet-800 bg-white px-2 py-0.5 rounded-md border border-violet-200 shadow-2xs">
                              Total Value: ₹{addOnsTotal.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {stay.selectedAddOns.map((addOn, aIdx) => {
                            const addOnName = typeof addOn === "string" ? addOn : addOn.name;
                            const addOnPrice = typeof addOn === "object" ? Number(addOn.price) : 0;
                            return (
                              <span
                                key={aIdx}
                                className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-white text-violet-950 border border-violet-200 shadow-2xs flex items-center gap-1.5"
                              >
                                <Sparkles className="w-3 h-3 text-violet-600" />
                                <span>{addOnName}</span>
                                {addOnPrice > 0 && (
                                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                    +₹{addOnPrice.toLocaleString("en-IN")}
                                  </span>
                                )}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              };

              const mapRawStays = (opt) => {
                const rawStays = (opt?.hotelStays && opt.hotelStays.length > 0)
                  ? opt.hotelStays
                  : (opt?.nights && opt.nights.length > 0)
                  ? opt.nights
                  : (quickQuote?.hotelStays || []);

                return rawStays.map((s) => ({
                  ...s,
                  cityName: s.cityName || quickQuote?.tripDetails?.destination || "Destination",
                  hotelName: s.hotelName || "Quality Certified Hotel",
                  roomType: s.roomType || "Deluxe AC Room",
                  mealPlan: s.mealPlan || "CP",
                  starRating: s.starRating || 3,
                  nights: s.nights || 1,
                  category: s.category || "Standard",
                  features: s.features || [],
                  matchedFeatures: s.matchedFeatures || [],
                  hotelActivities: s.hotelActivities || [],
                  selectedAddOns: s.selectedAddOns || [],
                }));
              };

              return (
                <>
                  {/* ── Screen View (Single Interactive Option with Tabs) + Print View for Single Option ── */}
                  <section className={`bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 print:p-4 print:rounded-2xl shadow-xs space-y-5 print:space-y-3.5 ${availableOptions.length > 1 ? "print:hidden" : ""}`}>
                    <div className="showcase-title-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold shadow-xs">
                          <Hotel className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="text-[18px] font-black text-slate-900">Hotel Accommodation Portfolio</h2>
                          <p className="text-[12px] text-slate-500 font-semibold">
                            Curated verified stays reserved for your selected itinerary &amp; dates
                          </p>
                        </div>
                      </div>

                      {/* Consolidated Portfolio Summary Ribbon */}
                      <div className="flex items-center gap-1.5 flex-wrap self-start sm:self-auto">
                        <span className="text-[11px] font-black text-amber-900 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200 shadow-2xs flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5 text-amber-600" />
                          <span>{activeStays.reduce((acc, s) => acc + (Math.max(1, parseInt(s.nights, 10) || 1)), 0)} Nights Total</span>
                        </span>
                        <span className="text-[11px] font-black text-slate-800 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200 shadow-2xs flex items-center gap-1">
                          <BedDouble className="w-3.5 h-3.5 text-slate-600" />
                          <span>{totalRooms} {totalRooms === 1 ? "Room" : "Rooms"} • {numPax} {numPax === 1 ? "Guest" : "Guests"}</span>
                        </span>
                      </div>
                    </div>

                    {/* Multi-Tier Interactive Selector Tabs (Custom Option Names & Live Deltas) */}
                    {availableOptions.length > 1 && (
                      <div className="p-2.5 rounded-2xl bg-slate-100/90 border border-slate-200 flex items-center gap-2 overflow-x-auto scrollbar-none print:hidden">
                        <div className="flex items-center gap-1 text-[11px] font-black uppercase text-slate-500 px-1.5 flex-shrink-0">
                          <Layers className="w-3.5 h-3.5 text-amber-600" />
                          <span>Select Tier:</span>
                        </div>
                        {availableOptions.map((opt, oIdx) => {
                          const isSelected = selectedOptionIdx === oIdx;
                          const optResolved = resolveOptionPricing(opt, oIdx === 0);
                          const thisDelta = optResolved.finalPrice - basePricingResolved.finalPrice;

                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => setSelectedOptionIdx(oIdx)}
                              className={`px-4 py-2 rounded-xl text-[12.5px] font-black transition-all flex items-center gap-2 whitespace-nowrap ${
                                isSelected
                                  ? "bg-slate-900 text-amber-400 shadow-xs ring-2 ring-amber-400/30 scale-[1.02]"
                                  : "bg-white text-slate-700 hover:bg-slate-50 border border-slate-200"
                              }`}
                            >
                              <span>{opt.label || (oIdx === 0 ? "Standard" : `Option ${oIdx + 1}`)}</span>
                              <span className={`text-[10.5px] font-bold px-1.5 py-0.2 rounded-md ${
                                isSelected ? "bg-amber-400/20 text-amber-300" : "bg-slate-100 text-slate-500"
                              }`}>
                                {oIdx === 0
                                  ? "Base"
                                  : thisDelta > 0
                                  ? `+₹${thisDelta.toLocaleString("en-IN")}`
                                  : thisDelta < 0
                                  ? `-₹${Math.abs(thisDelta).toLocaleString("en-IN")}`
                                  : "Same"}
                              </span>
                              {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Stays List */}
                    <div className="space-y-4 print:space-y-0 print:bg-white print:rounded-2xl print:border-0 print:overflow-hidden">
                      {activeStays.map((stay, idx) => renderStayCard(stay, idx, activeStays))}
                    </div>

                    {/* Single-Option Print-Only Commercial Pricing Card */}
                    <div className="hidden print:block p-4 rounded-2xl bg-slate-900 text-white border border-slate-700 avoid-break mt-4">
                      <div className="flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <p className="text-[10px] font-black uppercase tracking-wider text-amber-400">Total Net Package Price</p>
                          <p className="text-[17px] font-black font-mono text-white">₹{finalPrice.toLocaleString("en-IN")}</p>
                          <p className="text-[9.5px] text-slate-300">All Taxes, Hotel Stays, Transfers &amp; Excursions Included</p>
                        </div>
                        <div className="text-right">
                          <div className="p-2 rounded-xl bg-white/5 inline-block text-right">
                            <p className="text-[8.5px] uppercase text-amber-300 font-bold">Advance Token ({advancePct}%)</p>
                            <p className="text-[13px] font-black font-mono text-amber-300">₹{advancePayment.toLocaleString("en-IN")}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* ── Print-Only Multi-Package Showcase (Minimalist Travel Editorial Layout) ── */}
                  {availableOptions.length > 1 && (
                    <section className="hidden print:block space-y-3.5 print:space-y-3">
                      {/* Minimalist Section Header */}
                      <div className="showcase-title-card p-3 print:p-2 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center font-bold">
                            <Hotel className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h2 className="text-[14px] font-bold text-slate-900 tracking-tight pdf-section-heading">
                                Hotel Accommodation Portfolio Showcase
                              </h2>
                              <span className="text-[9px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.2 rounded border border-slate-200">
                                Curated Portfolio
                              </span>
                            </div>
                            <p className="text-[9px] text-slate-500 font-normal">
                              Curated verified stays and bespoke hotel portfolios across your tailored package options
                            </p>
                          </div>
                        </div>
                        <span className="text-[9px] font-medium text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-200">
                          {availableOptions.length} Options
                        </span>
                      </div>

                      {availableOptions.map((opt, oIdx) => {
                        const optResolved = resolveOptionPricing(opt, oIdx === 0);
                        const optFinalPrice = optResolved.finalPrice;

                        const optStays = mapRawStays(opt);
                        const optNightsTotal = optStays.reduce((acc, s) => acc + (Math.max(1, parseInt(s.nights, 10) || 1)), 0);

                        return (
                          <div
                            key={oIdx}
                            style={{ backgroundColor: "#FBF6F6" }}
                            className="hotel-option-group rounded-xl border border-[#A34B68]/20 p-2.5 print:p-2 space-y-2 mb-3.5 print:mb-2.5"
                          >
                            {/* Minimalist Option Tier Header (#A34B68 Accent Theme) */}
                            <div
                              style={{ backgroundColor: "#A34B68" }}
                              className="option-tier-header px-3.5 py-2.5 rounded-lg text-white flex items-center justify-between gap-3 shadow-2xs"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="px-2 py-0.5 rounded bg-white/20 text-white backdrop-blur-xs font-mono font-bold text-[9px] uppercase tracking-wider border border-white/30">
                                  Option {oIdx + 1}
                                </span>
                                <h3 className="text-[13px] font-bold text-white truncate">
                                  {opt.label || (oIdx === 0 ? "Standard Tier" : `Option ${oIdx + 1}`)}
                                </h3>
                                <span className="text-[9.5px] text-white/80 font-normal hidden sm:inline">
                                  · {optNightsTotal} Nights Total · {totalRooms} Room(s) · {numPax} {numPax === 1 ? "Guest" : "Guests"}
                                </span>
                              </div>

                              <div className="text-right flex-shrink-0 flex items-center gap-1.5">
                                <span className="text-[9px] uppercase font-medium text-white/80">Total:</span>
                                <span className="text-[14.5px] font-mono font-bold text-white drop-shadow-xs">
                                  ₹{optFinalPrice.toLocaleString("en-IN")}
                                </span>
                              </div>
                            </div>

                            {/* Minimalist Hotel Cards (Clean Neutral Typography & 16:9 Aspect Ratio) */}
                            <div className="bg-white rounded-lg overflow-hidden hotel-card-list border-0">
                              {optStays.map((stay, sIdx) => {
                                const planDesc = MEAL_PLAN_DESCRIPTIONS[stay.mealPlan] || {
                                  badge: stay.mealPlan || "EP",
                                  description: "Meals as per plan",
                                };
                                const dates = getStayDates(sIdx, optStays);
                                const stayNights = Math.max(1, parseInt(stay.nights, 10) || 1);
                                const addOnsList = stay.selectedAddOns || [];

                                return (
                                  <div
                                    key={sIdx}
                                    className="hotel-card bg-white py-2.5 px-1.5 flex items-center justify-between gap-3.5 border-0 border-b border-slate-200 last:border-b-0"
                                  >
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                      {/* 16:9 Cinematic Hotel Thumbnail */}
                                      <div className="w-28 h-[63px] aspect-[16/9] rounded-lg overflow-hidden flex-shrink-0 relative border border-slate-200 bg-slate-100">
                                        <img
                                          src={getCompressedImageUrl(getStayImage(stay), pdfMode === "compressed", 360, 30)}
                                          alt={stay.hotelName}
                                          className="w-full h-full object-cover"
                                          crossOrigin="anonymous"
                                          loading="eager"
                                          onError={(e) => {
                                            e.currentTarget.src = "/no-hotel-image.svg";
                                          }}
                                        />
                                        <span className="absolute bottom-1 left-1 bg-slate-950/80 text-amber-300 text-[8px] font-mono font-semibold px-1 py-0.2 rounded backdrop-blur-2xs">
                                          {stayNights}N
                                        </span>
                                      </div>

                                      <div className="space-y-0.5 min-w-0 flex-1">
                                        {/* Line 1: Location & Dates in subtle dot-separated typography */}
                                        <div className="flex items-center gap-1.5 text-[9.5px] text-slate-500 font-medium">
                                          <span className="font-bold text-slate-800 flex items-center gap-0.5">
                                            <MapPin className="w-2.5 h-2.5 text-amber-600 inline" />
                                            {stay.cityName || "Destination"}
                                          </span>
                                          {dates && (
                                            <>
                                              <span className="text-slate-300">·</span>
                                              <span className="text-slate-600">
                                                {dates.checkInStr} → {dates.checkOutStr}
                                              </span>
                                            </>
                                          )}
                                          {stay.category && stay.category !== "None" && (
                                            <>
                                              <span className="text-slate-300">·</span>
                                              <span className="text-slate-600 font-semibold">{stay.category}</span>
                                            </>
                                          )}
                                        </div>

                                        {/* Line 2: Hotel Name + Stars */}
                                        <div className="flex items-center gap-2 flex-wrap">
                                          <h4 className="text-[13px] font-bold text-slate-900 truncate leading-snug">
                                            {stay.hotelName || "Quality Certified Hotel"}
                                          </h4>
                                          <div className="flex text-amber-400 flex-shrink-0">
                                            {[...Array(Math.min(5, Math.max(1, stay.starRating || 3)))].map((_, i) => (
                                              <Star key={i} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                                            ))}
                                          </div>
                                        </div>

                                        {/* Line 3: Room Type & Add-ons */}
                                        <div className="flex items-center gap-1.5 text-[9.5px] text-slate-500 font-normal">
                                          <span className="text-slate-700 font-medium">
                                            {stay.roomType || "Deluxe AC Room"}
                                          </span>
                                          <span className="text-slate-300">·</span>
                                          <span>{totalRooms} Room(s) ({numPax} Guests)</span>
                                          {addOnsList.length > 0 && (
                                            <>
                                              <span className="text-slate-300">·</span>
                                              <span className="text-purple-700 font-medium">
                                                {addOnsList.map((a) => (typeof a === "string" ? a : a.name)).join(", ")}
                                              </span>
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    {/* Right Column: Pinkish Meal Plan Pill (#A34B68 Accent tone) */}
                                    <div className="flex items-center justify-end flex-shrink-0 text-right pl-2">
                                      <span
                                        style={{ backgroundColor: "#FBF6F6", color: "#A34B68" }}
                                        className="px-2.5 py-1 rounded-md text-[10.5px] font-bold border-0"
                                      >
                                        {planDesc.badge || stay.mealPlan || "EP"}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </section>
                  )}
                </>
              );
            })()}

            {/* Day-by-Day Tour Itinerary Timeline */}
            {quickQuote.itinerary && quickQuote.itinerary.length > 0 && (
              <section className="bg-white rounded-3xl print:rounded-2xl border border-slate-200/90 hover:border-indigo-400/80 p-6 sm:p-7 print:p-4 shadow-xs transition-all space-y-5 print:space-y-3.5 print-itinerary-section">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black shadow-xs flex-shrink-0">
                      <Compass className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-[17px] font-black text-slate-900 pdf-section-heading">Day-by-Day Tour Itinerary</h2>
                        <span className="text-[10.5px] font-black text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                          {quickQuote.itinerary.length} Days Planned
                        </span>
                      </div>
                      <p className="text-[11.5px] text-slate-500 font-semibold">Curated sightseeing route, transfer schedule &amp; meal plan</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const areAllOpen = openPreviewDays.size === quickQuote.itinerary.length;
                      if (areAllOpen) {
                        setOpenPreviewDays(new Set());
                      } else {
                        setOpenPreviewDays(new Set(quickQuote.itinerary.map((_, i) => i)));
                      }
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11.5px] font-black transition-all shadow-2xs self-start sm:self-auto active:scale-95"
                  >
                    <ChevronsUpDown className="w-3.5 h-3.5 text-indigo-600" />
                    <span>
                      {openPreviewDays.size === quickQuote.itinerary.length ? "Collapse All" : "Expand All"}
                    </span>
                  </button>
                </div>

                {/* ── Option 1: Vertical Connected Travel Timeline Stream ── */}
                <div className="relative pl-3 sm:pl-4 print:pl-2">
                  {/* Continuous Vertical Timeline Line */}
                  <div className="absolute left-[26px] sm:left-[30px] print:left-[22px] top-6 bottom-6 w-[2.5px] bg-gradient-to-b from-pink-400 via-rose-300 to-pink-400/30 print:bg-pink-300 pointer-events-none z-0" />

                  <div className="space-y-6 print:space-y-4 relative z-10">
                    {quickQuote.itinerary.map((dayItem, idx) => {
                      const isOpen = openPreviewDays.has(idx);
                      const matchingStay = getStayForDay(idx, activeStays);
                      const mealInfo = getMealsFromStay(matchingStay, idx, quickQuote.itinerary.length);
                      const cityLeg = dayItem.city || matchingStay?.cityName || quickQuote.tripDetails?.destination;
                      const meals = dayItem.meals || mealInfo.meals || { breakfast: false, lunch: false, dinner: false };
                      const hasAnyMeal = Boolean(meals.breakfast || meals.lunch || meals.dinner);
                      const isLast = idx === quickQuote.itinerary.length - 1;

                      return (
                        <div
                          key={idx}
                          className="itinerary-timeline-node group relative flex items-start gap-3.5 sm:gap-4 print:gap-3"
                        >
                          {/* Circular Timeline Node Marker */}
                          <div className="flex flex-col items-center flex-shrink-0 pt-0.5">
                            <div className="w-10 h-10 sm:w-11 sm:h-11 print:w-9 print:h-9 rounded-full bg-gradient-to-br from-pink-600 via-rose-600 to-pink-700 text-white flex flex-col items-center justify-center shadow-sm ring-4 ring-white print:ring-2 print:ring-white z-10">
                              <span className="font-mono font-black text-[13px] sm:text-[14px] print:text-[11.5px] leading-none text-white">
                                {String(dayItem.day || idx + 1).padStart(2, "0")}
                              </span>
                              <span className="text-[6.5px] print:text-[5.5px] font-black tracking-widest text-pink-200 uppercase mt-0.5">
                                DAY
                              </span>
                            </div>
                          </div>

                          {/* Day Content Area (Clean Borderless Timeline Entry) */}
                          <div className="itinerary-card flex-1 min-w-0 pt-1 pb-1">
                            {/* Header: Title + Meal Plan Pill + Chevron */}
                            <div
                              onClick={() => {
                                setOpenPreviewDays((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(idx)) next.delete(idx);
                                  else next.add(idx);
                                  return next;
                                });
                              }}
                              className="itinerary-card-header flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer select-none pb-1.5"
                            >
                              <div className="space-y-0.5 min-w-0 flex-1">
                                <h3 className="text-[15px] sm:text-[16px] print:text-[13.5px] font-bold text-slate-900 group-hover:text-rose-600 transition-colors leading-snug">
                                  {dayItem.title || `Day ${idx + 1} Sightseeing & Experience`}
                                </h3>
                                {cityLeg && (
                                  <p className="text-[11px] print:text-[9.5px] font-medium text-slate-500 flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-rose-500 inline flex-shrink-0" />
                                    <span>{cityLeg}</span>
                                  </p>
                                )}
                              </div>

                              {/* Right: Meal Plan Pill & Chevron */}
                              <div className="flex items-center gap-2 flex-shrink-0 self-start sm:self-center">
                                {mealInfo.mealPlan && !(idx === 0 && (mealInfo.mealPlan === "CP" || mealInfo.mealPlan === "EP")) && (
                                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-950 border border-emerald-200/60 font-bold text-[9.5px] print:text-[8.5px] flex items-center gap-1 shadow-2xs">
                                    <Utensils className="w-2.5 h-2.5 text-emerald-600 flex-shrink-0" />
                                    <span>{mealInfo.planDesc?.badge || `${mealInfo.mealPlan} Plan`}</span>
                                  </span>
                                )}

                                <div
                                  className={`p-1.5 rounded-lg border border-slate-200 transition-all print:hidden ${
                                    isOpen
                                      ? "bg-rose-600 text-white border-rose-600 shadow-2xs"
                                      : "bg-white text-slate-500 hover:bg-slate-100"
                                  }`}
                                >
                                  {isOpen ? (
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Body: Narrative Sightseeing & Inclusions */}
                            <div className={`itinerary-card-body pt-1 space-y-2.5 print:space-y-1.5 ${isOpen ? "block" : "hidden print:block"}`}>
                              {dayItem.description && (
                                <div className="text-[13px] print:text-[10.5px] print:leading-snug text-slate-700 leading-relaxed font-normal itinerary-rich-content [&_p]:mb-1.5 print:[&_p]:mb-1 [&_ul]:list-disc [&_ul]:pl-5 print:[&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-5 print:[&_ol]:pl-4 [&_strong]:font-bold [&_b]:font-bold">
                                  <div dangerouslySetInnerHTML={{ __html: dayItem.description }} />
                                </div>
                              )}

                              {/* Planned Highlights & Activities Tags */}
                              {dayItem.activities && dayItem.activities.length > 0 && (
                                <div className="pt-1 flex flex-wrap items-center gap-1.5">
                                  {dayItem.activities.map((act, aIdx) => (
                                    <span
                                      key={aIdx}
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-50 text-slate-700 text-[10.5px] print:text-[9px] font-medium border border-slate-200/80"
                                    >
                                      <span className="text-[11px]">{getActivityIcon(act)}</span>
                                      <span>{act}</span>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            )}

            {/* Package Inclusions (Clean Full-Width Showcase) */}
            {inclusions && inclusions.length > 0 && (
              <section className="bg-white rounded-3xl print:rounded-2xl border-0 p-6 sm:p-7 print:p-4 shadow-xs space-y-4 avoid-break break-inside-avoid">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5 text-emerald-900">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    </div>
                    <div>
                      <h3 className="text-[17px] font-black text-slate-900 pdf-section-heading inclusions-section-title">Package Inclusions</h3>
                      <p className="text-[11.5px] text-slate-500 font-semibold">Everything covered in your holiday package</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 pt-2">
                  {inclusions.map((inc, i) => (
                    <div key={i} className="flex items-start gap-2.5 py-0.5 text-[13px] print:text-[11px] text-slate-800 font-medium leading-normal">
                      <div className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-emerald-600" />
                      </div>
                      <span className="leading-snug flex-1">{inc}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Travel Guidelines & Important Advisory (Interactive Unified Accordion Layout) */}
            {((resolvedInstructions && resolvedInstructions.length > 0) || (exclusions && exclusions.length > 0)) && (() => {
              const hasExclusions = Boolean(exclusions && exclusions.length > 0);
              const totalPoliciesCount = (hasExclusions ? 1 : 0) + (resolvedInstructions?.length || 0);
              const areAllPoliciesOpen = openPolicies.size >= totalPoliciesCount;

              return (
                <section className="trip-guidelines-section bg-white rounded-3xl print:rounded-2xl border-0 p-6 sm:p-7 print:p-4 shadow-xs transition-all space-y-5 print:space-y-3 print:overflow-visible">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-600 via-rose-600 to-pink-700 text-white flex items-center justify-center font-black shadow-xs flex-shrink-0">
                        <ShieldCheck className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-[17px] font-black text-slate-900 pdf-section-heading">Trip Guidelines &amp; Important Advisory</h2>
                          <span className="text-[10px] font-bold text-pink-700 bg-pink-50 px-2.5 py-0.5 rounded-full border-0">
                            Important
                          </span>
                        </div>
                        <p className="text-[11.5px] text-slate-500 font-semibold">Exclusions, essential check-in policies, ID verifications &amp; transport rules</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (areAllPoliciesOpen) {
                          setOpenPolicies(new Set());
                        } else {
                          const all = new Set();
                          if (hasExclusions) all.add("exclusions");
                          (resolvedInstructions || []).forEach((_, i) => all.add(i));
                          setOpenPolicies(all);
                        }
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border-0 text-[11.5px] font-bold transition-all shadow-2xs self-start sm:self-auto active:scale-95"
                    >
                      <ChevronsUpDown className="w-3.5 h-3.5 text-rose-600" />
                      <span>
                        {areAllPoliciesOpen ? "Collapse All Policies" : "Expand All Policies"}
                      </span>
                    </button>
                  </div>

                  {(() => {
                    const allItems = [];
                    if (hasExclusions) {
                      allItems.push({ type: "exclusions", data: exclusions });
                    }
                    (resolvedInstructions || []).forEach((inst, idx) => {
                      allItems.push({ type: "policy", data: inst, originalIndex: idx });
                    });

                    const renderPolicyCard = (inst, i, itemNumber) => {
                      const isHtml = typeof inst === "string" && (inst.includes("<p>") || inst.includes("<ul>") || inst.includes("<ol>") || inst.includes("<li>") || inst.includes("<div"));
                      const isOpen = openPolicies.has(i);
                      const titleMatch = typeof inst === "string" && (inst.match(/<strong>([^<]+)<\/strong>/i) || inst.match(/•\s*([^:\n]+):/));
                      const sectionTitle = titleMatch && titleMatch[1] ? titleMatch[1].replace(/^[🏨🪪🚗🧳💳📌\s]+/, "").trim() : `Advisory Policy Section ${i + 1}`;

                      return (
                        <div
                          key={i}
                          className={`trip-guidelines-card rounded-xl border-0 transition-all duration-200 overflow-hidden print:overflow-visible print:w-full print:mb-2 print:break-inside-avoid avoid-break ${
                            isOpen
                              ? "bg-slate-50/70 shadow-2xs"
                              : "bg-slate-50/40 hover:bg-slate-50/70"
                          }`}
                        >
                          {/* Policy Accordion Header */}
                          <div
                            onClick={() => {
                              setOpenPolicies((prev) => {
                                const next = new Set(prev);
                                if (next.has(i)) next.delete(i);
                                else next.add(i);
                                return next;
                              });
                            }}
                            className="accordion-header p-3 sm:p-3.5 print:p-2 print:py-1.5 flex items-center justify-between gap-3 cursor-pointer select-none border-0"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-6 h-6 rounded-lg bg-pink-50 text-pink-700 font-mono font-bold text-[11px] flex items-center justify-center flex-shrink-0">
                                {itemNumber}
                              </span>
                              <span className="text-[13px] print:text-[11.5px] font-bold text-slate-900 tracking-tight truncate print:overflow-visible print:whitespace-normal break-words">
                                {sectionTitle}
                              </span>
                            </div>

                            <div
                              className={`p-1 rounded-lg border-0 transition-all flex-shrink-0 print:hidden ${
                                isOpen
                                  ? "bg-rose-600 text-white shadow-2xs"
                                  : "bg-white text-slate-400"
                              }`}
                            >
                              {isOpen ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </div>
                          </div>

                          {/* Collapsible Policy Content (100% Expanded in Print) */}
                          <div className={`p-3.5 sm:p-4 pt-0 print:p-2 print:pt-0.5 border-0 text-[12.5px] print:text-[10px] print:leading-snug text-slate-700 leading-relaxed font-normal print:animate-none ${isOpen ? "block" : "hidden print:block"}`}>
                            {isHtml ? (
                              <div
                                className="prose prose-sm max-w-none text-slate-700 leading-relaxed print:leading-snug font-normal break-words [&>ul]:list-disc [&>ul]:pl-5 print:[&>ul]:pl-4 [&>ol]:list-decimal [&>ol]:pl-5 print:[&>ol]:pl-4 [&>ul>li]:break-inside-avoid print:[&>ul>li]:mb-0.5 print:[&>ol>li]:mb-0.5 print:[&>ul>li]:text-[10px] print:[&>ol>li]:text-[10px] [&>ul>li>ul]:list-circle [&>ul>li>ul]:pl-5 [&>p]:mb-1 print:[&>p]:mb-0.5 [&>ul]:mb-1.5 print:[&>ul]:mb-0.5 [&>ol]:mb-1.5 print:[&_strong]:font-bold [&_b]:font-bold"
                                dangerouslySetInnerHTML={{ __html: inst }}
                              />
                            ) : (
                              <div className="whitespace-pre-wrap leading-relaxed print:leading-snug break-words">
                                {inst}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    };

                    const renderItem = (item, sequenceNumber) => {
                      if (item.type === "exclusions") {
                        return (
                          <div
                            key="exclusions"
                            className={`trip-guidelines-card rounded-xl border-0 transition-all duration-200 overflow-hidden print:overflow-visible print:w-full print:mb-2 print:break-inside-avoid avoid-break ${
                              openPolicies.has("exclusions")
                                ? "bg-slate-50/70 shadow-2xs"
                                : "bg-slate-50/40 hover:bg-slate-50/70"
                            }`}
                          >
                            {/* Policy Accordion Header */}
                            <div
                              onClick={() => {
                                setOpenPolicies((prev) => {
                                  const next = new Set(prev);
                                  if (next.has("exclusions")) next.delete("exclusions");
                                  else next.add("exclusions");
                                  return next;
                                });
                              }}
                              className="accordion-header p-3 sm:p-3.5 print:p-2 print:py-1.5 flex items-center justify-between gap-3 cursor-pointer select-none border-0"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-6 h-6 rounded-lg bg-rose-50 text-rose-700 font-mono font-bold text-[11px] flex items-center justify-center flex-shrink-0">
                                  {sequenceNumber}
                                </span>
                                <span className="text-[13px] print:text-[11.5px] font-bold text-slate-900 tracking-tight truncate print:overflow-visible print:whitespace-normal break-words">
                                  Package Exclusions &amp; Operational Restrictions
                                </span>
                              </div>

                              <div
                                className={`p-1 rounded-lg border-0 transition-all flex-shrink-0 print:hidden ${
                                  openPolicies.has("exclusions")
                                    ? "bg-rose-600 text-white shadow-2xs"
                                    : "bg-white text-slate-400"
                                }`}
                              >
                                {openPolicies.has("exclusions") ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </div>
                            </div>

                            {/* Collapsible Policy Content (100% Expanded in Print) */}
                            <div className={`p-3.5 sm:p-4 pt-0 print:p-2 print:pt-0.5 border-0 text-[12.5px] print:text-[10px] print:leading-snug text-slate-700 leading-relaxed font-normal print:animate-none ${openPolicies.has("exclusions") ? "block" : "hidden print:block"}`}>
                              <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-1 gap-x-5 gap-y-1.5 pt-1.5 print:pt-1">
                                {exclusions.map((exc, i) => (
                                  <div key={i} className="flex items-start gap-2 py-0.5 text-slate-800 break-words text-[12.5px] print:text-[10px] leading-snug">
                                    <span className="w-3.5 h-3.5 rounded-full bg-rose-50 text-rose-600 font-bold text-[8.5px] flex items-center justify-center flex-shrink-0 mt-0.5">
                                      ✕
                                    </span>
                                    <span className="leading-snug break-words flex-1">{exc}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      return renderPolicyCard(item.data, item.originalIndex, sequenceNumber);
                    };

                    return (
                      <div className="space-y-3.5 print:space-y-2.5 print:grid print:grid-cols-2 print:gap-3 print:overflow-visible">
                        {allItems.map((item, idx) => {
                          const sequenceNumber = idx + 1;
                          return renderItem(item, sequenceNumber);
                        })}
                      </div>
                    );
                  })()}
                </section>
              );
            })()}

            {/* ── 🌟 Dedicated Travel Specialist Profile Card ── */}
            <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white rounded-3xl p-6 sm:p-7 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 text-white font-black text-[16px] flex items-center justify-center shadow-md">
                    {agentName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-[17px] font-bold text-white leading-tight">{agentName}</h3>
                      {createdBy?.role && !createdBy.role.toLowerCase().includes("superuser") && (
                        <span className="text-[10px] font-black uppercase text-amber-300 bg-amber-400/20 px-2 py-0.5 rounded border border-amber-400/30 print:hidden">
                          {createdBy.role}
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-slate-300 mt-0.5">
                      Your Dedicated Honeymoon &amp; Custom Tour Manager • Plan My Honeymoon
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <a
                    href={`https://api.whatsapp.com/send?phone=${encodeURIComponent(agentPhone)}&text=Hi%20Plan%20My%20Honeymoon,%20I%20am%20reviewing%20my%20proposal%20${quickQuote.quickQuoteCode}%20for%20${encodeURIComponent(tripDetails?.title || "Custom Tour")}.%20Please%20connect%20with%20me.`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[12px] font-bold transition-all shadow-xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                  </a>
                  <a
                    href={`tel:${agentPhone}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[12px] font-bold transition-all border border-white/20"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call {agentPhone}
                  </a>
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Pricing & Acceptance Sidebar (4 cols - Screen Only, Hidden in Print) */}
          <div className="lg:col-span-4 sticky top-20 space-y-5 print:hidden">
            <div className="bg-white rounded-3xl border-2 border-rose-200/90 p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-[11px] font-black uppercase tracking-widest text-rose-700 flex items-center gap-1">
                  <Award className="w-4 h-4 text-rose-500" /> Formal Commercial Proposal
                </span>
                <span className="text-[10.5px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  All Taxes Incl.
                </span>
              </div>

              {/* Price Highlight Box */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 text-white space-y-3 shadow-lg">
                {discountAmount > 0 && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <span className="text-[12.5px] text-slate-400 font-semibold line-through font-mono">
                        ₹{originalPrice.toLocaleString("en-IN")}
                      </span>
                      <span className="text-[11px] font-black px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        SAVE ₹{discountAmount.toLocaleString("en-IN")} ({discountPercent}% OFF{pricing?.discountReason ? ` • ${pricing.discountReason}` : ""})
                      </span>
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-black uppercase tracking-widest text-amber-400">Total Net Package Price</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      includeGst
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-slate-800 text-slate-400 border border-slate-700"
                    }`}>
                      {includeGst ? "Includes 5% GST" : "Excludes 5% GST"}
                    </span>
                  </div>
                  <p className="text-[32px] font-black text-white leading-tight font-mono tracking-tight mt-0.5">
                    ₹{finalPrice.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/10 text-[11px]">
                  <div className="bg-white/5 rounded-xl p-2.5">
                    <p className="text-slate-400 font-bold text-[10px]">Per Couple (2 Adults)</p>
                    <p className="font-black text-[14px] text-white">₹{perCouple.toLocaleString("en-IN")}</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-2.5">
                    <p className="text-slate-400 font-bold text-[10px]">Per Adult ({numPax} {numPax === 1 ? "Pax" : "Pax"})</p>
                    <p className="font-black text-[14px] text-white">₹{perPerson.toLocaleString("en-IN")}</p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/10 space-y-1.5 text-[11.5px]">
                  <div className="flex items-center justify-between text-amber-200">
                    <span>Booking Advance Token ({advancePct}%):</span>
                    <span className="font-black text-[13.5px] font-mono text-amber-300">₹{advancePayment.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-300 text-[11px]">
                    <span>Balance at Check-in:</span>
                    <span className="font-bold text-white font-mono">₹{balancePayment.toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                {quickQuote.status === "accepted" ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
                    <div className="flex items-center justify-center gap-1.5 text-emerald-800 font-black text-[14px]">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span>Proposal Accepted!</span>
                    </div>
                    <p className="text-[11.5px] text-emerald-700 font-medium">
                      Our operations team is finalizing your hotel vouchers.
                    </p>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-700 text-white font-bold text-[11.5px] hover:bg-emerald-800 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Booking Slip
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAcceptModalOpen(true)}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-700 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-black text-[14px] shadow-lg shadow-rose-500/25 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Accept Proposal Online</span>
                  </button>
                )}

                {/* WhatsApp Connect */}
                <a
                  href={`https://api.whatsapp.com/send?phone=${encodeURIComponent(agentPhone)}&text=Hi%20Plan%20My%20Honeymoon,%20I%20am%20reviewing%20my%20proposal%20${quickQuote.quickQuoteCode}%20for%20${encodeURIComponent(tripDetails?.title || "Custom Tour")}.%20Please%20connect%20with%20me.`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 rounded-2xl border border-emerald-300 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 font-bold text-[13px] transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-600" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              {/* Verified Trust Badges */}
              <div className="pt-2 border-t border-slate-100 space-y-2 text-[11.5px] text-slate-500 font-semibold">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  <span>100% Price Lock &amp; Confirmed Stays</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-500" />
                  <span>24x7 Dedicated On-Trip Chauffeur &amp; Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>
              </td>
            </tr>
          </tbody>
          <tfoot className="hidden print:table-footer-group">
            <tr>
              <td className="h-[14mm] p-0 border-0" />
            </tr>
          </tfoot>
        </table>
      </main>

      {/* ── 📱 Mobile & Tablet Sticky Bottom Action Bar (Screen Only - Replaces 4-col Sidebar on < lg screens) ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 px-3.5 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between shadow-2xl print:hidden safe-area-pb">
        <div>
          <p className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400">Total Price</p>
          <p className="text-[17px] sm:text-[19px] font-black text-slate-900 font-mono leading-none">
            ₹{finalPrice.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={`https://api.whatsapp.com/send?phone=${encodeURIComponent(agentPhone)}&text=Hi%20Plan%20My%20Honeymoon,%20I%20am%20reviewing%20my%20proposal%20${quickQuote.quickQuoteCode}.`}
            target="_blank"
            rel="noreferrer"
            className="p-2 sm:p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
            title="WhatsApp Specialist"
          >
            <MessageSquare className="w-4 h-4" />
          </a>

          {quickQuote.status === "accepted" ? (
            <div className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 font-bold text-[12px] border border-emerald-300">
              Accepted ✓
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAcceptModalOpen(true)}
              className="px-3.5 sm:px-5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-black text-[12px] sm:text-[12.5px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Accept Proposal
            </button>
          )}
        </div>
      </div>

      {/* ── Client Accept Modal (Clamped for Mobile Screen & Keyboard) ── */}
      {acceptModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
          <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-md" onClick={() => setAcceptModalOpen(false)} />
          <div className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90dvh] overflow-y-auto border border-slate-200 p-4 sm:p-6 space-y-4 sm:space-y-5 animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-[16px] sm:text-[17px] font-black text-slate-900">Accept Travel Proposal</h3>
                  <p className="text-[11px] sm:text-[11.5px] text-slate-500">Ref: {quickQuote.quickQuoteCode}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAcceptModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {acceptedSuccess ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
                  <Check className="w-7 h-7" />
                </div>
                <h4 className="text-[18px] font-black text-slate-900">Proposal Confirmed!</h4>
                <p className="text-[13px] text-slate-500 max-w-sm mx-auto">
                  Thank you, <span className="font-bold text-slate-800">{client?.name}</span>! Your proposal has been accepted. Our travel manager ({agentName}) will connect with you on WhatsApp ({client?.phone}) with your confirmed booking voucher.
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPdfFormatModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white font-bold text-[12.5px] hover:bg-emerald-800"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Booking Slip
                  </button>
                  <button
                    type="button"
                    onClick={() => setAcceptModalOpen(false)}
                    className="px-5 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-[12.5px] hover:bg-slate-200"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-[12.5px]">
                  <p className="font-bold text-slate-800">{tripDetails?.title}</p>
                  <p className="text-slate-500">Total Price: <span className="font-bold text-slate-900">₹{finalPrice.toLocaleString("en-IN")}</span> (All Inclusive)</p>
                  <p className="text-slate-500">Advance Token ({advancePct}%): <span className="font-bold text-amber-700">₹{advancePayment.toLocaleString("en-IN")}</span></p>
                </div>

                <div>
                  <label className="block text-[12px] font-bold text-slate-700 mb-1.5">
                    Special Requests / Room Preferences (Optional)
                  </label>
                  <textarea
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    rows={3}
                    placeholder="e.g. King bed preferred, early morning airport pickup..."
                    className="w-full p-3 rounded-xl border border-slate-200 text-[12.5px] focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAcceptQuote}
                  disabled={accepting}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-rose-600 via-rose-700 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white font-black text-[13.5px] shadow-lg shadow-rose-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {accepting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Confirm &amp; Accept Proposal</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── PDF Format Selector Modal (Compressed vs Original) ── */}
      {pdfFormatModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 print:hidden animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200/80 space-y-5 animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200/70 flex items-center justify-center shadow-xs">
                  <Printer className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[16px] font-black text-slate-900 tracking-tight">Save Proposal as PDF</h3>
                  <p className="text-[12px] font-medium text-slate-500">Choose your preferred PDF format</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPdfFormatModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Format Selection Cards */}
            <div className="grid grid-cols-1 gap-3">
              {/* Option 1: Compressed Version */}
              <button
                type="button"
                disabled={isPreparingPdf}
                onClick={() => handleExportPdf("compressed")}
                className="w-full p-4 rounded-2xl border-2 border-slate-200 hover:border-pink-500 hover:bg-pink-50/20 active:scale-[0.99] transition-all text-left flex items-start justify-between group shadow-xs hover:shadow-md cursor-pointer disabled:opacity-75"
              >
                <div className="space-y-1.5 pr-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[14px] font-black text-slate-900 group-hover:text-pink-600 transition-colors flex items-center gap-1.5">
                      {isPreparingPdf && pdfMode === "compressed" ? (
                        <Loader2 className="w-3.5 h-3.5 text-pink-600 animate-spin" />
                      ) : (
                        <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      )}
                      Compressed Version PDF
                    </span>
                    <span className="text-[10px] font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/80">
                      Recommended for WhatsApp
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-500 leading-snug">
                    {isPreparingPdf && pdfMode === "compressed"
                      ? "Optimizing and compressing images for mobile..."
                      : "Lightweight PDF with compressed imagery (~1 - 2 MB). Perfect for instant WhatsApp and mobile sharing."}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-[11px] font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                    ~1 - 2 MB
                  </span>
                  <span className="text-[10px] font-bold text-pink-600 group-hover:underline">
                    {isPreparingPdf && pdfMode === "compressed" ? "Preparing..." : "Fast & Lean →"}
                  </span>
                </div>
              </button>

              {/* Option 2: Original Version */}
              <button
                type="button"
                onClick={() => handleExportPdf("original")}
                className="w-full p-4 rounded-2xl border-2 border-slate-200 hover:border-slate-800 hover:bg-slate-50/80 active:scale-[0.99] transition-all text-left flex items-start justify-between group shadow-xs hover:shadow-md cursor-pointer"
              >
                <div className="space-y-1.5 pr-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[14px] font-black text-slate-900 group-hover:text-slate-900 transition-colors flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-700" />
                      Original Form PDF
                    </span>
                    <span className="text-[10px] font-black text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                      High Resolution
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-500 leading-snug">
                    Full uncompressed high-DPI imagery, luxury portfolio formatting with complete detailed multi-page brochure layout.
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                  <span className="text-[11px] font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                    ~4 - 8 MB
                  </span>
                  <span className="text-[10px] font-bold text-slate-600 group-hover:underline">
                    Full Detail →
                  </span>
                </div>
              </button>
            </div>

            {/* Footer / Cancel */}
            <div className="pt-2 flex items-center justify-between border-t border-slate-100 text-[12px]">
              <span className="text-slate-400 text-[11px]">
                Tip: Choose &apos;Save as PDF&apos; in destination
              </span>
              <button
                type="button"
                onClick={() => setPdfFormatModalOpen(false)}
                className="px-4 py-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 font-bold transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;0,900;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        @media print {
          @page {
            size: A4 portrait;
            margin: 0 !important;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #0f172a !important;
            font-size: 10pt !important;
            font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* ── 🌹 Romantic Serif: Elegant Destination Headings, Guest Name, Destination, Section Headings ── */
          .font-serif,
          .pdf-romantic-serif,
          .pdf-guest-name,
          .pdf-destination-heading,
          .pdf-section-heading,
          .showcase-title-card h2,
          .print-itinerary-section h2,
          .inclusions-section-title,
          .trip-guidelines-section h2,
          .welcome-letter-title,
          .pdf-cover-page h1,
          .pdf-cover-page h2,
          h1.pdf-destination-heading,
          h2.pdf-guest-name,
          h2.pdf-section-heading {
            font-family: 'Playfair Display', 'Cormorant Garamond', 'Georgia', 'Baskerville', serif !important;
          }

          /* ── 🌸 PDF First Page Title Pink Accent ── */
          .pdf-cover-page h1,
          .pdf-cover-page .pdf-cover-title {
            color: #f472b6 !important;
          }

          /* ── 🏨 PDF Hotel Accommodation: 1px bottom border only, remove top, left, right ── */
          .hotel-option-group .hotel-card-list {
            background-color: #ffffff !important;
            border: none !important;
            border-top: none !important;
            border-left: none !important;
            border-right: none !important;
            border-bottom: none !important;
            box-shadow: none !important;
            border-radius: 12px !important;
            overflow: hidden !important;
          }
          .hotel-option-group .hotel-card {
            border: none !important;
            border-top: none !important;
            border-left: none !important;
            border-right: none !important;
            border-bottom: 1px solid #e2e8f0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background-color: #ffffff !important;
            padding: 9px 10px !important;
          }

          /* ── 🗺️ PDF Day-by-Day Itinerary: Day ke andar ke content ka border remove ── */
          .itinerary-card-body,
          .itinerary-card-body * {
            border: none !important;
          }
          .itinerary-card-header {
            border-bottom: none !important;
          }
          .hotel-card,
          .hotel-card *,
          .hotel-option-group,
          .hotel-option-group *,
          .itinerary-card,
          .itinerary-card *,
          .trip-guidelines-section,
          .trip-guidelines-section *,
          .trip-guidelines-card,
          .trip-guidelines-card *,
          .inclusions-grid,
          .inclusions-grid *,
          .date-pill,
          .date-badge,
          .pdf-modern-sans {
            font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
          }
          header,
          .print\\:hidden,
          .mobile-bar,
          .fixed,
          button,
          .no-print {
            display: none !important;
          }
          .print\\:flex {
            display: flex !important;
          }
          .print\\:block {
            display: block !important;
          }
          .pdf-cover-page {
            page-break-after: always !important;
            break-after: page !important;
            page-break-before: avoid !important;
            break-before: avoid !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            width: 210mm !important;
            min-width: 210mm !important;
            max-width: 210mm !important;
            min-height: 297mm !important;
            height: 297mm !important;
            max-height: 297mm !important;
            margin: 0 !important;
            padding: 8mm 18mm 14mm !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
            box-sizing: border-box !important;
            position: relative !important;
            overflow: hidden !important;
          }
          .pdf-cover-page > div:first-child,
          .pdf-cover-page > div:first-child img {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
          }
          main {
            padding: 0 !important;
            margin: 0 auto !important;
            box-sizing: border-box !important;
            width: 100% !important;
            max-width: 210mm !important;
          }
          .print-page-table {
            display: table !important;
            width: 100% !important;
            border-collapse: collapse !important;
          }
          .print-page-table thead {
            display: table-header-group !important;
          }
          .print-page-table tfoot {
            display: table-footer-group !important;
          }
          .print-page-table tbody {
            display: table-row-group !important;
          }
          section {
            break-inside: auto !important;
            page-break-inside: auto !important;
          }
          h1, h2, h3, .section-header, .accordion-header {
            break-after: avoid !important;
            page-break-after: avoid !important;
          }
          p, li {
            orphans: 2;
            widows: 2;
          }
          .trip-guidelines-section {
            break-inside: auto !important;
            page-break-inside: auto !important;
            overflow: visible !important;
            border: none !important;
            box-shadow: none !important;
          }
          .trip-guidelines-section > div:first-child {
            break-after: avoid !important;
            page-break-after: avoid !important;
          }
          .trip-guidelines-card {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            display: block !important;
            width: 100% !important;
            margin-bottom: 8px !important;
            overflow: visible !important;
            border: none !important;
            box-shadow: none !important;
            background-color: transparent !important;
          }
          .trip-guidelines-card .accordion-header {
            break-after: avoid !important;
            page-break-after: avoid !important;
            border: none !important;
          }
          .showcase-title-card {
            break-after: avoid !important;
            page-break-after: avoid !important;
          }
          .hotel-option-group {
            break-inside: auto !important;
            page-break-inside: auto !important;
          }
          .option-tier-header {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            break-after: avoid !important;
            page-break-after: avoid !important;
          }
          .minimal-stay-row {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          .comparison-deck-card {
            break-inside: auto !important;
            page-break-inside: auto !important;
          }
          .comparison-deck-card tr {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          .hotel-card,
          .avoid-break,
          .break-inside-avoid {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          /* ── 🗺️ PDF Day-by-Day Itinerary: Option 1 Connected Timeline ── */
          .itinerary-timeline-node {
            break-inside: auto !important;
            page-break-inside: auto !important;
            display: flex !important;
            width: 100% !important;
          }
          .itinerary-card {
            break-inside: auto !important;
            page-break-inside: auto !important;
            border: none !important;
            box-shadow: none !important;
            background-color: transparent !important;
            display: block !important;
          }
          .itinerary-card-header {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            break-after: avoid !important;
            page-break-after: avoid !important;
            border: none !important;
          }
          .itinerary-card-body {
            break-inside: auto !important;
            page-break-inside: auto !important;
            border: none !important;
          }
          .itinerary-card-body .itinerary-rich-content {
            break-inside: auto !important;
            page-break-inside: auto !important;
          }
          .itinerary-card-body li {
            break-inside: auto !important;
            page-break-inside: auto !important;
          }
          /* ── 🗺️ PDF Day-by-Day Itinerary: Natural Continuous Page Flow ── */
          .accommodation-section,
          .showcase-title-card,
          .hotel-option-group {
            break-inside: auto !important;
            page-break-inside: auto !important;
          }
          .print-itinerary-section {
            page-break-before: auto !important;
            break-before: auto !important;
            break-inside: auto !important;
            page-break-inside: auto !important;
            overflow: visible !important;
          }
          .trip-guidelines-card {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            display: block !important;
            width: 100% !important;
            margin-bottom: 8px !important;
            overflow: visible !important;
          }
          .trip-guidelines-card .accordion-header {
            break-after: avoid !important;
            page-break-after: avoid !important;
          }
          .trip-guidelines-card li {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
          .trip-guidelines-card * {
            animation: none !important;
            transform: none !important;
            transition: none !important;
          }
          .shadow-xs,
          .shadow-sm,
          .shadow-md,
          .shadow-lg,
          .shadow-xl,
          .shadow-2xl {
            box-shadow: none !important;
          }
          .border {
            border-color: #cbd5e1 !important;
          }
          /* ── 🗜️ COMPRESSED PDF MODE (body.print-compressed) ── */
          body.print-compressed {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          /* Keep Cover Page strictly full single page to prevent image duplicates across pages */
          body.print-compressed .pdf-cover-page {
            width: 210mm !important;
            min-width: 210mm !important;
            max-width: 210mm !important;
            min-height: 297mm !important;
            height: 297mm !important;
            max-height: 297mm !important;
            page-break-before: avoid !important;
            break-before: avoid !important;
            page-break-after: always !important;
            break-after: page !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            overflow: hidden !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
          }
          body.print-compressed .pdf-cover-page > div:first-child,
          body.print-compressed .pdf-cover-page > div:first-child img {
            position: absolute !important;
            inset: 0 !important;
            width: 100% !important;
            height: 100% !important;
            object-fit: cover !important;
          }

          /* Ensure smooth font and raster downsampling in compressed mode */
          body.print-compressed img {
            image-rendering: auto !important;
          }

          .max-w-5xl,
          .max-w-6xl {
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
