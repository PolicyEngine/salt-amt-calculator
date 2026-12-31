import AppClient from './AppClient';
import { dropHousehold } from '@/householdAddress';

export default function Page() {
  return (
    <>
      {/* Before Analytics starts, and before the app reads the address. */}
      <script dangerouslySetInnerHTML={{ __html: `(${dropHousehold})()` }} />
      <AppClient />
    </>
  );
}
