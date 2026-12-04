/* =========================================================================
   Game Rules & Cooldown Configuration (Restored to Original 100bcards.com)
   ========================================================================= */

const GAME_RULES = Object.freeze({
  // Starting inventory for a fresh save
  BASIC_PACK: 'base:1',
  BASE_START: 10,

  // Market: rotating 6-slot shelf resets every 15 minutes (original quarter-hour cadence)
  SHELF_INTERVAL_MS: 15 * 60 * 1000,

  // Market: free basic pack bundle (5 packs, 5-minute cooldown after each claim)
  BASE_GIFT_COUNT: 5,
  BASE_GIFT_CD_MS: 5 * 60 * 1000,

  // Market: free Golden Legends Pack milestone (1 pack every 20 levels; preserves legacy 10-level saves)
  GOLD_PACK_KEY: 'goldFamous:1',
  GOLD_MILESTONE_STEP: 20,
  GOLD_CLAIM_AMOUNT: 1,

  // Same-type pack batch opening (QoL): available once the player has opened at least 1 pack and holds >=2 of the same pack (set to 20 for strict original level-gating)
  BATCH_UNLOCK_LEVEL: 1,
  BATCH_MIN_PACKS: 2,

  // Feature unlock levels
  MARKET_UNLOCK_LEVEL: 2,
  GIFT_UNLOCK_LEVEL: 3,

  // Daily cap on redeeming shared gift cards from other players
  GIFT_DAILY_LIMIT: 5,

  // Level bar & EXP per card rarity [N, R, SR, SSR, UR]
  LEVEL_CELLS: 10,
  LEVEL_CHARGE: Object.freeze([1, 2, 4, 8, 16]),

  // Save storage key (kept compatible with original 100bcards.com saves)
  STORE_KEY: 'human-archive-pixel-2',
});
