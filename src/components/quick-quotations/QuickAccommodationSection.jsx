"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import {
  Building2, Plus, Trash2, MapPin, Search,
  CheckCircle2, AlertCircle, Copy, IndianRupee,
  BedDouble, Utensils, Check, ArrowRight, Zap,
  SlidersHorizontal, Sparkles, Tag, ChevronDown, ChevronUp,
  Gift, X,
} from "lucide-react";
import {
  HOTEL_CATEGORIES,
  getCategoryBadgeClass,
} from "@/components/packages/AccommodationPanel";
import HotelRateFinderDialog, { MEAL_PLANS } from "./HotelRateFinderDialog";

export function calculateSingleStayCost(stay, roomMultiplier = 1) {
  if (!stay) return 0;
  const stayNights = Math.max(1, parseInt(stay.nights, 10) || 1);
  const roomMult = Math.max(1, parseInt(roomMultiplier, 10) || 1);
  const legBase = (stay.hasSplitSeasons && Number(stay.totalCost) > 0)
    ? Number(stay.totalCost)
    : ((Number(stay.pricePerNight) || 0) * stayNights);
  const addOnsCost = (stay.selectedAddOns || []).reduce((sum, item) => {
    return sum + (typeof item === "object" ? (Number(item?.price) || 0) : 0);
  }, 0);
  return (legBase + addOnsCost) * roomMult;
}

export function calculateStaysCost(stays = [], roomMultiplier = 1) {
  if (!Array.isArray(stays) || stays.length === 0) return 0;
  return stays.reduce((sum, s) => sum + calculateSingleStayCost(s, roomMultiplier), 0);
}

function createDefaultStay(cityName = "", nights = 1, category = "None") {
  return {
    cityName: cityName || "",
    nights: Math.max(1, parseInt(nights, 10) || 1),
    hotelId: null,
    hotelName: "",
    category: category || "None",
    roomId: null,
    starRating: 3,
    roomType: "Deluxe AC Room",
    mealPlan: "CP",
    availableMealPlans: ["EP", "CP", "MAP", "AP"],
    pricePerNight: 0,
    notes: "",
    hotelActivities: [],
    selectedAddOns: [],
  };
}

function createDefaultOption(label = "Standard", defaultStays = [], roomMultiplier = 1) {
  const stays = defaultStays.length > 0
    ? defaultStays.map((s) => ({
        ...s,
        features: Array.isArray(s.features) ? [...s.features] : [],
        matchedFeatures: Array.isArray(s.matchedFeatures) ? [...s.matchedFeatures] : [],
        hotelActivities: Array.isArray(s.hotelActivities) ? [...s.hotelActivities] : [],
        selectedAddOns: Array.isArray(s.selectedAddOns)
          ? s.selectedAddOns.map((a) => (typeof a === "object" ? { ...a } : a))
          : [],
      }))
    : [createDefaultStay("", 1, "None")];
  const totalCost = calculateStaysCost(stays, roomMultiplier);
  return {
    label: label || "Standard",
    hotelStays: stays,
    totalPrice: totalCost,
    marginType: "absolute",
    margin: 0,
  };
}

