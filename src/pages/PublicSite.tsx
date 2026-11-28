import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useBusinessSettings } from '../hooks/useBusinessSettings';
import type { BlockedDate, BusinessHour, Service } from '../types';
import Navbar from '../components/public/Navbar';
import Hero from '../components/public/Hero';
import Services from '../components/public/Services';
import About from '../components/public/About';
import Booking from '../components/public/Booking';
import Footer from '../components/public/Footer';

export default function PublicSite() {
  const { display } = useBusinessSettings();

  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [externalSelectedService, setExternalSelectedService] = useState<Service | null>(null);

  const bookingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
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

      if (servicesRes.data) setServices(servicesRes.data as Service[]);
      if (hoursRes.data) setBusinessHours(hoursRes.data as BusinessHour[]);
      if (blockedRes.data) setBlockedDates(blockedRes.data as BlockedDate[]);
      setServicesLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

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
            time_zone: display.time_zone,
          }}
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
