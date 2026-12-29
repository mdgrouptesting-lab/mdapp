"use client";

import Link from "next/link";
import { CalendarCheck, HardHat, Inbox, ShieldAlert, TriangleAlert, Users } from "lucide-react";
import { usePwaAdmin } from "@/components/pwa-admin/PwaAdminShell";
import { PageTitle } from "@/components/pwa-admin/ui";

export default function PwaAdminHome() {
  const { me, stats } = usePwaAdmin();
  const cards = [
    { label: "New service requests", value: stats.requests, Icon: Inbox, href: "/pwa-admin/requests" },
    { label: "Bookings waiting for a worker", value: stats.bookings, Icon: CalendarCheck, href: "/pwa-admin/bookings" },
    { label: "New problems reported", value: stats.problems, Icon: TriangleAlert, href: "/pwa-admin/problems" },
    { label: "Workers to verify", value: stats.pendingWorkers, Icon: ShieldAlert, href: "/pwa-admin/workers" },
    { label: "Workers", value: stats.workers, Icon: HardHat, href: "/pwa-admin/workers" },
    { label: "Customers", value: stats.customers, Icon: Users, href: "/pwa-admin/customers" },
  ];
  return (
    <>
      <PageTitle title={`Hello, ${me.name.split(" ")[0]}`} subtitle="What is happening in the app right now." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {cards.map(({ label, value, Icon, href }) => (
          <Link key={label} href={href} className="rounded-3xl bg-white p-5 transition hover:bg-teal-50">
            <Icon className="h-6 w-6 text-teal-600" />
            <p className="mt-4 text-3xl font-bold text-navy-900">{value}</p>
            <p className="mt-0.5 text-sm text-navy-500">{label}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
