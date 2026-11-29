import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { BusinessSettings } from '../types';

const DEFAULTS: Pick<
  BusinessSettings,
  'business_name' | 'business_email' | 'business_phone' | 'business_address'
> = {
  business_name: 'Luxe Nail Studio',
  business_email: 'hello@luxenailstudio.com',
  business_phone: '(415) 555-0117',
  business_address: '128 Linden Ave, Suite 4 — San Francisco, CA',
};

export function useBusinessSettings() {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  // True when the settings table does not exist yet (fresh database, setup SQL not run).
  const [tableMissing, setTableMissing] = useState(false);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    setTableMissing(false);
    (async () => {
      try {
        const { data, error } = await supabase
          .from('business_settings')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        if (active) {
          // No row is fine (sample defaults); a failed request is reported, never guessed.
          if (error) {
            setError(true);
            setTableMissing(error.code === 'PGRST205' || error.code === '42P01');
          }
          setSettings(data ?? null);
        }
      } catch {
        if (active) setError(true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  const display = {
    business_name: settings?.business_name || DEFAULTS.business_name,
    business_email: settings?.business_email || DEFAULTS.business_email,
    business_phone: settings?.business_phone || DEFAULTS.business_phone,
    business_address: settings?.business_address || DEFAULTS.business_address,
    slot_interval_minutes: settings?.slot_interval_minutes ?? 30,
    booking_notice_hours: settings?.booking_notice_hours ?? 2,
  };

  return { settings, display, loading, error, tableMissing, reload };
}
