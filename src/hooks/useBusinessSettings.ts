import { useEffect, useState } from 'react';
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

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data, error } = await supabase
          .from('business_settings')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        if (active) {
          if (error) {
            // ignore — settings may not exist yet
          }
          setSettings(data ?? null);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const display = {
    business_name: settings?.business_name || DEFAULTS.business_name,
    business_email: settings?.business_email || DEFAULTS.business_email,
    business_phone: settings?.business_phone || DEFAULTS.business_phone,
    business_address: settings?.business_address || DEFAULTS.business_address,
    slot_interval_minutes: settings?.slot_interval_minutes ?? 30,
    booking_notice_hours: settings?.booking_notice_hours ?? 2,
    time_zone: settings?.time_zone,
  };

  return { settings, display, loading };
}
