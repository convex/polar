---
"@convex-dev/polar": minor
---

Store the amounts of unit-based (`unit_based`) and tiered metered
(`metered_tiers`) prices. Previously these prices were stored without any
pricing data.

- New optional price fields: `tiers`
  (`{ type, tiers: [{ bound, unitAmount }] }`), `minimumUnits`, `maximumUnits`
  and `unitLabel`. Tiered metered prices also fill the existing `priceCurrency`,
  `capAmount`, `meterId` and `meter` fields.
- No migration needed: existing products keep validating, and the new fields are
  filled the next time a product webhook arrives or `syncProducts` runs.
