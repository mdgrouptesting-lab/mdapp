import { Building2, Check, ChevronRight, CreditCard, Lock, ShieldCheck, Smartphone, Wallet, X } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Linking, Modal, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { SITE_URL } from "@/lib/api";
import { paymentMode, pricing } from "@/lib/config";
import { authedApi } from "@/lib/firebase";
import { tw } from "@/lib/tw";
import { useAuth } from "./AuthProvider";
import { Btn, errorText, Gradient, Ic, Input, LogoMark, Row, Spinner, T, Tap } from "./ui";

const PAID = "Payment successful! Your membership is now active.";
type Order = { orderId: string; amount: number; currency: string; keyId: string; name: string; email: string; phone: string; description: string };

const methods = [
  { key: "upi", label: "UPI", hint: "Google Pay, PhonePe, Paytm & more", Icon: Smartphone },
  { key: "card", label: "Card", hint: "Visa, Mastercard, RuPay", Icon: CreditCard },
  { key: "netbanking", label: "Netbanking", hint: "All Indian banks", Icon: Building2 },
  { key: "wallet", label: "Wallet", hint: "Paytm, Mobikwik & more", Icon: Wallet },
] as const;

/**
 * TEMPORARY test checkout (paymentMode "demo" in lib/config.ts): charges nothing and activates
 * the membership on the server — the same behaviour as the web app.
 */
