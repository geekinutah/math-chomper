import type { BandName } from "@/content/bands";
import type { GameMode } from "@/game/state";
import type { Settings } from "@/storage";

export function settingsForRunStart(settings: Settings, mode: GameMode, band: BandName): Settings {
  return { ...settings, band, lastMode: mode };
}
