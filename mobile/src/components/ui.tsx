import { LinearGradient } from "expo-linear-gradient";
import { ChevronDown, X, type LucideIcon } from "@/lib/icons";
import { Children, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator, Alert as NativeAlert, Animated, Easing, Image, KeyboardAvoidingView, Linking, Modal, PanResponder, Platform, Pressable, ScrollView,
  Text, TextInput, View, useWindowDimensions, type PressableProps, type ScrollViewProps, type StyleProp, type TextInputProps, type TextProps, type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Defs, Path, Pattern, Polygon, RadialGradient, Rect, Stop, Circle } from "react-native-svg";
import { APP_BG, color, gradientOf, shadow, tw } from "@/lib/tw";

/* ------------------------------------------------------------------ helpers */

export const openUrl = (url: string) => void Linking.openURL(url).catch(() => NativeAlert.alert("Could not open", "No app on this phone can open this link."));

export const confirm = (message: string, yes = "Yes") =>
  new Promise<boolean>((resolve) =>
    NativeAlert.alert("MD Group", message, [{ text: "No", style: "cancel", onPress: () => resolve(false) }, { text: yes, onPress: () => resolve(true) }], { cancelable: true, onDismiss: () => resolve(false) }),
  );

export const errorText = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback);

/* --------------------------------------------------------------------- text */

/** Block of text with the web app's defaults (16/24, navy-900). `s` = Tailwind classes. */
export function T({ s, style, ...p }: TextProps & { s?: string }) {
  return <Text maxFontSizeMultiplier={1.25} {...p} style={[{ includeFontPadding: false }, tw`text-base text-navy-900`, s ? tw.style(s) : null, style]} />;
}
/** Inline piece inside a <T>: inherits everything it does not set. */
export const Sp = ({ s, ...p }: TextProps & { s?: string }) => <Text {...p} style={s ? tw.style(s) : undefined} />;
export const B = ({ s, ...p }: TextProps & { s?: string }) => <Text {...p} style={tw.style("font-bold", s)} />;

/** Icon by Tailwind colour name. */
export const Ic = ({ i: Icon, size = 16, c = "navy-900", w = 2, style }: { i: LucideIcon; size?: number; c?: string; w?: number; style?: StyleProp<ViewStyle> }) => (
  <Icon size={size} color={color(c)} strokeWidth={w} style={style as never} />
);

/* ------------------------------------------------------------------ layout */

