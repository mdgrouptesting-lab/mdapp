import { Building2, FlaskConical, House, Layers, Map, Ruler, Sofa, type LucideIcon } from "lucide-react-native";
import type { Service } from "@/lib/services";
import { Ic } from "./ui";

const icons: Record<Service["icon"], LucideIcon> = { building: Building2, ruler: Ruler, layers: Layers, map: Map, flask: FlaskConical, home: House, sofa: Sofa };
export const ServiceIcon = ({ name, size, c }: { name: Service["icon"]; size: number; c: string }) => <Ic i={icons[name] ?? Building2} size={size} c={c} />;