export default function QuickAccommodationSection({
  accommodationOptions: propOptions = [],
  onOptionsChange,
  hotelStays: propStays = [],
  onChange,
  totalNights = 4,
  primaryDestination = "",
  startDate = "",
  totalRooms = 1,
  adults = 2,
  passengers = null,
  onPriceAdjustment,
  activeOptionIndex,
  onActiveOptionChange,
}) {
  const [internalOptIdx, setInternalOptIdx] = useState(0);
  const [openAddOnStayIdx, setOpenAddOnStayIdx] = useState(null);

  const activeOptIdx = activeOptionIndex !== undefined ? activeOptionIndex : internalOptIdx;

  const handleSetActiveOption = useCallback((idx) => {
    setInternalOptIdx(idx);
    if (typeof onActiveOptionChange === "function") {
      onActiveOptionChange(idx);
    }
  }, [onActiveOptionChange]);

  const [dialogState, setDialogState] = useState({
    isOpen: false,
    stayIndex: 0,
    cityName: "",
    category: "None",
    stayNights: 1,
    currentMealPlan: "CP",
  });

  const roomMultiplier = Math.max(1, parseInt(totalRooms, 10) || 1);

  // Options normalization
  const options = useMemo(() => {
    if (Array.isArray(propOptions) && propOptions.length > 0) {
      return propOptions;
    }
    if (Array.isArray(propStays) && propStays.length > 0) {
      return [createDefaultOption("Standard", propStays, roomMultiplier)];
    }
    return [createDefaultOption("Standard", [createDefaultStay(primaryDestination, totalNights, "None")], roomMultiplier)];
  }, [propOptions, propStays, primaryDestination, totalNights, roomMultiplier]);

  const safeOptIdx = Math.min(Math.max(0, activeOptIdx), Math.max(0, options.length - 1));
  const activeOption = options[safeOptIdx] || options[0];
  const currentStays = activeOption.hotelStays && activeOption.hotelStays.length > 0
    ? activeOption.hotelStays
    : [createDefaultStay(primaryDestination, totalNights, "None")];

  // Total allocated nights
  const allocatedNights = useMemo(() => {
    return currentStays.reduce((sum, s) => sum + (Math.max(1, parseInt(s.nights, 10) || 1)), 0);
  }, [currentStays]);

  const nightsProgressPct = Math.min(100, Math.round((allocatedNights / Math.max(1, totalNights)) * 100));

  // Centralized State Update & Emitter
  const updateOptionStays = useCallback((updatedStays, targetOptIdx = safeOptIdx) => {
    const totalCost = calculateStaysCost(updatedStays, roomMultiplier);
    const newOptions = options.map((opt, i) => {
      if (i === targetOptIdx) {
        const mVal = Number(opt.margin) || 0;
        const mType = opt.marginType || "absolute";
        const mAmt = mType === "percentage" ? (totalCost * mVal) / 100 : mVal;

        return {
          ...opt,
          hotelStays: updatedStays,
          totalPrice: totalCost + mAmt,
        };
      }
      return opt;
    });

    if (typeof onOptionsChange === "function") {
      onOptionsChange(newOptions);
    }
    // Only update base stays in parent if editing Option 1 (index 0)
    if (targetOptIdx === 0 && typeof onChange === "function") {
      onChange(updatedStays);
    }
    if (typeof onPriceAdjustment === "function") {
      onPriceAdjustment(totalCost, targetOptIdx);
    }
  }, [options, safeOptIdx, roomMultiplier, onOptionsChange, onChange, onPriceAdjustment]);

  function handleStayChange(idx, field, val) {
    const updated = currentStays.map((s, i) => {
      if (i === idx) {
        const nextStay = { ...s, [field]: val };
        if (field === "pricePerNight" || field === "nights") {
          nextStay.hasSplitSeasons = false;
          nextStay.totalCost = undefined;
          nextStay.rateGroups = [];
        }
        return nextStay;
      }
      return s;
    });
    updateOptionStays(updated);
  }

  function handleOpenFinderDialog(idx) {
    const stay = currentStays[idx];

    let legStartDate = startDate;
    if (startDate && idx > 0) {
      const precedingNights = currentStays
        .slice(0, idx)
        .reduce((sum, s) => sum + (Math.max(1, parseInt(s.nights, 10) || 1)), 0);
      const baseD = new Date(startDate);
      if (!isNaN(baseD.getTime())) {
        const legD = new Date(baseD.getTime() + precedingNights * 86400000);
        legStartDate = legD.toISOString().slice(0, 10);
      }
    }

    setDialogState({
      isOpen: true,
      stayIndex: idx,
      cityName: stay.cityName || primaryDestination,
      category: stay.category || "None",
      stayNights: stay.nights || 1,
      currentMealPlan: stay.mealPlan || "CP",
      legStartDate,
    });
  }

  function handleHotelSelected(selectedData) {
    const idx = dialogState.stayIndex;
    const updated = currentStays.map((s, i) => {
      if (i === idx) {
        return {
          ...s,
          hotelId: selectedData.hotelId,
          hotelName: selectedData.hotelName,
          cityName: selectedData.cityName || s.cityName,
          category: selectedData.category || s.category || "None",
          starRating: selectedData.starRating || s.starRating,
          roomId: selectedData.roomId,
          roomType: selectedData.roomType || s.roomType,
          mealPlan: selectedData.mealPlan || s.mealPlan,
          pricePerNight: selectedData.pricePerNight || s.pricePerNight,
          totalCost: selectedData.totalCost || undefined,
          hasSplitSeasons: selectedData.hasSplitSeasons || false,
          splitSummary: selectedData.splitSummary || "",
          rateGroups: selectedData.rateGroups || [],
          breakdown: selectedData.breakdown || [],
          features: selectedData.features || [],
          matchedFeatures: selectedData.matchedFeatures || [],
          hotelActivities: selectedData.hotelActivities || [],
          selectedAddOns: selectedData.selectedAddOns || [],
          images: selectedData.images || s.images || [],
          hotelImages: selectedData.hotelImages || s.hotelImages || [],
          roomImages: selectedData.roomImages || s.roomImages || [],
        };
      }
      return s;
    });
    updateOptionStays(updated);
  }

  function handleToggleStayAddOn(stayIdx, addOn) {
    const updated = currentStays.map((s, i) => {
      if (i === stayIdx) {
        const current = s.selectedAddOns || [];
        const exists = current.some(
          (item) => (item.name || "").trim().toLowerCase() === (addOn.name || "").trim().toLowerCase()
        );
        const nextAddOns = exists
          ? current.filter((item) => (item.name || "").trim().toLowerCase() !== (addOn.name || "").trim().toLowerCase())
          : [...current, addOn];
        return { ...s, selectedAddOns: nextAddOns };
      }
      return s;
    });
    updateOptionStays(updated);
  }

  function handleSelectAllStayAddOns(stayIdx, activities) {
    const updated = currentStays.map((s, i) => {
      if (i === stayIdx) {
        return { ...s, selectedAddOns: [...(activities || [])] };
      }
      return s;
    });
    updateOptionStays(updated);
  }

  function handleClearAllStayAddOns(stayIdx) {
    const updated = currentStays.map((s, i) => {
      if (i === stayIdx) {
        return { ...s, selectedAddOns: [] };
      }
      return s;
    });
    updateOptionStays(updated);
  }

  function handleMealPlanChange(idx, newPlan) {
    const stay = currentStays[idx];
    const oldPlan = stay.mealPlan || "CP";
    let newRate = Number(stay.pricePerNight) || 0;

    const planDiffMap = {
      EP: -300,
      CP: 0,
      MAP: stay.starRating >= 5 ? 1000 : 700,
      AP: stay.starRating >= 5 ? 1800 : 1400,
    };

    if (newRate > 0) {
      const oldDiff = planDiffMap[oldPlan] !== undefined ? planDiffMap[oldPlan] : 0;
      const newDiff = planDiffMap[newPlan] !== undefined ? planDiffMap[newPlan] : 0;
      newRate = Math.max(0, newRate - oldDiff + newDiff);
    }

    const updated = currentStays.map((s, i) => (i === idx ? { ...s, mealPlan: newPlan, pricePerNight: newRate } : s));
    updateOptionStays(updated);
  }

  function handleApplyMealPlanToAll(targetPlan) {
    const updated = currentStays.map((stay) => {
      const oldPlan = stay.mealPlan || "CP";
      let newRate = Number(stay.pricePerNight) || 0;

      const planDiffMap = {
        EP: -300,
        CP: 0,
        MAP: stay.starRating >= 5 ? 1000 : 700,
        AP: stay.starRating >= 5 ? 1800 : 1400,
      };

      if (newRate > 0) {
        const oldDiff = planDiffMap[oldPlan] !== undefined ? planDiffMap[oldPlan] : 0;
        const newDiff = planDiffMap[targetPlan] !== undefined ? planDiffMap[targetPlan] : 0;
        newRate = Math.max(0, newRate - oldDiff + newDiff);
      }

      return {
        ...stay,
        mealPlan: targetPlan,
        pricePerNight: newRate,
      };
    });

    updateOptionStays(updated);
  }

  function handleAddStay() {
    const remainingNights = Math.max(1, totalNights - allocatedNights);
    const lastCity = currentStays[currentStays.length - 1]?.cityName || primaryDestination;
    const lastCat = currentStays[currentStays.length - 1]?.category || "None";
    const newStay = createDefaultStay(lastCity, remainingNights, lastCat);
    updateOptionStays([...currentStays, newStay]);
  }

  function handleRemoveStay(idx) {
    if (currentStays.length <= 1) return;
    const updated = currentStays.filter((_, i) => i !== idx);
    updateOptionStays(updated);
  }

  function handleAddOption(customLabel = "") {
    const newIdx = options.length;
    const defaultLabels = [
      "Standard Package",
      "Gold Package",
      "Platinum Package",
      "Diamond Package",
      "Luxury Package",
      "Executive Package",
    ];
    const autoLabel = customLabel || defaultLabels[newIdx] || `Option ${newIdx + 1} Package`;
    const newOption = createDefaultOption(autoLabel, currentStays, roomMultiplier);
    const newOptions = [...options, newOption];

    if (typeof onOptionsChange === "function") onOptionsChange(newOptions);
    handleSetActiveOption(newIdx);
    if (typeof onPriceAdjustment === "function") {
      onPriceAdjustment(newOption.totalPrice, newIdx);
    }
  }

  function handleDuplicateOption(idx) {
    const source = options[idx] || options[0];
    const newIdx = options.length;
    const duplicatedStays = (source.hotelStays || currentStays).map((s) => ({
      ...s,
      features: Array.isArray(s.features) ? [...s.features] : [],
      matchedFeatures: Array.isArray(s.matchedFeatures) ? [...s.matchedFeatures] : [],
      hotelActivities: Array.isArray(s.hotelActivities) ? [...s.hotelActivities] : [],
      selectedAddOns: Array.isArray(s.selectedAddOns)
        ? s.selectedAddOns.map((a) => (typeof a === "object" ? { ...a } : a))
        : [],
    }));
    const defaultLabels = [
      "Standard Package",
      "Gold Package",
      "Platinum Package",
      "Diamond Package",
      "Luxury Package",
      "Executive Package",
    ];
    const fallbackLabel = defaultLabels[newIdx] || `Option ${newIdx + 1} Package`;
    const newLabel = source.label ? `${source.label} (Tier ${newIdx + 1})` : fallbackLabel;
    const totalCost = calculateStaysCost(duplicatedStays, roomMultiplier);
    const mVal = Number(source.margin) || 0;
    const mType = source.marginType || "absolute";
    const mAmt = mType === "percentage" ? (totalCost * mVal) / 100 : mVal;

    const newOption = {
      ...source,
      label: newLabel,
      hotelStays: duplicatedStays,
      totalPrice: totalCost + mAmt,
    };
    const newOptions = [...options, newOption];

    if (typeof onOptionsChange === "function") onOptionsChange(newOptions);
    handleSetActiveOption(newIdx);
    if (typeof onPriceAdjustment === "function") {
      onPriceAdjustment(totalCost, newIdx);
    }
  }

  function handleRemoveOption(idx) {
    if (options.length <= 1) return;
    const newOptions = options.filter((_, i) => i !== idx);
    const nextIdx = Math.min(safeOptIdx >= newOptions.length ? newOptions.length - 1 : safeOptIdx, newOptions.length - 1);
    if (typeof onOptionsChange === "function") onOptionsChange(newOptions);
    handleSetActiveOption(nextIdx);
  }

  function handleRenameOption(idx, newLabel) {
    const newOptions = options.map((opt, i) => (i === idx ? { ...opt, label: newLabel } : opt));
    if (typeof onOptionsChange === "function") onOptionsChange(newOptions);
  }

  return (
    <div className="bg-white rounded-3xl border-2 border-slate-200/90 hover:border-amber-400/60 p-5 sm:p-7 shadow-xs transition-all space-y-6 overflow-hidden min-w-0">
      {/* ── 1. Luxury Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 min-w-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-slate-950 flex items-center justify-center font-black shadow-md shadow-amber-500/20 flex-shrink-0">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-[17px] font-black text-slate-900 truncate">
                Accommodation &amp; Hotel Packages
              </h3>
              <span className="text-[10px] font-black text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 flex-shrink-0">
                {allocatedNights} / {totalNights} Nights • {options.length} Package Tier{options.length === 1 ? "" : "s"}
              </span>
            </div>
            <p className="text-[12px] text-slate-400 font-medium truncate">
              Build multi-tier hotel packages (e.g. Gold, Platinum) with rate comparison &amp; meal plans
            </p>
          </div>
        </div>

        {/* Night Allocation Pill & Add Stay Button */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <div
            className={`px-3 py-1.5 rounded-xl text-[11.5px] font-black flex items-center gap-1.5 border shadow-2xs ${
              allocatedNights === totalNights
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-amber-50 text-amber-900 border-amber-200"
            }`}
          >
            {allocatedNights === totalNights ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span>{allocatedNights} / {totalNights} Nights</span>
          </div>

          <button
            type="button"
            onClick={handleAddStay}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-gradient-to-r from-slate-950 to-indigo-950 hover:from-slate-900 hover:to-indigo-900 text-white font-black text-[12px] shadow-sm transition-all hover:scale-105 active:scale-95 border border-indigo-900/50"
          >
            <Plus className="w-3.5 h-3.5 text-amber-400" />
            <span>Add Stay</span>
          </button>
        </div>
      </div>

      {/* Hairline Night Allocation Progress Bar */}
      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60 shadow-inner">
        <div
          className={`h-full transition-all duration-300 rounded-full ${
            allocatedNights === totalNights
              ? "bg-gradient-to-r from-emerald-500 to-teal-500"
              : "bg-gradient-to-r from-amber-500 to-orange-500"
          }`}
          style={{ width: `${nightsProgressPct}%` }}
        />
      </div>

      {/* ── 2. Hotel Package Tiers Segmented Tabs (Gold, Platinum, Custom Package Tiers) ── */}
      <div className="space-y-2 p-3 rounded-2xl bg-gradient-to-r from-slate-50 via-amber-50/20 to-slate-50 border border-slate-200/90 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
            {options.map((opt, idx) => {
              const isAct = idx === safeOptIdx;
              const optStays = opt.hotelStays || [];
              const optCost = calculateStaysCost(optStays, roomMultiplier);

              return (
                <div
                  key={idx}
                  onClick={() => {
                    handleSetActiveOption(idx);
                    const targetStays = options[idx]?.hotelStays || currentStays;
                    if (idx === 0 && typeof onChange === "function") {
                      onChange(targetStays);
                    }
                    if (typeof onPriceAdjustment === "function") {
                      const cost = calculateStaysCost(targetStays, roomMultiplier);
                      onPriceAdjustment(cost, idx);
                    }
                  }}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-[12.5px] cursor-pointer transition-all ${
                    isAct
                      ? "bg-white text-slate-950 font-black shadow-xs border-2 border-amber-400 ring-2 ring-amber-500/20 scale-[1.02]"
                      : "bg-white/60 hover:bg-white text-slate-600 hover:text-slate-900 border border-slate-200 font-bold"
                  }`}
                >
                  <span className={`w-5 h-5 rounded-md text-[10.5px] flex items-center justify-center font-mono font-black flex-shrink-0 ${
                    isAct ? "bg-slate-900 text-amber-400" : "bg-slate-200 text-slate-700"
                  }`}>
                    {idx + 1}
                  </span>

                  <input
                    type="text"
                    value={opt.label || ""}
                    onChange={(e) => handleRenameOption(idx, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    placeholder={idx === 0 ? "Standard" : idx === 1 ? "Deluxe" : idx === 2 ? "Luxury" : `Option ${idx + 1}`}
                    className="bg-transparent focus:bg-amber-50/80 focus:px-1.5 focus:rounded-md focus:outline-none focus:ring-1 focus:ring-amber-400 text-[12.5px] font-black min-w-[90px] max-w-[170px] text-slate-900 placeholder:text-slate-400 transition-all"
                  />

                  {optCost > 0 && (
                    <span className="font-mono text-[10px] text-amber-700 font-black bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200/60 hidden sm:inline-block">
                      ₹{optCost.toLocaleString("en-IN")}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDuplicateOption(idx);
                    }}
                    className="p-1 text-slate-400 hover:text-amber-600 transition-colors"
                    title="Duplicate Package Tier"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  {options.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveOption(idx);
                      }}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete Package Tier"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleAddOption()}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-amber-50 text-slate-800 hover:text-amber-950 border border-slate-200 hover:border-amber-400 font-bold text-[11.5px] transition-all flex items-center gap-1.5 shadow-2xs self-end sm:self-auto active:scale-95 flex-shrink-0"
          >
            <Plus className="w-3.5 h-3.5 text-amber-600" />
            <span>New Package Tier</span>
          </button>
        </div>

        {/* Quick Package Tier Preset Chips */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-200/60 text-[11px]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-slate-500 flex items-center gap-1 flex-shrink-0">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Tier Presets:</span>
            </span>
            {["Standard Package", "Silver Package", "Gold Package", "Platinum Package", "Diamond Package", "Luxury Package"].map((preset) => {
              const isSelected = (activeOption.label || "").trim().toLowerCase() === preset.toLowerCase();
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleRenameOption(safeOptIdx, preset)}
                  className={`px-2 py-0.5 rounded-lg font-black transition-all border ${
                    isSelected
                      ? "bg-amber-500 text-slate-950 border-amber-500 shadow-2xs"
                      : "bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-950 border-slate-200"
                  }`}
                >
                  {preset.replace(" Package", "")}
                </button>
              );
            })}
          </div>

          <div className="text-[11px] font-bold text-slate-600 flex items-center gap-1 self-end sm:self-auto">
            <span>Active Tier Stay Cost:</span>
            <span className="font-mono font-black text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200">
              ₹{calculateStaysCost(currentStays, roomMultiplier).toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>

      {/* ── 3. Quick Bulk Meal Plan Bar ── */}
      <div className="flex items-center justify-between text-[11.5px] bg-gradient-to-r from-amber-500/10 via-orange-500/5 to-amber-500/10 px-4 py-2.5 rounded-2xl border border-amber-200/80 flex-wrap gap-2">
        <span className="text-amber-950 font-bold flex items-center gap-1.5">
          <Utensils className="w-3.5 h-3.5 text-amber-600" />
          <span>Quick Apply Meal Plan to all stays in this tier:</span>
        </span>

        <div className="flex items-center gap-1.5 flex-wrap">
          {MEAL_PLANS.map((mp) => (
            <button
              key={mp.id}
              type="button"
              onClick={() => handleApplyMealPlanToAll(mp.id)}
              className="px-2.5 py-1 rounded-xl bg-white hover:bg-amber-50 text-slate-800 hover:text-amber-950 border border-slate-200 hover:border-amber-400 font-black text-[11px] shadow-2xs transition-all active:scale-95"
            >
              {mp.id} ({mp.title})
            </button>
          ))}
        </div>
      </div>

      {/* ── 4. Stay Cards with Independent Category Selection ── */}
      <div className="space-y-4">
        {currentStays.map((stay, idx) => {
          const stayNights = Math.max(1, parseInt(stay.nights, 10) || 1);
          const staySubtotal = calculateSingleStayCost(stay, roomMultiplier);
          const activePlan = stay.mealPlan || "CP";

          return (
            <div
              key={idx}
              className="group relative bg-gradient-to-br from-slate-50 via-white to-amber-50/20 p-5 rounded-2xl border border-slate-200/90 hover:border-amber-300 transition-all shadow-2xs space-y-3.5"
            >
              {/* Top Row: Stay Pill, City, Nights Stepper, Category, Stars, Stay Total */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="w-6 h-6 rounded-lg bg-amber-100 text-amber-900 font-mono font-black text-[11px] flex items-center justify-center">
                    {idx + 1}
                  </span>

                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                    Stay Leg {idx + 1}
                  </span>

                  {/* City Input */}
                  <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-xl border border-slate-200 shadow-2xs flex-1 sm:flex-initial">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                    <input
                      type="text"
                      value={stay.cityName || ""}
                      onChange={(e) => handleStayChange(idx, "cityName", e.target.value)}
                      placeholder="Destination City"
                      className="bg-transparent text-[12.5px] font-black text-slate-900 focus:outline-none w-full sm:w-28 min-w-[90px]"
                    />
                  </div>

                  {/* Nights Stepper */}
                  <div className="flex items-center border border-slate-200 rounded-xl bg-white text-[12px] font-black overflow-hidden shadow-2xs">
                    <button
                      type="button"
                      onClick={() => handleStayChange(idx, "nights", Math.max(1, stayNights - 1))}
                      className="px-2 py-1 hover:bg-amber-50 text-slate-700 transition-colors"
                    >
                      -
                    </button>
                    <span className="px-2.5 py-1 text-slate-900 font-mono">
                      {stayNights} Night{stayNights === 1 ? "" : "s"}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStayChange(idx, "nights", stayNights + 1)}
                      className="px-2 py-1 hover:bg-amber-50 text-slate-700 transition-colors"
                    >
                      +
                    </button>
                  </div>

                  {/* Hotel Category Dropdown for this Specific Stay */}
                  <select
                    value={stay.category || "None"}
                    onChange={(e) => handleStayChange(idx, "category", e.target.value)}
                    className={`text-[11px] font-black px-2.5 py-1 rounded-xl border focus:outline-none shadow-2xs cursor-pointer ${getCategoryBadgeClass(stay.category || "None")}`}
                  >
                    {HOTEL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  {/* Stars */}
                  <div className="flex items-center text-amber-400 text-[13px] bg-white px-2 py-0.5 rounded-xl border border-slate-200 shadow-2xs">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleStayChange(idx, "starRating", s)}
                        className={s <= (stay.starRating || 3) ? "text-amber-400" : "text-slate-200"}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stay Subtotal & Delete */}
                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <div className="text-right">
                    <span className="text-[14px] font-black text-slate-900 font-mono bg-amber-50/80 px-2.5 py-1 rounded-xl border border-amber-200">
                      ₹{staySubtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  {currentStays.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveStay(idx)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Delete Stay Leg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Middle Row: Selected Hotel Card & Smart Rate Finder Trigger Button */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <h4 className="text-[14.5px] font-black text-slate-900 truncate">
                      {stay.hotelName || "No hotel selected (Click Find Rates)"}
                    </h4>
                  </div>
                  <p className="text-[11.5px] text-slate-500 flex items-center gap-2 flex-wrap font-medium">
                    <span>{stay.roomType || "Standard Room"}</span>
                    <span>•</span>
                    <span className="text-amber-800 font-bold">{activePlan} Plan ({MEAL_PLANS.find(p => p.id === activePlan)?.title || activePlan})</span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenFinderDialog(idx)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-slate-950 to-indigo-950 hover:from-slate-900 hover:to-indigo-900 text-white text-[12px] font-black flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 shadow-sm border border-indigo-900/50 w-full sm:w-auto flex-shrink-0"
                >
                  <Search className="w-3.5 h-3.5 text-amber-400" />
                  <span>Find Lowest Rates</span>
                </button>
              </div>

              {/* Hotel & Room Features Badges */}
              {stay.features && stay.features.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap px-1 pt-0.5">
                  <span className="text-[10.5px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1 mr-0.5">
                    <Tag className="w-3 h-3 text-amber-600" /> Features:
                  </span>
                  {stay.features.map((feat, fIdx) => {
                    const isMatched = stay.matchedFeatures?.some(
                      (mf) => mf.toLowerCase().trim() === feat.toLowerCase().trim()
                    );
                    return (
                      <span
                        key={fIdx}
                        className={`text-[10px] px-2 py-0.5 rounded-lg font-bold flex items-center gap-1 transition-all ${
                          isMatched
                            ? "bg-amber-100 text-amber-950 border border-amber-300 font-black shadow-2xs ring-1 ring-amber-400/40"
                            : "bg-slate-100 text-slate-700 border border-slate-200"
                        }`}
                      >
                        {isMatched && <Check className="w-2.5 h-2.5 text-amber-700 stroke-[3]" />}
                        <span>{feat}</span>
                      </span>
                    );
                  })}
                </div>
              )}

              {/* Hotel Activities & Add-ons Dropdown & Selection */}
              {stay.hotelActivities && stay.hotelActivities.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-violet-50/70 via-purple-50/40 to-violet-50/70 border border-violet-200/90 space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-xl bg-violet-600 text-white flex items-center justify-center font-bold shadow-2xs">
                        <Gift className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[12px] font-black text-slate-900">
                            Hotel Activities &amp; Add-ons
                          </span>
                          <span className="text-[10.5px] font-bold text-violet-800 bg-violet-100/90 px-2 py-0.2 rounded-md border border-violet-200">
                            {stay.selectedAddOns?.length || 0}/{stay.hotelActivities.length} Selected
                          </span>
                        </div>
                        <p className="text-[10.5px] text-slate-500 font-medium">
                          Select extra experiences configured for this hotel stay
                        </p>
                      </div>
                    </div>

                    {/* Dropdown Toggle Button */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setOpenAddOnStayIdx(openAddOnStayIdx === idx ? null : idx)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11.5px] font-black transition-all shadow-2xs active:scale-95 ${
                          openAddOnStayIdx === idx
                            ? "bg-violet-600 text-white border-violet-600 shadow-sm"
                            : "bg-white text-violet-900 hover:bg-violet-50 border-violet-300"
                        }`}
                      >
                        <Sparkles className={`w-3.5 h-3.5 ${openAddOnStayIdx === idx ? "text-amber-300" : "text-violet-600"}`} />
                        <span>Choose Add-ons</span>
                        {openAddOnStayIdx === idx ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {/* Dropdown Menu Overlay */}
                      {openAddOnStayIdx === idx && (
                        <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-xl border border-violet-200 p-3 z-30 space-y-2 animate-in fade-in zoom-in-95">
                          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                            <span className="text-[11px] font-black uppercase text-slate-400">Available Inclusions</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleSelectAllStayAddOns(idx, stay.hotelActivities)}
                                className="text-[10.5px] font-black text-violet-600 hover:underline"
                              >
                                Select All
                              </button>
                              <span className="text-slate-300">•</span>
                              <button
                                type="button"
                                onClick={() => handleClearAllStayAddOns(idx)}
                                className="text-[10.5px] font-bold text-slate-400 hover:text-rose-600"
                              >
                                Clear
                              </button>
                            </div>
                          </div>

                          <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                            {stay.hotelActivities.map((act, aIdx) => {
                              const isChecked = (stay.selectedAddOns || []).some(
                                (sel) => (sel.name || "").trim().toLowerCase() === (act.name || "").trim().toLowerCase()
                              );
                              return (
                                <div
                                  key={aIdx}
                                  onClick={() => handleToggleStayAddOn(idx, act)}
                                  className={`flex items-center justify-between p-2 rounded-xl border text-[12px] cursor-pointer transition-all ${
                                    isChecked
                                      ? "bg-violet-50/90 border-violet-300 text-violet-950 font-bold"
                                      : "bg-slate-50/50 hover:bg-slate-100 border-slate-200 text-slate-700"
                                  }`}
                                >
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <input
                                      type="checkbox"
                                      checked={isChecked}
                                      onChange={() => {}} // Controlled by wrapper onClick
                                      className="rounded border-slate-300 text-violet-600 focus:ring-violet-500 w-3.5 h-3.5 pointer-events-none"
                                    />
                                    <span className="truncate">{act.name}</span>
                                  </div>
                                  <span className="font-mono text-[11px] font-bold text-violet-700 bg-white px-2 py-0.5 rounded-lg border border-violet-200 flex-shrink-0 ml-2">
                                    {Number(act.price) > 0 ? `+₹${Number(act.price).toLocaleString("en-IN")}` : "Free"}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="pt-1 border-t border-slate-100 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => setOpenAddOnStayIdx(null)}
                              className="px-3 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold hover:bg-slate-800"
                            >
                              Done
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Selected Add-on Badges on the Stay Card */}
                  {stay.selectedAddOns && stay.selectedAddOns.length > 0 ? (
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                      {stay.selectedAddOns.map((addOn, aIdx) => (
                        <span
                          key={aIdx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white text-violet-950 border border-violet-300/80 text-[11px] font-bold shadow-2xs animate-in fade-in"
                        >
                          <span className="text-violet-600">✨</span>
                          <span>{addOn.name}</span>
                          {Number(addOn.price) > 0 && (
                            <span className="font-mono text-[10px] text-violet-800 bg-violet-100 px-1.5 py-0.2 rounded-md font-black">
                              +₹{Number(addOn.price).toLocaleString("en-IN")}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleStayAddOn(idx, addOn)}
                            className="text-slate-400 hover:text-rose-600 ml-0.5 rounded-full hover:bg-rose-50 p-0.5 transition-colors"
                            title="Remove add-on"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-violet-700/80 italic">
                      No extra add-ons selected for this stay leg. Click "Choose Add-ons" above to add romantic decor, candlelight dinner, or spa sessions.
                    </p>
                  )}
                </div>
              )}

              {/* Discrete Multi-Season Rate Breakdown Banner */}
              {stay.hasSplitSeasons && stay.rateGroups?.length > 1 && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-50/90 via-orange-50/40 to-amber-50/90 border border-amber-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs animate-in fade-in">
                  <div className="flex items-center gap-1.5 flex-wrap text-[11.5px]">
                    <span className="font-black text-amber-950 flex items-center gap-1">
                      <span>⚡ Season Split:</span>
                    </span>
                    {stay.rateGroups.map((g, gIdx) => (
                      <span key={gIdx} className="bg-white px-2.5 py-1 rounded-xl border border-amber-200/90 text-slate-800 font-mono text-[11px] font-bold shadow-2xs">
                        {g.nightsCount > 1 ? `${g.startDateLabel}–${g.endDateLabel} (${g.nightsCount}N)` : `${g.startDateLabel} (1N)`}: <strong className="text-amber-900 font-black">₹{g.rate.toLocaleString("en-IN")}/n</strong>
                      </span>
                    ))}
                  </div>
                  <span className="font-mono font-black text-amber-950 text-[12px] bg-amber-200/70 px-2.5 py-1 rounded-xl border border-amber-300/80 shadow-2xs self-start sm:self-auto">
                    Leg Total: ₹{(stay.totalCost ? stay.totalCost * roomMultiplier : staySubtotal).toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              {/* Meal Plan In-Line Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {MEAL_PLANS.map((plan) => {
                  const isSel = activePlan === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => handleMealPlanChange(idx, plan.id)}
                      className={`p-2 rounded-xl border text-left text-[11.5px] transition-all flex items-center justify-between ${
                        isSel
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-xs border-amber-500 ring-2 ring-amber-500/20"
                          : "bg-white hover:bg-amber-50/50 border-slate-200 text-slate-700 font-bold hover:border-amber-300"
                      }`}
                    >
                      <div className="truncate">
                        <span className="block font-black">{plan.id}</span>
                        <span className={`block text-[10px] ${isSel ? "text-slate-900 font-bold" : "text-slate-400"}`}>
                          {plan.title}
                        </span>
                      </div>
                      {isSel && <Check className="w-3.5 h-3.5 text-slate-950 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Bottom Row: Rate per Night & Stay Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="relative">
                  <span className="text-amber-600 font-black text-[12px] absolute left-3 top-1/2 -translate-y-1/2">₹</span>
                  <input
                    type="number"
                    min={0}
                    value={stay.pricePerNight === 0 ? "" : stay.pricePerNight}
                    onChange={(e) => handleStayChange(idx, "pricePerNight", Math.max(0, parseFloat(e.target.value) || 0))}
                    placeholder="Rate per night (₹)"
                    className="w-full pl-8 pr-3 py-2 text-[13px] font-black rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 font-mono shadow-2xs [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>

                <div>
                  <input
                    type="text"
                    value={stay.notes || ""}
                    onChange={(e) => handleStayChange(idx, "notes", e.target.value)}
                    placeholder="Room preferences / extra bed / notes..."
                    className="w-full px-3.5 py-2 text-[12px] font-semibold rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 shadow-2xs text-slate-800"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── 5. Smart Hotel Rate Finder Dialog ── */}
      <HotelRateFinderDialog
        isOpen={dialogState.isOpen}
        onClose={() => setDialogState((p) => ({ ...p, isOpen: false }))}
        cityName={dialogState.cityName}
        category={dialogState.category}
        stayNights={dialogState.stayNights}
        startDate={dialogState.legStartDate || startDate}
        totalRooms={totalRooms}
        currentMealPlan={dialogState.currentMealPlan}
        onSelectHotel={handleHotelSelected}
      />
    </div>
  );
}