export function Row({ s, style, children }: { s?: string; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  return <View style={[tw.style("flex-row items-center", s), style]}>{children}</View>;
}

/** Equal-width columns (CSS grid). */
export function Grid({ cols, gap = 8, s, children }: { cols: number; gap?: number; s?: string; children: React.ReactNode }) {
  const items = Children.toArray(children);
  const rows: React.ReactNode[][] = [];
  for (let i = 0; i < items.length; i += cols) rows.push(items.slice(i, i + cols));
  return (
    <View style={[tw.style(s), { gap }]}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: "row", gap }}>
          {Array.from({ length: cols }, (_, j) => (
            <View key={j} style={{ flex: 1, minWidth: 0 }}>
              {r[j] ?? null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

/** Scrolling screen body. */
export function Screen({ children, s, ...p }: ScrollViewProps & { s?: string }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: APP_BG }} contentContainerStyle={tw.style("pb-8", s)} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} {...p}>
      {children}
    </ScrollView>
  );
}

export const Card = ({ s, style, children }: { s?: string; style?: StyleProp<ViewStyle>; children: React.ReactNode }) => (
  <View style={[tw.style("rounded-2xl border border-navy-100 bg-white", s), { boxShadow: shadow.card }, style]}>{children}</View>
);
/** Borderless rounded card used on the Home solutions screens. */
export const Soft = ({ s, style, children }: { s?: string; style?: StyleProp<ViewStyle>; children: React.ReactNode }) => (
  <View style={[tw.style("rounded-3xl bg-white p-5", s), { boxShadow: shadow.soft }, style]}>{children}</View>
);

/* ------------------------------------------------------------- pressables */

/** Pressable with the Material ripple, clipped to its rounded corners. */
export function Tap({ s, style, ripple = "rgba(13,27,56,.14)", children, ...p }: Omit<PressableProps, "style" | "children"> & { s?: string; style?: StyleProp<ViewStyle>; ripple?: string; children?: React.ReactNode }) {
  return (
    <Pressable accessibilityRole="button" android_ripple={{ color: ripple, foreground: true }} {...p} style={({ pressed }) => [tw.style("overflow-hidden", s), style, pressed && Platform.OS === "ios" ? { opacity: 0.75 } : null]}>
      {children}
    </Pressable>
  );
}

const btn = {
  primary: { box: "", text: "text-white", ripple: "rgba(255,255,255,.25)" },
  dark: { box: "bg-navy-900", text: "text-white", ripple: "rgba(255,255,255,.2)" },
  outline: { box: "border border-navy-200 bg-white", text: "text-navy-900", ripple: "rgba(13,27,56,.12)" },
} as const;

export function Btn({ v = "primary", size = "md", label, icon, busy, disabled, onPress, s, textS }: {
  v?: keyof typeof btn; size?: "sm" | "md" | "lg"; label: string; icon?: LucideIcon; busy?: boolean; disabled?: boolean; onPress?: () => void; s?: string; textS?: string;
}) {
  const k = btn[v];
  const round = size === "sm" ? "rounded-lg" : "rounded-xl";
  const pad = size === "sm" ? "px-3 py-2" : size === "lg" ? "px-5 py-4" : "px-5 py-3";
  const textColor = tw.style(k.text, textS).color as string;
  return (
    <View style={[tw.style(round, s), v === "primary" ? { boxShadow: shadow.glow } : null, disabled || busy ? { opacity: 0.6 } : null]}>
      <Tap onPress={onPress} disabled={disabled || busy} ripple={k.ripple} accessibilityState={{ disabled: !!(disabled || busy), busy: !!busy }} s={`${round} ${k.box} ${pad} flex-row items-center justify-center`} style={{ gap: 8 }}>
        {v === "primary" && <Gradient c="from-brand-400 to-brand-600" dir="r" />}
        {busy ? <ActivityIndicator size="small" color={textColor} /> : icon ? <Ic i={icon} size={size === "lg" ? 20 : 16} c={textColor} /> : null}
        <T s={`${size === "sm" ? "text-xs" : size === "lg" ? "text-base" : "text-sm"} text-center font-semibold ${k.text} ${textS ?? ""}`} style={{ flexShrink: 1 }}>
          {label}
        </T>
      </Tap>
    </View>
  );
}

/** Small pill / tile used for single- and multi-choice pickers. */
export function Choice({ on, label, onPress, s, onS, offS, textS = "text-sm font-semibold", onText = "text-white", offText = "text-navy-700" }: {
  on: boolean; label: string; onPress: () => void; s: string; onS: string; offS: string; textS?: string; onText?: string; offText?: string;
}) {
  return (
    <Tap onPress={onPress} accessibilityState={{ selected: on }} s={`${s} ${on ? onS : offS}`}>
      <T s={`${textS} ${on ? onText : offText}`}>{label}</T>
    </Tap>
  );
}

/* -------------------------------------------------------------- decoration */

/** Fills its parent with a Tailwind gradient ("from-x via-y to-z"). */
export const Gradient = ({ c, dir = "br" }: { c: string; dir?: "br" | "r" }) => (
  <LinearGradient pointerEvents="none" colors={gradientOf(c)} start={{ x: 0, y: 0 }} end={dir === "r" ? { x: 1, y: 0 } : { x: 1, y: 1 }} style={tw`absolute inset-0`} />
);

/** .blueprint-grid */
export function Blueprint({ opacity = 0.5 }: { opacity?: number }) {
  return (
    <View pointerEvents="none" style={[tw`absolute inset-0`, { opacity }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="s" width={24} height={24} patternUnits="userSpaceOnUse">
            <Path d="M0 .5H24M.5 0V24" stroke="#7a9dd9" strokeOpacity={0.06} strokeWidth={1} />
          </Pattern>
          <Pattern id="b" width={120} height={120} patternUnits="userSpaceOnUse">
            <Path d="M0 .5H120M.5 0V120" stroke="#7a9dd9" strokeOpacity={0.12} strokeWidth={1} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#s)" />
        <Rect width="100%" height="100%" fill="url(#b)" />
      </Svg>
    </View>
  );
}

/** Soft blurred colour circle (CSS blur-3xl). `size` is the visible glow's diameter. */
export const Glow = ({ c, size, opacity, style }: { c: string; size: number; opacity: number; style: ViewStyle }) => (
  <View pointerEvents="none" style={[{ position: "absolute", width: size, height: size }, style]}>
    <Svg width={size} height={size}>
      <Defs>
        <RadialGradient id="g" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor={color(c)} stopOpacity={opacity} />
          <Stop offset="0.5" stopColor={color(c)} stopOpacity={opacity * 0.6} />
          <Stop offset="1" stopColor={color(c)} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#g)" />
    </Svg>
  </View>
);

/** Fine white dots over coloured panels. */
export const Dots = ({ opacity = 0.25 }: { opacity?: number }) => (
  <View pointerEvents="none" style={[tw`absolute inset-0`, { opacity }]}>
    <Svg width="100%" height="100%">
      <Defs>
        <Pattern id="d" width={12} height={12} patternUnits="userSpaceOnUse">
          <Circle cx={6} cy={6} r={1.1} fill="#fff" fillOpacity={0.9} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#d)" />
    </Svg>
  </View>
);

/** Hex-nut tile. */
export const Hex = ({ w, h, bg, children }: { w: number; h: number; bg: string; children: React.ReactNode }) => (
  <View style={{ width: w, height: h, alignItems: "center", justifyContent: "center" }}>
    <Svg width={w} height={h} style={tw`absolute inset-0`}>
      <Polygon points={`${w * 0.25},0 ${w * 0.75},0 ${w},${h / 2} ${w * 0.75},${h} ${w * 0.25},${h} 0,${h / 2}`} fill={color(bg)} />
    </Svg>
    {children}
  </View>
);

export function LogoMark({ size }: { size: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.22, padding: size * 0.12, backgroundColor: "#fff", overflow: "hidden" }}>
      <Image source={require("@assets/brand/md-mark.png")} style={{ width: "100%", height: "100%" }} resizeMode="contain" />
    </View>
  );
}

/* ---------------------------------------------------------------- feedback */

export const Spinner = ({ c = "navy-900", big, s }: { c?: string; big?: boolean; s?: string }) => <ActivityIndicator accessibilityLabel="Loading" size={big ? "large" : "small"} color={color(c)} style={tw.style(s)} />;

/** The MD logo building itself up from the ground, again and again. Used for every screen that is loading. */
export function LogoLoader({ width = 96, onReady }: { width?: number; onReady?: () => void }) {
  const height = Math.round((width * 226) / 512); // shape of md-mark.png
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(p, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.delay(350),
        Animated.timing(p, { toValue: 0, duration: 450, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      ]),
    );
    a.start();
    return () => a.stop();
  }, [p]);
  // the window slides up while the logo inside slides down, so the logo stands still and is uncovered from below
  const slide = (from: number) => ({ transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }] });
  const logo = require("@assets/brand/md-mark.png");
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel="Loading" style={{ width, height, overflow: "hidden" }}>
      <Image source={logo} onLoad={onReady} fadeDuration={0} style={{ width, height, opacity: 0.18 }} resizeMode="contain" />
      <Animated.View style={[{ position: "absolute", left: 0, top: 0, width, height, overflow: "hidden" }, slide(height)]}>
        <Animated.Image source={logo} fadeDuration={0} style={[{ width, height }, slide(-height)]} resizeMode="contain" />
      </Animated.View>
    </View>
  );
}
export const Loading = ({ s = "py-10" }: { s?: string }) => (
  <View style={tw.style("items-center justify-center", s)}>
    <LogoLoader />
  </View>
);

