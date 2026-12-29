import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Calendar } from "lucide-react-native";
import { useState } from "react";
import { Platform, View } from "react-native";
import { tw } from "@/lib/tw";
import { Btn, Ic, T, Tap } from "./ui";

const toYmd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromYmd = (s: string) => (s ? new Date(`${s}T00:00:00`) : new Date());

/** Date input that opens the phone's own date picker. Value is YYYY-MM-DD. */
export function DateField({ value, min, onChange, compact }: { value: string; min: string; onChange: (v: string) => void; compact?: boolean }) {
  const [ios, setIos] = useState(false);
  const open = () => {
    if (Platform.OS !== "android") return setIos((o) => !o);
    DateTimePickerAndroid.open({ mode: "date", value: fromYmd(value), minimumDate: fromYmd(min), onChange: (e, d) => e.type === "set" && d && onChange(toYmd(d)) });
  };
  const shown = value ? fromYmd(value).toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" }) : "dd/mm/yyyy";
  return (
    <View>
      <Tap onPress={open} accessibilityLabel={`Date: ${shown}`} s={`flex-row items-center rounded-xl border border-navy-100 bg-white px-4 ${compact ? "py-1.5" : ""}`} style={{ gap: 8, minHeight: compact ? undefined : 46 }}>
        <T s={`text-sm ${compact ? "" : "flex-1"} ${value ? "" : "text-navy-300"}`}>{shown}</T>
        <Ic i={Calendar} c="navy-500" />
      </Tap>
      {ios && (
        <View style={tw`mt-2`}>
          <DateTimePicker mode="date" display="inline" value={fromYmd(value)} minimumDate={fromYmd(min)} onChange={(_, d) => d && onChange(toYmd(d))} />
          <Btn v="outline" size="sm" label="Done" onPress={() => setIos(false)} s="self-end" />
        </View>
      )}
    </View>
  );
}
