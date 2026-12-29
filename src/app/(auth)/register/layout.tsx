import { AppOnly } from "@/components/app/AppOnly";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <AppOnly>{children}</AppOnly>;
}