export function Skeleton({ s }: { s: string }) {
  const o = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([Animated.timing(o, { toValue: 0.5, duration: 1000, useNativeDriver: true }), Animated.timing(o, { toValue: 1, duration: 1000, useNativeDriver: true })]));
    a.start();
    return () => a.stop();
  }, [o]);
  return <Animated.View style={[tw.style(s), { opacity: o }]} />;
}

const noticeTone = {
  info: ["border-sky-200 bg-sky-50", "text-sky-800"],
  error: ["border-rose-200 bg-rose-50", "text-rose-800"],
  success: ["border-emerald-200 bg-emerald-50", "text-emerald-800"],
  warning: ["border-amber-200 bg-amber-50", "text-amber-900"],
} as const;
export const Notice = ({ type = "info", s, children }: { type?: keyof typeof noticeTone; s?: string; children: React.ReactNode }) => (
  <View accessibilityLiveRegion="polite" style={tw.style("rounded-xl border px-4 py-3", noticeTone[type][0], s)}>
    <T s={`text-sm ${noticeTone[type][1]}`}>{children}</T>
  </View>
);

const badgeTone: Record<string, string> = {
  new: "sky", contacted: "indigo", assigned: "violet", in_progress: "amber", work_submitted: "orange", completed: "emerald", cancelled: "rose", accepted: "emerald", declined: "rose",
  active: "emerald", expired: "rose", verified: "emerald", pending: "amber", rejected: "rose",
};
export function Badge({ value }: { value: string }) {
  const t = badgeTone[value];
  return (
    <View style={tw.style("self-start rounded-full border px-2.5 py-0.5", t ? `bg-${t}-50 border-${t}-200` : "bg-slate-100 border-slate-200")}>
      <T s={`text-xs font-semibold capitalize ${t ? `text-${t}-700` : "text-slate-600"}`}>{value.replace(/_/g, " ")}</T>
    </View>
  );
}

