import React from 'react';
import { Navbar } from '@/components/Vibecoding/Navbar';
import { AdminShipPortal } from '@/components/Admin/AdminShipPortal';

export const metadata = {
  title: 'Ship Experiments & Sandboxes | Admin Portal',
  description: 'Admin dispatch portal for uploading and shipping apps to sandboxes.',
};

export default function AdminShipPage() {
  return (
    <div className="min-h-screen bg-[#08090c] text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <AdminShipPortal />
      </main>
    </div>
  );
}
