import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useBusinessSettings } from '../hooks/useBusinessSettings';
import type { BlockedDate, BusinessHour, Service } from '../types';
import { resolveTimeZone } from '../utils/businessTime';
import Navbar from '../components/public/Navbar';
import Hero from '../components/public/Hero';
import Services from '../components/public/Services';
import About from '../components/public/About';
import Booking from '../components/public/Booking';
import Footer from '../components/public/Footer';

export default function PublicSite() {
  const {
    settings,
    display,
    loading: settingsLoading,
    error: settingsError,
    tableMissing: settingsTableMissing,
    reload: reloadSettings,
  } = useBusinessSettings();

  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [externalSelectedService, setExternalSelectedService] = useState<Service | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const [catalogTableMissing, setCatalogTableMissing] = useState(false);
  const [catalogVersion, setCatalogVersion] = useState(0);

  const bookingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    setCatalogError(false);
    setCatalogTableMissing(false);
    (async () => {
      const [servicesRes, hoursRes, blockedRes] = await Promise.all([
        supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('price', { ascending: true }),
        supabase.from('business_hours').select('*').order('weekday', { ascending: true }),
        supabase.from('blocked_dates').select('*'),
      ]);
      if (!active) return;

      // A failed load is shown as an error with Try again, never as an empty catalog.
      setCatalogError(!!(servicesRes.error || hoursRes.error || blockedRes.error));
      // Table not found: the setup SQL has not been run on this database yet.
      setCatalogTableMissing(
        [servicesRes.error, hoursRes.error, blockedRes.error].some(
          (e) => e?.code === 'PGRST205' || e?.code === '42P01'
        )
      );
      if (servicesRes.data) setServices(servicesRes.data as Service[]);
      if (hoursRes.data) setBusinessHours(hoursRes.data as BusinessHour[]);
      if (blockedRes.data) setBlockedDates(blockedRes.data as BlockedDate[]);
      setServicesLoading(false);
    })().catch(() => {
      if (active) {
        setCatalogError(true);
        setServicesLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [catalogVersion]);

  const retryLoad = useCallback(() => {
    setCatalogVersion((v) => v + 1);
    reloadSettings();
  }, [reloadSettings]);

  const scrollToBooking = useCallback(() => {
    bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const onSelectService = useCallback((s: Service) => {
    setExternalSelectedService(s);
    setTimeout(() => {
      bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }, []);

  return (
    <div className="min-h-screen bg-ivory-50">
      <Navbar businessName={display.business_name} onBookClick={scrollToBooking} />
      <main>
        <Hero onBookClick={scrollToBooking} />
        <Services
          services={services}
          loading={servicesLoading}
          onSelectService={onSelectService}
        />
        <About />
        <Booking
          ref={bookingRef}
          services={services}
          businessHours={businessHours}
          blockedDates={blockedDates}
          settings={{
            slot_interval_minutes: display.slot_interval_minutes,
            booking_notice_hours: display.booking_notice_hours,
          }}
          timeZone={settingsLoading ? undefined : resolveTimeZone(settings)}
          timeZoneMissing={!!settings && settings.time_zone === undefined}
          loadError={catalogError || settingsError}
          setupMissing={catalogTableMissing || settingsTableMissing}
          onRetryLoad={retryLoad}
          selectedService={externalSelectedService}
          onSelectedServiceConsumed={() => setExternalSelectedService(null)}
        />
      </main>
      <Footer
        businessName={display.business_name}
        businessEmail={display.business_email}
        businessPhone={display.business_phone}
        businessAddress={display.business_address}
      />
    </div>
  );
}