/* ------------------------------------------------------------------- forms */

export function Field({ label, right, children, s }: { label: string; right?: React.ReactNode; children: React.ReactNode; s?: string }) {
  return (
    <View style={tw.style(s)}>
      <Row s="justify-between">
        <T s="mb-1.5 text-sm font-medium text-navy-700">{label}</T>
        {right}
      </Row>
      {children}
    </View>
  );
}

export function Input({ multiline, minHeight = 46, s, style, onFocus, onBlur, ...p }: TextInputProps & { minHeight?: number; s?: string }) {
  const [focus, setFocus] = useState(false);
  return (
    <TextInput
      placeholderTextColor={color("navy-300")}
      maxFontSizeMultiplier={1.25}
      multiline={multiline}
      textAlignVertical={multiline ? "top" : "center"}
      selectionColor={color("brand-500")}
      {...p}
      onFocus={(e) => {
        setFocus(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocus(false);
        onBlur?.(e);
      }}
      style={[
        tw.style("w-full rounded-xl border bg-white px-4 text-navy-900", focus ? "border-brand-400" : "border-navy-100", s),
        { fontSize: 14, minHeight, paddingVertical: multiline ? 12 : 8, boxShadow: focus ? "0 0 0 4px #ffecc6" : undefined },
        style,
      ]}
    />
  );
}

export type Option = { value: string; label: string };

/** Looks like the web app's select; opens the choices in a bottom sheet. */
export function Select({ value, options, onChange, placeholder = "Select", title, s }: { value: string; options: Option[]; onChange: (v: string) => void; placeholder?: string; title: string; s?: string }) {
  const [open, setOpen] = useState(false);
  const shown = options.find((o) => o.value === value)?.label ?? (value || placeholder);
  return (
    <>
      <Tap onPress={() => setOpen(true)} accessibilityLabel={`${title}: ${shown}`} s={`w-full flex-row items-center rounded-xl border border-navy-100 bg-white px-4 ${s ?? ""}`} style={{ minHeight: 46, gap: 8 }}>
        <T numberOfLines={1} s="flex-1 text-sm">
          {shown}
        </T>
        <Ic i={ChevronDown} c="navy-500" />
      </Tap>
      <BottomSheet open={open} onClose={() => setOpen(false)} title={<T s="text-[22px] leading-7">{title}</T>}>
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Tap
              key={o.value || "_"}
              onPress={() => {
                onChange(o.value);
                setOpen(false);
              }}
              s={`flex-row items-center rounded-2xl px-4 py-3.5 ${on ? "bg-brand-100" : ""}`}
            >
              <T s={`flex-1 text-base ${on ? "font-semibold text-brand-900" : ""}`}>{o.label}</T>
            </Tap>
          );
        })}
      </BottomSheet>
    </>
  );
}

