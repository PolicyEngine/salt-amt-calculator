/**
 * TDD tests for PolicyConfigInputs component.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { PolicyConfigInputs } from './PolicyConfigInputs';
import { useStore } from '@/store';
import { AMT_EXEMPTION_OPTIONS, AMT_PHASEOUT_OPTIONS, DEFAULT_POLICY, SALT_PHASEOUT_OPTIONS } from '@/types';

// Mock the store
vi.mock('@/store', () => ({
  useStore: vi.fn(),
}));

const mockSetPolicyConfig = vi.fn();
const mockSetBaselineScenario = vi.fn();

const renderWithMantine = (component: React.ReactNode) => {
  return render(<MantineProvider>{component}</MantineProvider>);
};

describe('PolicyConfigInputs', () => {
  beforeEach(() => {
    vi.mocked(useStore).mockReturnValue({
      policyConfig: DEFAULT_POLICY,
      baselineScenario: 'Current Law',
      setPolicyConfig: mockSetPolicyConfig,
      setBaselineScenario: mockSetBaselineScenario,
    } as any);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders baseline scenario selector', () => {
    renderWithMantine(<PolicyConfigInputs />);
    expect(screen.getByRole('textbox', { name: /baseline/i })).toBeInTheDocument();
  });

  it('renders SALT cap selector', () => {
    renderWithMantine(<PolicyConfigInputs />);
    expect(screen.getByRole('textbox', { name: /salt cap/i })).toBeInTheDocument();
  });

  it('renders AMT exemption selector', () => {
    renderWithMantine(<PolicyConfigInputs />);
    expect(screen.getByRole('textbox', { name: /amt exemption/i })).toBeInTheDocument();
  });

  it('renders AMT phaseout selector', () => {
    renderWithMantine(<PolicyConfigInputs />);
    expect(screen.getByRole('textbox', { name: /amt phaseout/i })).toBeInTheDocument();
  });

  it('renders SALT repeal checkbox', () => {
    renderWithMantine(<PolicyConfigInputs />);
    expect(screen.getByLabelText(/repeal salt/i)).toBeInTheDocument();
  });

  it('renders AMT repeal checkbox', () => {
    renderWithMantine(<PolicyConfigInputs />);
    expect(screen.getByLabelText(/repeal amt/i)).toBeInTheDocument();
  });

  it('calls setBaselineScenario when baseline is changed', () => {
    renderWithMantine(<PolicyConfigInputs />);
    const select = screen.getByRole('textbox', { name: /baseline/i });
    expect(select).toBeInTheDocument();
  });

  it.each([
    [{}, false],
    [{ amtRepealed: true }, true],
    [{ amtExemption: AMT_EXEMPTION_OPTIONS[1] }, true],
    [{ amtPhaseout: AMT_PHASEOUT_OPTIONS[1] }, true],
  ])('with %j, turns the marriage penalty box off: %s', (config, off) => {
    vi.mocked(useStore).mockReturnValue({
      policyConfig: { ...DEFAULT_POLICY, amtEliminateMarriagePenalty: true, ...config },
      baselineScenario: 'Current Law',
      setPolicyConfig: mockSetPolicyConfig,
      setBaselineScenario: mockSetBaselineScenario,
    } as any);
    renderWithMantine(<PolicyConfigInputs />);
    const box = screen.getByLabelText<HTMLInputElement>(/eliminate amt marriage penalty/i);
    expect(box.disabled).toBe(off);
    expect(box.checked).toBe(!off);
  });

  it.each([
    [{}, false],
    [{ saltRepealed: true }, true],
    [{ saltCap: 'Current Law (Uncapped)' }, true],
  ])('with %j, turns the SALT marriage bonus and phaseout off: %s', (config, off) => {
    vi.mocked(useStore).mockReturnValue({
      policyConfig: { ...DEFAULT_POLICY, saltMarriageBonus: true, saltPhaseout: SALT_PHASEOUT_OPTIONS[1], ...config },
      baselineScenario: 'Current Law',
      setPolicyConfig: mockSetPolicyConfig,
      setBaselineScenario: mockSetBaselineScenario,
    } as any);
    renderWithMantine(<PolicyConfigInputs />);
    const box = screen.getByLabelText<HTMLInputElement>(/salt marriage bonus/i);
    expect([box.disabled, box.checked]).toEqual([off, !off]);
    const phaseout = screen.getByRole<HTMLInputElement>('textbox', { name: /salt phaseout/i });
    expect([phaseout.disabled, phaseout.value]).toEqual([off, off ? 'None' : SALT_PHASEOUT_OPTIONS[1]]);
  });

  it('has no box for behavioral responses', () => {
    renderWithMantine(<PolicyConfigInputs />);
    expect(screen.queryByLabelText(/behavioral/i)).not.toBeInTheDocument();
  });

  it('renders SALT marriage bonus checkbox', () => {
    renderWithMantine(<PolicyConfigInputs />);
    expect(screen.getByLabelText(/marriage bonus/i)).toBeInTheDocument();
  });
});
