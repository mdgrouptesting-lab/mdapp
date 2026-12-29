import { Check, CreditCard, RefreshCw, X } from "@/lib/icons";
import { useCallback, useEffect, useState } from "react";
import { Image, Linking, Modal, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { SITE_URL } from "@/lib/api";
import { paymentMode, pricing } from "@/lib/config";
import { authedApi } from "@/lib/firebase";
import { tw } from "@/lib/tw";
import { useAuth } from "./AuthProvider";
import { B, Btn, errorText, Gradient, Ic, LogoMark, Row, Spinner, T, Tap } from "./ui";

const PAID = "Payment successful! Your membership is now active.";
type Order = { orderId: string; amount: number; currency: string; keyId: string; name: string; email: string; phone: string; description: string };

type Due = { amount: number; description: string; qr: string; upiId: string; payeeName: string; sample: boolean; test: boolean };

/**
 * The payment window for every payment in the app: a QR code with the amount already inside, made by the
 * server from the UPI ID set in the app admin → Payments. While paymentMode is "demo" (lib/config.ts)
 * Pass / Failure buttons under it decide the result — the same behaviour as the web app.
 */
export function QrCheckout({ bookingId, amount, description, doneLabel, onClose, onSuccess }: {
  /** pays this finished booking; without it, the signed-in user's own membership */
  bookingId?: string;
  /** shown until the server answers with the exact payment */
  amount: number; description: string; doneLabel: string; onClose: () => void; onSuccess: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [due, setDue] = useState<Due | null>(null);
  const [step, setStep] = useState<"scan" | "processing" | "success" | "failed">("scan");
  const [paymentId, setPaymentId] = useState("");
  const [error, setError] = useState("");
  const total = due?.amount ?? amount;

  const load = useCallback(async () => {
    setError("");
    try {
      setDue(await authedApi<Due>(`/api/payment/qr${bookingId ? `?bookingId=${encodeURIComponent(bookingId)}` : ""}`));
    } catch (e) {
      setError(errorText(e, "Could not load the QR code"));
    }
  }, [bookingId]);
  useEffect(() => void load(), [load]);

  async function pass() {
    setError("");
    setStep("processing");
    try {
      const [res] = await Promise.all([authedApi("/api/payment/demo", { method: "POST", body: bookingId ? { bookingId, amount: total } : {} }), new Promise((r) => setTimeout(r, 1200))]);
      setPaymentId(String(res.paymentId || ""));
      setStep("success");
    } catch (e) {
      setError(errorText(e, "Payment failed"));
      setStep("failed");
    }
  }

  const back = () => (step === "success" ? onSuccess() : step === "processing" ? undefined : onClose());

  return (
    <Modal transparent visible statusBarTranslucent navigationBarTranslucent animationType="slide" onRequestClose={back}>
      <View style={[tw`flex-1 items-center justify-end bg-navy-950/70`, { paddingTop: insets.top }]}>
        <View style={[tw`w-full overflow-hidden rounded-t-3xl bg-white`, { maxWidth: 384, flexShrink: 1 }]}>
          <View style={tw`px-5 pb-5 pt-4`}>
            <Gradient c="from-navy-800 to-navy-950" />
            <Row style={{ gap: 12 }}>
              <LogoMark size={44} />
              <View style={{ flex: 1 }}>
                <T s="font-semibold text-white">MD Group</T>
                <T numberOfLines={1} s="text-xs text-navy-200">
                  {due?.description ?? description}
                </T>
              </View>
              {(step === "scan" || step === "failed") && (
                <Tap onPress={onClose} accessibilityLabel="Close" hitSlop={8} s="h-9 w-9 items-center justify-center rounded-full bg-white/10">
                  <Ic i={X} c="#fff" />
                </Tap>
              )}
            </Row>
            <Row s="mt-4 items-end justify-between" style={{ gap: 12 }}>
              <View>
                <T s="text-xs text-navy-300">Amount to pay</T>
                <T s="font-display text-3xl text-white">₹{total}</T>
              </View>
              {due?.test && (
                <View style={tw`rounded-full bg-amber-400 px-2 py-0.5`}>
                  <T s="text-[10px] leading-4 font-bold uppercase tracking-wider text-navy-950">Test mode</T>
                </View>
              )}
            </Row>
          </View>

          {step === "success" ? (
            <View style={[tw`items-center px-6 pt-8`, { paddingBottom: 32 + insets.bottom }]}>
              <View style={tw`h-20 w-20 items-center justify-center rounded-full bg-emerald-500`}>
                <Ic i={Check} size={40} c="#fff" w={3} />
              </View>
              <T s="mt-5 text-xl font-bold">Payment successful</T>
              <T s="mt-1 text-sm text-navy-500">₹{total} paid to MD Group</T>
              {!!paymentId && <T s="mt-3 font-mono text-xs text-navy-400">Payment ID: {paymentId}</T>}
              <Btn label={doneLabel} onPress={onSuccess} s="mt-6 w-full" />
            </View>
          ) : step === "failed" ? (
            <View style={[tw`items-center px-6 pt-8`, { paddingBottom: 24 + insets.bottom }]}>
              <View style={tw`h-20 w-20 items-center justify-center rounded-full bg-rose-500`}>
                <Ic i={X} size={40} c="#fff" w={3} />
              </View>
              <T s="mt-5 text-xl font-bold">Payment failed</T>
              <T s="mt-1 text-center text-sm text-navy-500">{error || `₹${total} is still to be paid.`}</T>
              <Btn
                label="Try again"
                icon={RefreshCw}
                onPress={() => {
                  setStep("scan");
                  void load();
                }}
                s="mt-6 w-full"
              />
              <Tap onPress={onClose} s="mt-2 rounded-lg px-4 py-2">
                <T s="text-sm font-semibold text-navy-500">Close</T>
              </Tap>
            </View>
          ) : step === "processing" ? (
            <View style={[tw`items-center px-6 pt-14`, { paddingBottom: 56 + insets.bottom }]}>
              <Spinner />
              <T s="mt-4 font-semibold">Processing payment…</T>
              <T s="mt-1 text-sm text-navy-500">Please don't close this window</T>
            </View>
          ) : (
            <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={[tw`items-center p-5`, { paddingBottom: 20 + insets.bottom }]}>
              <T s="text-center font-semibold">Scan with any UPI app to pay ₹{total}</T>
              <View style={[tw`mt-3 items-center justify-center rounded-3xl border border-navy-100 bg-white p-3`, { width: 240, height: 240 }]}>
                {due ? (
                  <Image source={{ uri: due.qr }} accessibilityLabel={`QR code to pay ₹${total}`} style={{ width: 214, height: 214 }} />
                ) : error ? (
                  <View style={{ alignItems: "center", gap: 12 }}>
                    <T s="text-center text-sm text-rose-700">{error}</T>
                    <Btn v="outline" size="sm" icon={RefreshCw} label="Try again" onPress={load} />
                  </View>
                ) : (
                  <Spinner />
                )}
              </View>
              {due &&
                (due.sample ? (
                  <T s="mt-3 text-center text-sm text-navy-500">Sample QR code. MD Group has not added its payment QR yet.</T>
                ) : (
                  <>
                    <T s="mt-3 text-center text-sm text-navy-500">
                      Paying to <B>{due.payeeName}</B>
                    </T>
                    <T s="text-center text-xs text-navy-500">{due.upiId}</T>
                  </>
                ))}
              {due?.test && (
                <View style={tw`mt-4 w-full border-t border-navy-100 pt-4`}>
                  <T s="text-center text-xs text-navy-500">Test mode: choose the payment result</T>
                  <Row s="mt-2" style={{ gap: 12 }}>
                    <Tap onPress={pass} s="items-center rounded-xl bg-emerald-600 py-3.5" style={{ flex: 1 }} ripple="rgba(255,255,255,.25)">
                      <T s="font-semibold text-white">Pass</T>
                    </Tap>
                    <Tap onPress={() => setStep("failed")} s="items-center rounded-xl bg-rose-600 py-3.5" style={{ flex: 1 }} ripple="rgba(255,255,255,.25)">
                      <T s="font-semibold text-white">Failure</T>
                    </Tap>
                  </Row>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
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
        <QrCheckout
          amount={plan.amount}
          description={plan.label}
          doneLabel="Continue to dashboard"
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