function DemoCheckout({ amount, description, name, contact, onClose, onSuccess }: { amount: number; description: string; name?: string; contact?: string; onClose: () => void; onSuccess: () => void }) {
  const insets = useSafeAreaInsets();
  const [method, setMethod] = useState<(typeof methods)[number]["key"]>("upi");
  const [upi, setUpi] = useState("");
  const [step, setStep] = useState<"choose" | "processing" | "success">("choose");
  const [paymentId, setPaymentId] = useState("");
  const [error, setError] = useState("");

  async function pay() {
    setError("");
    setStep("processing");
    try {
      const [res] = await Promise.all([authedApi("/api/payment/demo", { method: "POST", body: {} }), new Promise((r) => setTimeout(r, 1600))]);
      setPaymentId(String(res.paymentId || ""));
      setStep("success");
    } catch (e) {
      setError(errorText(e, "Payment failed"));
      setStep("choose");
    }
  }

  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="slide" onRequestClose={() => (step === "choose" ? onClose() : step === "success" ? onSuccess() : undefined)}>
      <KeyboardAvoidingView behavior="padding" style={tw`flex-1 items-center justify-end bg-navy-950/70`}>
        <View style={[tw`w-full overflow-hidden rounded-t-3xl bg-white`, { maxWidth: 384, flexShrink: 1 }]}>
          <View style={tw`px-5 pb-5 pt-4`}>
            <Gradient c="from-navy-800 to-navy-950" />
            <Row style={{ gap: 12 }}>
              <LogoMark size={44} />
              <View style={{ flex: 1 }}>
                <T s="font-semibold text-white">MD Group</T>
                <T numberOfLines={1} s="text-xs text-navy-200">
                  {description}
                </T>
              </View>
              {step === "choose" && (
                <Tap onPress={onClose} accessibilityLabel="Close" hitSlop={8} s="h-8 w-8 items-center justify-center rounded-full bg-white/10">
                  <Ic i={X} c="#fff" />
                </Tap>
              )}
            </Row>
            <Row s="mt-4 items-end justify-between" style={{ gap: 12 }}>
              <View>
                <T s="text-xs text-navy-300">Amount to pay</T>
                <T s="font-display text-3xl text-white">₹{amount}.00</T>
              </View>
              <View style={{ flexShrink: 1, alignItems: "flex-end", gap: 4 }}>
                <View style={tw`rounded-full bg-amber-400 px-2 py-0.5`}>
                  <T s="text-[10px] leading-4 font-bold uppercase tracking-wider text-navy-950">Test mode</T>
                </View>
                {!!(name || contact) && (
                  <T numberOfLines={2} s="text-right text-xs text-navy-300">
                    {[name, contact].filter(Boolean).join("\n")}
                  </T>
                )}
              </View>
            </Row>
          </View>

          {step === "success" ? (
            <View style={[tw`items-center px-6 pt-8`, { paddingBottom: 32 + insets.bottom }]}>
              <View style={tw`h-20 w-20 items-center justify-center rounded-full bg-emerald-500`}>
                <Ic i={Check} size={40} c="#fff" w={3} />
              </View>
              <T s="mt-5 text-xl font-bold">Payment successful</T>
              <T s="mt-1 text-sm text-navy-500">₹{amount} paid to MD Group</T>
              {!!paymentId && <T s="mt-3 font-mono text-xs text-navy-400">Payment ID: {paymentId}</T>}
              <Btn label="Continue to dashboard" onPress={onSuccess} s="mt-6 w-full" />
            </View>
          ) : step === "processing" ? (
            <View style={[tw`items-center px-6 pt-14`, { paddingBottom: 56 + insets.bottom }]}>
              <Spinner />
              <T s="mt-4 font-semibold">Processing payment…</T>
              <T s="mt-1 text-sm text-navy-500">Please don't close this window</T>
            </View>
          ) : (
            <ScrollView style={{ flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={[tw`p-4`, { paddingBottom: 16 + insets.bottom }]}>
              <T s="px-1 pb-2 text-xs font-bold uppercase tracking-wider text-navy-400">Payment options</T>
              <View style={{ gap: 8 }}>
                {methods.map(({ key, label, hint, Icon }) => (
                  <Tap key={key} onPress={() => setMethod(key)} accessibilityState={{ selected: method === key }} s={`flex-row items-center rounded-2xl border-2 px-3 py-3 ${method === key ? "border-brand-500 bg-brand-50" : "border-navy-100"}`} style={{ gap: 12 }}>
                    <View style={tw`h-10 w-10 items-center justify-center rounded-xl bg-navy-50`}>
                      <Ic i={Icon} size={20} c="navy-700" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <T s="text-sm font-semibold">{label}</T>
                      <T numberOfLines={1} s="text-xs text-navy-500">
                        {hint}
                      </T>
                    </View>
                    <Ic i={ChevronRight} c="navy-300" />
                  </Tap>
                ))}
              </View>
              {method === "upi" && <Input s="mt-3" value={upi} onChangeText={setUpi} autoCapitalize="none" placeholder="UPI ID (e.g. name@upi) — optional in test mode" />}
              {!!error && <T s="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</T>}
              <Btn size="lg" label={`Pay ₹${amount}`} icon={Lock} onPress={pay} s="mt-4" />
              <Row s="mt-3 justify-center" style={{ gap: 6 }}>
                <Ic i={ShieldCheck} size={14} c="navy-400" />
                <T s="text-[11px] leading-4 text-navy-400">Test payment — no money is charged</T>
              </Row>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** Real Razorpay checkout (paymentMode "razorpay"), run in a WebView and verified by our server. */
function RazorpayCheckout({ order, onResult }: { order: Order; onResult: (r: { ok?: Record<string, string>; error?: string }) => void }) {
  const insets = useSafeAreaInsets();
  const options = {
    key: order.keyId, amount: order.amount, currency: order.currency, order_id: order.orderId, name: "MD Group", description: order.description,
    image: `${SITE_URL}/icons/icon-192.png`, prefill: { name: order.name, email: order.email, contact: order.phone }, theme: { color: "#f98207" },
  };
  const json = JSON.stringify(options).replace(/</g, "\\u003c");
  const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>
<script>var send=function(o){window.ReactNativeWebView.postMessage(JSON.stringify(o))}</script>
<script src="https://checkout.razorpay.com/v1/checkout.js" onerror="send({error:'Could not load payment window. Check your internet connection.'})"></script>
<script>if(window.Razorpay){var o=${json},last="";o.handler=function(r){send({ok:r})};o.modal={ondismiss:function(){send({error:last})}};
var r=new Razorpay(o);r.on("payment.failed",function(x){last=(x.error&&x.error.description)||"Payment failed"});r.open()}</script></body></html>`;
  return (
    <Modal visible animationType="slide" onRequestClose={() => onResult({ error: "" })}>
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom, backgroundColor: "#fff" }}>
        <WebView
          source={{ html, baseUrl: SITE_URL }}
          originWhitelist={["*"]}
          setSupportMultipleWindows={false}
          // UPI apps open outside the WebView
          onShouldStartLoadWithRequest={(r) => {
            if (/^(https?|about|data|blob):/.test(r.url)) return true;
            void Linking.openURL(r.url).catch(() => {});
            return false;
          }}
          onMessage={(e) => onResult(JSON.parse(e.nativeEvent.data))}
        />
      </View>
    </Modal>
  );
}

export function PayButton({ label, s, onDone, onOpen, onClose }: {
  label: string; s?: string; onDone: (ok: boolean, msg: string) => void;
  /** checkout opened / closed — lets parents keep this button mounted while it shows */
  onOpen?: () => void; onClose?: () => void;
}) {
  const { profile } = useAuth();
  const plan = pricing[profile?.role === "worker" ? "worker" : "client"];
  const [demo, setDemo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);

  async function pay() {
    onOpen?.();
    if (paymentMode === "demo") return setDemo(true);
    setBusy(true);
    try {
      setOrder(await authedApi<Order>("/api/payment/create-order", { method: "POST", body: {} }));
    } catch (e) {
      onDone(false, errorText(e, "Payment failed"));
      setBusy(false);
      onClose?.();
    }
  }

  async function finish(r: { ok?: Record<string, string>; error?: string }) {
    setOrder(null);
    if (r.ok) {
      try {
        await authedApi("/api/payment/verify", { method: "POST", body: r.ok });
        onDone(true, PAID);
      } catch (e) {
        onDone(false, errorText(e, "Verification failed. Contact MD Group with your payment ID."));
      }
    } else if (r.error) onDone(false, r.error);
    setBusy(false);
    onClose?.();
  }

  return (
    <>
      <Btn size="lg" label={label} icon={CreditCard} busy={busy} onPress={pay} s={s} />
      {demo && (
        <DemoCheckout
          amount={plan.amount}
          description={plan.label}
          name={profile?.name}
          contact={profile?.phone}
          onClose={() => {
            setDemo(false);
            onClose?.();
          }}
          onSuccess={() => {
            setDemo(false);
            onDone(true, PAID);
            onClose?.();
          }}
        />
      )}
      {order && <RazorpayCheckout order={order} onResult={finish} />}
    </>
  );
}
