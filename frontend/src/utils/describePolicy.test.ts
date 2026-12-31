import { expect, it } from 'vitest';
import { AMT_EXEMPTION_OPTIONS, AMT_PHASEOUT_OPTIONS, DEFAULT_POLICY, SALT_PHASEOUT_OPTIONS } from '@/types';
import { describePolicy } from './describePolicy';

const LAW = 'AMT as before the 2017 tax cuts; other 2017 tax cuts expired';

it.each([
  [{}, `$10,000 SALT cap; ${LAW}`],
  [{ saltCap: '$15k', saltMarriageBonus: true }, `$15,000 SALT cap, doubled for married couples; ${LAW}`],
  [{ saltCap: '$100k', saltPhaseout: SALT_PHASEOUT_OPTIONS[1] }, `$100,000 SALT cap, with the deduction phased out at higher incomes; ${LAW}`],
  [
    { saltCap: '$15k', saltMarriageBonus: true, saltPhaseout: SALT_PHASEOUT_OPTIONS[1] },
    `$15,000 SALT cap, doubled for married couples, with the deduction phased out at higher incomes; ${LAW}`,
  ],
  [{ saltCap: 'Current Law (Uncapped)', saltMarriageBonus: true }, `No SALT cap; ${LAW}`],
  [
    { saltCap: 'Current Law (Uncapped)', saltPhaseout: SALT_PHASEOUT_OPTIONS[1] },
    `No SALT cap, with the deduction phased out at higher incomes; ${LAW}`,
  ],
  [{ saltRepealed: true }, `No SALT deduction; ${LAW}`],
  [{ amtRepealed: true }, '$10,000 SALT cap; no AMT; other 2017 tax cuts expired'],
  [
    { amtEliminateMarriagePenalty: true },
    '$10,000 SALT cap; AMT as before the 2017 tax cuts, without the marriage penalty; other 2017 tax cuts expired',
  ],
  [
    { amtExemption: AMT_EXEMPTION_OPTIONS[1], amtEliminateMarriagePenalty: true },
    '$10,000 SALT cap; AMT exemption as the 2017 tax cuts set it, AMT phaseout threshold as before the 2017 tax cuts; other 2017 tax cuts expired',
  ],
  [
    { amtPhaseout: AMT_PHASEOUT_OPTIONS[1] },
    '$10,000 SALT cap; AMT exemption as before the 2017 tax cuts, AMT phaseout threshold as the 2017 tax cuts set it; other 2017 tax cuts expired',
  ],
  [
    {
      amtExemption: AMT_EXEMPTION_OPTIONS[1],
      amtPhaseout: AMT_PHASEOUT_OPTIONS[1],
      otherTcjaProvisionsExtended: 'Current Policy (Extended)',
    },
    '$10,000 SALT cap; AMT as the 2017 tax cuts set it; other 2017 tax cuts extended',
  ],
])('describes %j', (change, words) => {
  expect(describePolicy({ ...DEFAULT_POLICY, ...change })).toBe(words);
});
