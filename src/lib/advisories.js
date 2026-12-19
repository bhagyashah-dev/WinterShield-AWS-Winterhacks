/**
 * Rule-based crop advisories. Each rule checks simple weather thresholds
 * and explains what was detected, why it matters and what to consider.
 * They describe favourable conditions, never a confirmed disease.
 */
const RULES = {
  wheat: [
    {
      id: 'frost',
      when: (w) => w.tMin <= 3,
      severity: (w) => (w.tMin <= 1 ? 'critical' : 'warning'),
      title: 'Ground frost possible',
      detected: (w) => `Minimum temperature of ${w.tMin} °C forecast before dawn.`,
      why: 'Frost can damage leaf tissue and, later in the season, affect grain set.',
      action: 'Consider a light irrigation in the evening. Avoid fertiliser application until temperatures rise.',
    },
    {
      id: 'rust',
      when: (w) => w.humidity >= 80 && w.tMean >= 7 && w.tMean <= 18,
      severity: () => 'advisory',
      title: 'Weather suits yellow rust',
      detected: (w) => `Humidity of ${w.humidity}% with mean temperature near ${w.tMean} °C.`,
      why: 'Cool, humid spells are known to favour yellow rust spread. This does not mean the crop is infected.',
      action: 'Walk the field and check for yellow stripe-like powder on leaves. Confirm with your local agriculture office before any spray.',
    },
    {
      id: 'sunlight',
      when: (w) => w.fogHours >= 5,
      severity: () => 'advisory',
      title: 'Reduced sunlight from fog',
      detected: (w) => `${w.fogHours} hours of fog in the last day.`,
      why: 'Long foggy spells slow photosynthesis and crop growth.',
      action: 'No action needed for short spells. Delay nitrogen top-dressing until the fog lifts.',
    },
  ],
  mustard: [
    {
      id: 'aphid',
      when: (w) => w.humidity >= 80 && w.tMean >= 8 && w.tMean <= 20,
      severity: (w) => (w.fogHours >= 6 ? 'warning' : 'advisory'),
      title: 'Conditions favour aphid build-up',
      detected: (w) => `Cloudy, humid weather (${w.humidity}%) with mild temperatures.`,
      why: 'Aphid populations tend to rise quickly in overcast, humid winter weather during flowering.',
      action: 'Inspect the top of flowering shoots. Act only if counts exceed the threshold your local advisory recommends.',
    },
    {
      id: 'frost',
      when: (w) => w.tMin <= 3,
      severity: () => 'warning',
      title: 'Frost risk at pod stage',
      detected: (w) => `Minimum temperature of ${w.tMin} °C.`,
      why: 'Frost at flowering and pod formation can lead to flower drop and shrivelled pods.',
      action: 'Consider a light irrigation in the afternoon before a forecast frost night.',
    },
  ],
  potato: [
    {
      id: 'blight',
      when: (w) => w.humidity >= 90 && w.tMean >= 7 && w.tMean <= 20,
      severity: (w) => (w.spread <= 1.5 ? 'critical' : 'warning'),
      title: 'Weather favours late blight',
      detected: (w) => `Humidity of ${w.humidity}% and leaves likely wet for long periods (dew point spread ${w.spread} °C).`,
      why: 'Late blight spreads fastest in cool, wet, humid conditions. These conditions raise the risk; they do not confirm disease.',
      action: 'Scout the lower leaves for dark, water-soaked patches. Follow your local agriculture department’s spray advisory.',
    },
    {
      id: 'frost',
      when: (w) => w.tMin <= 2,
      severity: () => 'warning',
      title: 'Frost can damage foliage',
      detected: (w) => `Minimum temperature of ${w.tMin} °C.`,
      why: 'Frost can scorch haulms and reduce tuber growth.',
      action: 'Consider light irrigation on frost-forecast nights.',
    },
  ],
  vegetables: [
    {
      id: 'cold',
      when: (w) => w.tMin <= 5,
      severity: (w) => (w.tMin <= 3 ? 'warning' : 'advisory'),
      title: 'Cold injury risk to young plants',
      detected: (w) => `Minimum temperature of ${w.tMin} °C.`,
      why: 'Tomato, brinjal and chilli seedlings can wilt or discolour below 5 °C.',
      action: 'Cover nursery beds overnight and mulch around transplanted seedlings.',
    },
    {
      id: 'dew',
      when: (w) => w.spread <= 2,
      severity: () => 'advisory',
      title: 'Leaves staying wet',
      detected: (w) => `Dew point within ${w.spread} °C of air temperature.`,
      why: 'Long leaf wetness can encourage fungal leaf spots.',
      action: 'Avoid evening irrigation and keep good spacing for airflow.',
    },
  ],
};

export function buildAdvisories(cropId, w) {
  return (RULES[cropId] ?? [])
    .filter((r) => r.when(w))
    .map((r) => ({
      id: `${cropId}-${r.id}`,
      severity: r.severity(w),
      title: r.title,
      detected: r.detected(w),
      why: r.why,
      action: r.action,
    }));
}
