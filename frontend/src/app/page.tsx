import AppClient from './AppClient';
import { moveHouseholdOutOfQuery } from '@/householdAddress';

export default function Page() {
  return (
    <>
      {/* Before Analytics starts, and before the app reads the address. */}
      <script dangerouslySetInnerHTML={{ __html: `(${moveHouseholdOutOfQuery})()` }} />
      <AppClient />
    </>
  );
}
