import { Check, IndianRupee } from "@/lib/icons";
import { View } from "react-native";
import { experienceOptions, radiusOptions, trades } from "@/lib/trades";
import { tw } from "@/lib/tw";
import { TradeTileArt } from "./TradeArt";
import { Choice, Grid, Ic, Input, T, Tap } from "./ui";

/** Tap-to-select skill tiles (the 10 trades). */
export function SkillPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <Grid cols={2} gap={10}>
      {trades.map((t) => {
        const on = value.includes(t.slug);
        return (
          <Tap
            key={t.slug}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(on ? value.filter((x) => x !== t.slug) : [...value, t.slug])}
            ripple="rgba(255,255,255,.2)"
            s={`justify-end overflow-hidden rounded-2xl border-4 p-2.5 ${on ? "border-brand-500" : "border-white"}`}
            style={{ aspectRatio: 4 / 3 }}
          >
            <TradeTileArt trade={t} />
            <T s="text-sm font-bold leading-tight text-white">{t.title}</T>
            <View style={tw.style("absolute right-2 top-2 h-6 w-6 items-center justify-center rounded-full border-2 border-white", on ? "bg-brand-500" : "bg-black/30")}>{on && <Ic i={Check} size={12} c="#fff" w={3} />}</View>
          </Tap>
        );
      })}
    </Grid>
  );
}

export function PillPicker({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <View style={[tw`flex-row flex-wrap`, { gap: 8 }]}>
      {options.map((x) => (
        <Choice key={x} on={value === x} label={x} onPress={() => onChange(x)} s="rounded-full border px-3.5 py-2" onS="border-navy-900 bg-navy-900" offS="border-navy-200 bg-white" textS="text-sm font-medium" />
      ))}
    </View>
  );
}
export const ExperiencePicker = (p: { value: string; onChange: (v: string) => void }) => <PillPicker options={experienceOptions} {...p} />;

export function RadiusPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <Grid cols={5} gap={8}>
      {radiusOptions.map((km) => (
        <Choice key={km} on={value === km} label={`${km} km`} onPress={() => onChange(km)} s="items-center rounded-xl border-2 py-2.5" onS="border-brand-500 bg-brand-500" offS="border-navy-100 bg-white" textS="text-sm font-bold" />
      ))}
    </Grid>
  );
}

/** Worker's charge in ₹, what customers pay for a booking — blank means "on inspection". */
export function ChargeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <View>
      <View style={tw`justify-center`}>
        <Input keyboardType="number-pad" value={value} onChangeText={(v) => onChange(v.replace(/\D/g, "").slice(0, 6))} placeholder="e.g. 200" style={{ paddingLeft: 36 }} />
        <Ic i={IndianRupee} c="navy-400" style={{ position: "absolute", left: 14 }} />
      </View>
      <T s="mt-1 text-xs text-navy-400">Customers see this and pay it in the app after the job. Leave blank for “on inspection” and enter the amount when the work is done.</T>
    </View>
  );
}
