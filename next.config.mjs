/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "*.firebasestorage.app" },
    ],
  },
  // the main website and the PWA each have their own admin panel
  async redirects() {
    return [
      // customers, workers, jobs and payments exist only in the app admin
      { source: "/admin-main/clients", destination: "/pwa-admin/customers", permanent: false },
      { source: "/admin-main/workers", destination: "/pwa-admin/workers", permanent: false },
      { source: "/admin-main/payments", destination: "/pwa-admin/payments", permanent: false },
      { source: "/admin-main/requests", destination: "/pwa-admin/problems", permanent: false },
      { source: "/admin", destination: "/admin-main", permanent: false },
      { source: "/admin/main", destination: "/admin-main", permanent: false },
      { source: "/admin/home-requests", destination: "/pwa-admin/requests", permanent: false },
      { source: "/admin-main/pwa-admins", destination: "/pwa-admin/logins", permanent: false },
      { source: "/admin/:path*", destination: "/admin-main/:path*", permanent: false },
      { source: "/pwa/admin", destination: "/pwa-admin", permanent: false },
      { source: "/pwaadmin", destination: "/pwa-admin", permanent: false },
    ];
  },
  serverExternalPackages: ["firebase-admin", "razorpay", "nodemailer"],
};

export default nextConfig;
