/**
 * Minimal SDK shim — provides definePlugin + type interfaces for standalone builds.
 * The full @mayday/sdk is not needed as a dependency because:
 * - definePlugin is a thin validation wrapper (~15 lines)
 * - All type imports are erased at compile time
 * - esbuild bundles this into the output .mjs
 */

// ── Plugin definition ────────────────────────────────────────────────────────

export interface PluginDefinition<TConfig = Record<string, unknown>> {
  activate: (ctx: any) => Promise<void> | void;
  deactivate?: (ctx: any) => Promise<void> | void;
  commands?: Record<string, (ctx: any, args?: any) => Promise<any> | any>;
}

export interface PluginContext {
  pluginId: string;
  services: any;
  config: Record<string, unknown>;
  log: { info: (...args: any[]) => void; warn: (...args: any[]) => void; error: (...args: any[]) => void; debug: (...args: any[]) => void };
  data: any;
  ui: { showToast: (msg: string, type?: string) => void; showProgress: (label: string, progress: number) => void; hideProgress: () => void; pushToPanel: (type: string, data: any) => void };
  dataDir: string;
  onEvent: (type: string, handler: (data: unknown) => void) => any;
}

export function definePlugin<TConfig = Record<string, unknown>>(
  definition: PluginDefinition<TConfig>
): PluginDefinition<TConfig> {
  if (typeof definition.activate !== 'function') {
    throw new Error('Plugin must define an activate() function');
  }
  if (definition.commands) {
    for (const [id, handler] of Object.entries(definition.commands)) {
      if (typeof handler !== 'function') {
        throw new Error(`Command "${id}" must be a function`);
      }
    }
  }
  return definition;
}

// ── Effect types (from @mayday/types) ────────────────────────────────────────

export interface EffectKeyframe {
  time: number;
  value: unknown;
}

export interface EffectProperty {
  displayName: string;
  matchName: string;
  type: number;
  value: unknown;
  keyframes: EffectKeyframe[] | null;
}

export interface CapturedEffect {
  displayName: string;
  matchName: string;
  index: number;
  isIntrinsic: boolean;
  properties: EffectProperty[];
}

export interface EffectPreset {
  id: string;
  name: string;
  version: number;
  tags: string[];
  folder: string;
  description: string;
  sourceClipName: string;
  includeIntrinsics: boolean;
  createdAt: string;
  updatedAt: string;
  effects: CapturedEffect[];
}

export interface PresetIndexEntry {
  id: string;
  name: string;
  tags: string[];
  folder: string;
  effectCount: number;
  sourceClipName: string;
  createdAt: string;
  updatedAt: string;
}

export interface PresetFolder {
  name: string;
  path: string;
  children: PresetFolder[];
  presetCount: number;
}

export interface PresetLibraryIndex {
  version: number;
  presets: PresetIndexEntry[];
  folders: PresetFolder[];
  lastUpdated: string;
}

export interface ExcaliburPresetCommand {
  presetId: string;
  presetName: string;
  curlCommand: string;
  description: string;
}
