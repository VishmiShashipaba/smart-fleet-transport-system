/**
 * Capacity validation engine for FUCHSIUS Fleet & Store Transportation
 * Validates weight, cubic volume, pallet units, and special requirements (cold chain, status).
 */

export function validateVehicleCapacity(vehicle, cargoItems = [], options = {}) {
  const {
    includeCurrentLoad = true,
    allVehicles = []
  } = options;

  if (!vehicle) {
    return {
      isValid: false,
      status: 'ERROR',
      message: 'No vehicle selected for capacity validation.',
      errors: ['No vehicle selected.'],
      warnings: [],
      metrics: null
    };
  }

  // Calculate cargo totals
  let cargoWeight = 0;
  let cargoVolume = 0;
  let cargoPallets = 0;
  let requiresColdStorage = false;
  let hasHazardousMaterial = false;

  cargoItems.forEach(item => {
    const qty = Number(item.quantity) || 0;
    const w = (Number(item.unitWeightKg) || 0) * qty;
    const v = (Number(item.unitVolumeM3) || 0) * qty;
    const p = (Number(item.palletEquivalent) || (item.unitVolumeM3 > 0.8 ? 1 : 0.5)) * qty;

    cargoWeight += w;
    cargoVolume += v;
    cargoPallets += p;

    if (item.isColdChain || item.requiresColdStorage) {
      requiresColdStorage = true;
    }
    if (item.hazard || item.isHazardous) {
      hasHazardousMaterial = true;
    }
  });

  // Base current load on vehicle
  const baseWeight = includeCurrentLoad ? (vehicle.currentWeightKg || 0) : 0;
  const baseVolume = includeCurrentLoad ? (vehicle.currentVolumeM3 || 0) : 0;
  const basePallets = includeCurrentLoad ? (vehicle.currentPallets || 0) : 0;

  const totalWeight = Math.round((baseWeight + cargoWeight) * 10) / 10;
  const totalVolume = Math.round((baseVolume + cargoVolume) * 100) / 100;
  const totalPallets = Math.ceil(basePallets + cargoPallets);

  const weightUtilizationPct = vehicle.maxWeightKg > 0 
    ? Math.round((totalWeight / vehicle.maxWeightKg) * 1000) / 10 
    : 0;

  const volumeUtilizationPct = vehicle.maxVolumeM3 > 0 
    ? Math.round((totalVolume / vehicle.maxVolumeM3) * 1000) / 10 
    : 0;

  const palletUtilizationPct = vehicle.maxPallets > 0 
    ? Math.round((totalPallets / vehicle.maxPallets) * 1000) / 10 
    : 0;

  const errors = [];
  const warnings = [];

  // 1. Status checks
  if (vehicle.status === 'MAINTENANCE') {
    errors.push(`Vehicle is currently UNDER MAINTENANCE (${vehicle.regNumber}). Cannot allocate trips.`);
  }

  // 2. Weight capacity check
  const weightExcess = totalWeight - vehicle.maxWeightKg;
  if (weightExcess > 0) {
    errors.push(`Weight limit exceeded by ${weightExcess.toFixed(1)} kg (${weightUtilizationPct}% of ${vehicle.maxWeightKg.toLocaleString()} kg max capacity).`);
  } else if (weightUtilizationPct >= 90) {
    warnings.push(`Heavy payload: vehicle is at ${weightUtilizationPct}% of weight rating. Approaching maximum axle load.`);
  } else if (cargoItems.length > 0 && weightUtilizationPct < 25 && vehicle.maxWeightKg > 3000) {
    warnings.push(`Low load utilization: only ${weightUtilizationPct}% weight utilized. Consider a smaller van to save fuel and logistics cost.`);
  }

  // 3. Volume capacity check
  const volumeExcess = Math.round((totalVolume - vehicle.maxVolumeM3) * 100) / 100;
  if (volumeExcess > 0) {
    errors.push(`Volume limit exceeded by ${volumeExcess.toFixed(2)} m³ (${volumeUtilizationPct}% of ${vehicle.maxVolumeM3} m³ max volume).`);
  } else if (volumeUtilizationPct >= 92) {
    warnings.push(`High cubic fill: vehicle cargo bay is at ${volumeUtilizationPct}% volume.`);
  }

  // 4. Pallet count check
  const palletExcess = totalPallets - vehicle.maxPallets;
  if (palletExcess > 0) {
    errors.push(`Pallet/unit footprint exceeded by ${palletExcess} units (Max: ${vehicle.maxPallets}, Required: ${totalPallets}).`);
  }

  // 5. Special requirements check
  if (requiresColdStorage && !vehicle.coldStorageSupported) {
    errors.push(`Temperature mismatch: Cargo contains cold-chain temperature-sensitive goods, but this vehicle has NO refrigerated unit.`);
  }

  // 6. Overall validity
  const isValid = errors.length === 0;

  // Determine status
  let validationStatus = 'PASS';
  let statusBadgeColor = 'emerald';
  let verdictMessage = 'Validation Successful: Vehicle capacity and technical specifications are suitable for this dispatch.';

  if (!isValid) {
    validationStatus = 'FAIL';
    statusBadgeColor = 'rose';
    verdictMessage = `Validation FAILED: Cargo exceeds ${errors.length} operational constraints. Vehicle cannot be allocated.`;
  } else if (warnings.length > 0) {
    validationStatus = 'WARNING';
    statusBadgeColor = 'amber';
    verdictMessage = `Validation Passed with Advisory: Load is acceptable within safe operating margins, but review warnings.`;
  }

  // Alternative Vehicle Recommendations if FAILED or suboptimal
  let recommendedVehicles = [];
  if (allVehicles.length > 0 && (!isValid || weightUtilizationPct < 25)) {
    recommendedVehicles = allVehicles
      .filter(v => v.id !== vehicle.id && v.status === 'AVAILABLE')
      .map(alt => {
        const altCheck = validateVehicleCapacity(alt, cargoItems, { includeCurrentLoad: false });
        return {
          vehicle: alt,
          isValid: altCheck.isValid,
          weightUtilizationPct: altCheck.metrics.weightUtilizationPct,
          volumeUtilizationPct: altCheck.metrics.volumeUtilizationPct,
          errors: altCheck.errors,
          isColdSupported: alt.coldStorageSupported
        };
      })
      .filter(r => r.isValid)
      .sort((a, b) => {
        // Prefer vehicle closest to 75-85% optimal utilization
        const scoreA = Math.abs(a.weightUtilizationPct - 80);
        const scoreB = Math.abs(b.weightUtilizationPct - 80);
        return scoreA - scoreB;
      });
  }

  return {
    isValid,
    validationStatus,
    statusBadgeColor,
    verdictMessage,
    errors,
    warnings,
    cargoSummary: {
      itemsCount: cargoItems.length,
      weightKg: cargoWeight,
      volumeM3: Math.round(cargoVolume * 100) / 100,
      pallets: cargoPallets,
      requiresColdStorage,
      hasHazardousMaterial
    },
    metrics: {
      maxWeightKg: vehicle.maxWeightKg,
      totalWeightKg: totalWeight,
      remainingWeightKg: Math.max(0, vehicle.maxWeightKg - totalWeight),
      weightUtilizationPct,

      maxVolumeM3: vehicle.maxVolumeM3,
      totalVolumeM3: totalVolume,
      remainingVolumeM3: Math.max(0, Math.round((vehicle.maxVolumeM3 - totalVolume) * 100) / 100),
      volumeUtilizationPct,

      maxPallets: vehicle.maxPallets,
      totalPallets,
      remainingPallets: Math.max(0, vehicle.maxPallets - totalPallets),
      palletUtilizationPct
    },
    recommendedVehicles
  };
}

