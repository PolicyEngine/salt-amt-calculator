/**
 * Zustand store for the policy the visitor chose.
 */

import { create } from 'zustand';
import type { PolicyConfig, BaselineScenario } from '@/types';
import { DEFAULT_POLICY } from '@/types';

interface PolicyState {
  policyConfig: PolicyConfig;
  baselineScenario: BaselineScenario;
  setPolicyConfig: (config: Partial<PolicyConfig>) => void;
  setBaselineScenario: (scenario: BaselineScenario) => void;
  reset: () => void;
}

const INITIAL = { policyConfig: DEFAULT_POLICY, baselineScenario: 'Current Law' as BaselineScenario };

export const useStore = create<PolicyState>((set) => ({
  ...INITIAL,
  setPolicyConfig: (config) =>
    set((state) => ({ policyConfig: { ...state.policyConfig, ...config } })),
  setBaselineScenario: (baselineScenario) => set({ baselineScenario }),
  reset: () => set(INITIAL),
}));