/* ------------------------------------------------------------------ modals */

/** Material 3 modal bottom sheet: scrim, drag handle, swipe-down to dismiss, closes on Android back. */
export function BottomSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const y = useRef(new Animated.Value(height)).current;
  const [mounted, setMounted] = useState(open);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (open) {
      setMounted(true);
      y.setValue(height);
      Animated.timing(y, { toValue: 0, duration: 320, easing: Easing.bezier(0.2, 0, 0, 1), useNativeDriver: true }).start();
    } else {
      Animated.timing(y, { toValue: height, duration: 200, useNativeDriver: true }).start(() => setMounted(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => (g.dy > 90 ? close.current() : Animated.spring(y, { toValue: 0, useNativeDriver: true }).start()),
      onPanResponderTerminate: () => Animated.spring(y, { toValue: 0, useNativeDriver: true }).start(),
    }),
  ).current;

  if (!mounted) return null;
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={tw`flex-1 items-center justify-end`}>
        <Animated.View style={[tw`absolute inset-0 bg-black/40`, { opacity: y.interpolate({ inputRange: [0, height], outputRange: [1, 0], extrapolate: "clamp" }) }]}>
          <Pressable accessibilityLabel="Close" style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>
        <Animated.View style={[tw`w-full rounded-t-[28px]`, { maxWidth: 640, maxHeight: height * 0.88, backgroundColor: APP_BG, paddingBottom: insets.bottom, transform: [{ translateY: y }], boxShadow: "0 -4px 24px rgba(0,0,0,.18)" }]}>
          <View {...pan.panHandlers} style={tw`px-6 pb-2 pt-3`}>
            <View style={tw`h-1 w-8 self-center rounded-full bg-navy-300`} />
            <View style={tw`mt-4`}>{title}</View>
          </View>
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={tw`px-2 pb-4`}>
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

/** Edit pop-up with a title bar and close button. */
export function Dialog({ onClose, title, children }: { onClose: () => void; title: string; children: React.ReactNode }) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={tw`flex-1 items-center justify-end bg-navy-950/60`}>
        <Pressable accessibilityLabel="Close" style={tw`absolute inset-0`} onPress={onClose} />
        <View style={[tw`w-full overflow-hidden rounded-t-3xl bg-white`, { maxWidth: 640, maxHeight: height * 0.92, flexShrink: 1 }]}>
          <Row s="justify-between border-b border-navy-100 px-6 py-4">
            <T s="text-lg font-bold">{title}</T>
            <Tap onPress={onClose} accessibilityLabel="Close" hitSlop={8} s="rounded-lg p-1.5">
              <Ic i={X} size={20} />
            </Tap>
          </Row>
          <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={[tw`p-6`, { paddingBottom: 24 + insets.bottom }]}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
