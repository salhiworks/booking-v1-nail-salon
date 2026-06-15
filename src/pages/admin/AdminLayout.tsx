import { Outlet } from 'react-router-dom';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { useBusinessSettings } from '../../hooks/useBusinessSettings';
import Sidebar from '../../components/admin/Sidebar';
import MobileTopbar from '../../components/admin/MobileTopbar';
import AdminLogin from './AdminLogin';
import { Loader2, ShieldAlert, LogOut } from 'lucide-react';

export default function AdminLayout() {
  const { loading, session, user, isAdmin, signOut } = useAdminAuth();
  const { display } = useBusinessSettings();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory-100">
        <div className="flex flex-col items-center gap-4 text-espresso-700">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-elegant">
            <Loader2 className="h-5 w-5 animate-spin text-mauve-500" />
          </div>
          <div className="text-sm">Verifying access…</div>
        </div>
      </div>
    );
  }

  // No session at all → show the login form
  if (!session || !user) {
    return <AdminLogin />;
  }

  // Authenticated but not an admin
  if (isAdmin === false) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory-100 px-5">
        <div className="max-w-md rounded-3xl border border-mauve-200/50 bg-white/90 p-10 text-center shadow-elegant">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-rose-100">
            <ShieldAlert className="h-6 w-6 text-rose-500" />
          </div>
          <h1 className="mt-5 font-serif text-2xl text-espresso-900">Access not authorized</h1>
          <p className="mt-2 text-sm text-espresso-600">
            You are signed in, but you are not authorized as an admin. If you believe this is a
            mistake, please contact the studio owner.
          </p>
          <button onClick={signOut} className="btn-secondary mt-6 inline-flex">
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
    );
  }

  // Admin — render dashboard shell
  return (
    <div className="min-h-screen bg-ivory-100">
      <div className="mx-auto flex max-w-[1500px]">
        <Sidebar
          businessName={display.business_name}
          email={user.email}
          onSignOut={signOut}
        />
        <div className="flex-1">
          <MobileTopbar businessName={display.business_name} onSignOut={signOut} />
          <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
