export type Check = { name: string; types: number };

export const CHECK_CATEGORIES: { id: string; label: string; checks: Check[] }[] = [
  {
    id: "combat",
    label: "Walka",
    checks: [
      { name: "KillAura", types: 7 },
      { name: "Reach", types: 1 },
      { name: "AimAssist", types: 1 },
      { name: "Velocity", types: 1 },
      { name: "Criticals", types: 1 },
      { name: "AutoTotem", types: 1 },
      { name: "AutoCrystal", types: 1 },
      { name: "HitThroughWall", types: 1 },
      { name: "FastBow", types: 1 },
      { name: "FastUse", types: 1 },
    ],
  },
  {
    id: "movement",
    label: "Ruch",
    checks: [
      { name: "Prediction", types: 1 },
      { name: "Fly", types: 2 },
      { name: "Speed", types: 1 },
      { name: "Phase", types: 1 },
      { name: "Sprint", types: 1 },
      { name: "Step", types: 1 },
      { name: "Spider", types: 1 },
      { name: "Sneak", types: 1 },
      { name: "FastClimb", types: 1 },
      { name: "NoWeb", types: 1 },
      { name: "NoSlow", types: 1 },
      { name: "NoFall", types: 1 },
      { name: "Timer", types: 1 },
      { name: "Jesus", types: 1 },
      { name: "ElytraFly", types: 1 },
    ],
  },
  {
    id: "world",
    label: "Świat",
    checks: [
      { name: "Scaffold", types: 2 },
      { name: "BlockReach", types: 2 },
      { name: "FastBreak", types: 1 },
      { name: "Nuker", types: 1 },
      { name: "FastPlace", types: 1 },
      { name: "Tower", types: 1 },
      { name: "AutoTrap", types: 1 },
      { name: "X-Ray", types: 2 },
    ],
  },
  {
    id: "packets",
    label: "Pakiety",
    checks: [
      { name: "BadPackets", types: 2 },
      { name: "Blink", types: 1 },
      { name: "FakeLag", types: 1 },
      { name: "AutoSwap", types: 1 },
      { name: "Crasher", types: 1 },
      { name: "PingSpoof", types: 1 },
      { name: "Inventory", types: 1 },
      { name: "Disabler", types: 1 },
    ],
  },
];

export const CHECK_COUNT = CHECK_CATEGORIES.reduce((a, c) => a + c.checks.reduce((b, x) => b + x.types, 0), 0);
