import AppClient from './AppClient';
import { HOUSEHOLD, moveHouseholdOutOfQuery } from '@/householdAddress';

export default function Page() {
  return (
    <>
      {/* Before Analytics starts, and before the app reads the address. */}
      <script dangerouslySetInnerHTML={{ __html: `(${moveHouseholdOutOfQuery})(${JSON.stringify(HOUSEHOLD)})` }} />
      <AppClient />
    </>
  );
}
