import { CalendarClock, CircleCheck, ClipboardList, IndianRupee, Phone, QrCode, RefreshCw, X } from "@/lib/icons";
import { useCallback, useState } from "react";
import { View } from "react-native";
import { authedApi } from "@/lib/firebase";
import { push } from "@/lib/nav";
import { tradeBySlug, type Booking } from "@/lib/trades";
import { tw } from "@/lib/tw";
import { usePolling } from "@/lib/usePolling";
import { formatDate } from "@/lib/utils";
import { QrCheckout } from "./Payment";
import { PhotoGrid } from "./Photos";
import { TradeBadge } from "./TradeArt";
import { B, Badge, Btn, Card, confirm, errorText, Ic, Loading, Notice, openUrl, Row, T, Tap } from "./ui";

const when = (b: Booking) => [b.preferredDate ? formatDate(new Date(`${b.preferredDate}T00:00:00`)) : "", b.timeSlot].filter(Boolean).join(" · ");

const statusText: Record<string, (b: Booking) => string> = {
  pending: (b) => `Waiting for ${b.workerName} to reply`,
  accepted: (b) => `${b.workerName} accepted — they will contact you`,
  declined: (b) => `${b.workerName} can't take this job`,
  completed: () => "Work done",
  cancelled: () => "You cancelled this request",
};

/** The money part of a booking: its price, then a Pay button once the work is done, then the receipt. */
function BookingPay({ b, onPay }: { b: Booking; onPay: () => void }) {
  if (b.paid)
    return (
      <Row s="mt-3 rounded-xl bg-emerald-50 px-3 py-2.5" style={{ gap: 8 }}>
        <Ic i={CircleCheck} c="emerald-800" />
        <T s="flex-1 text-sm font-semibold text-emerald-800">
          Paid ₹{b.amount} in the app{b.paidAt ? ` · ${formatDate(new Date(b.paidAt))}` : ""}
          {b.paymentTest ? " · test" : ""}
        </T>
      </Row>
    );
  if (b.status === "completed" && b.amount)
    return (
      <View style={tw`mt-3 rounded-2xl bg-brand-50 p-4`}>
        <T s="text-sm text-navy-700">{b.workerName} finished the work. Please pay here in the app, not by cash or to a personal UPI.</T>
        <Btn size="lg" icon={QrCode} label={`Pay ₹${b.amount}`} onPress={onPay} s="mt-3" />
      </View>
    );
  if (b.status === "completed") return <T s="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900">{b.workerName} still has to enter the amount. The Pay button appears here after that.</T>;
  if (b.status !== "pending" && b.status !== "accepted") return null;
  return (
    <Row s="mt-3" style={{ gap: 8 }}>
      <Ic i={IndianRupee} c="brand-500" />
      <T s="flex-1 text-sm text-navy-700">
        {b.amount ? (
          <>
            <B>₹{b.amount}</B>, pay here in the app after the work is done
          </>
        ) : (
          "Price after inspection, pay here in the app after the work is done"
        )}
      </T>
    </Row>
  );
}

/** Customer dashboard: booking requests sent to workers. */
export function CustomerBookings() {
  const [items, setItems] = useState<Booking[] | null>(null);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState<Booking | null>(null);
  const load = useCallback(async () => {
    try {
      setItems((await authedApi<{ items?: Booking[] }>("/api/bookings?as=customer")).items ?? []);
      setError("");
    } catch (e) {
      setError(errorText(e, "Could not load requests"));
      setItems((d) => d ?? []);
    }
  }, []);
  // with an accepted job, check often so Pay shows up as soon as the work is marked done
  usePolling(load, items?.some((b) => b.status === "accepted") ? 10000 : 60000);
  const closePay = () => {
    setPaying(null);
    void load();
  };

  async function cancel(b: Booking) {
    if (!(await confirm(`Cancel your ${b.tradeTitle} request to ${b.workerName}?`))) return;
    try {
      await authedApi("/api/bookings", { method: "PATCH", body: { id: b.id, action: "cancel" } });
      await load();
    } catch (e) {
      setError(errorText(e, "Could not cancel"));
    }
  }

  return (
    <Card s="p-6">
      <Row s="justify-between">
        <Row style={{ gap: 8 }}>
          <Ic i={ClipboardList} size={20} c="brand-500" />
          <T accessibilityRole="header" s="text-xl font-bold">
            My bookings
          </T>
        </Row>
        <Tap onPress={load} accessibilityLabel="Refresh" hitSlop={8} s="rounded-full p-2">
          <Ic i={RefreshCw} c="navy-400" />
        </Tap>
      </Row>
      {!!error && (
        <Notice type="error" s="mt-4">
          {error}
        </Notice>
      )}
      {items === null ? (
        <Loading />
      ) : items.length === 0 ? (
        <View style={tw`items-center py-10`}>
          <T s="font-semibold">No bookings yet</T>
          <T s="mt-1 text-center text-sm text-navy-500">Find a plumber, electrician or other worker near you.</T>
          <Btn label="Home solutions" onPress={() => push("/home")} s="mt-4" />
        </View>
      ) : (
        <View style={[tw`mt-5`, { gap: 12 }]}>
          {items.map((b) => {
            const t = tradeBySlug(b.trade);
            const live = b.status === "pending" || b.status === "accepted";
            return (
              <View key={b.id} style={tw`rounded-2xl border border-navy-100 p-4`}>
                <View style={[tw`flex-row items-start`, { gap: 12 }]}>
                  {t && <TradeBadge trade={t} size={44} />}
                  <View style={{ flex: 1 }}>
                    <View style={[tw`flex-row flex-wrap items-center`, { columnGap: 8, rowGap: 4 }]}>
                      <T s="font-semibold">
                        {b.tradeTitle} · {b.workerName}
                      </T>
                      <Badge value={b.status} />
                    </View>
                    <T s="text-sm text-navy-500">{statusText[b.status]?.(b) ?? b.status}</T>
                    <T s="text-xs text-navy-400">Sent {b.createdAt ? formatDate(new Date(b.createdAt), true) : ""}</T>
                  </View>
                </View>
                {!!b.problem && (
                  <T numberOfLines={2} s="mt-3 text-sm text-navy-700">
                    {b.problem}
                  </T>
                )}
                {b.postponed && !!b.preferredDate && live && (
                  <Row s="mt-3 rounded-xl bg-amber-50 px-3 py-2" style={{ gap: 8 }}>
                    <Ic i={CalendarClock} c="amber-900" />
                    <T s="flex-1 text-sm text-amber-900">
                      {b.workerName} moved the visit to <B>{when(b)}</B>
                    </T>
                  </Row>
                )}
                {!!b.photos?.length && (
                  <View style={tw`mt-3`}>
                    <PhotoGrid urls={b.photos} />
                  </View>
                )}
                {!!b.workerNote && (
                  <T s="mt-2 rounded-xl bg-navy-50 px-3 py-2 text-sm text-navy-700">
                    “{b.workerNote}” — {b.workerName}
                  </T>
                )}
                <BookingPay b={b} onPay={() => setPaying(b)} />
                {(!!b.workerPhone || live) && (
                  <View style={[tw`mt-3 flex-row flex-wrap`, { gap: 8 }]}>
                    {!!b.workerPhone && <Btn size="sm" icon={Phone} label={`Call ${b.workerName.split(/\s+/)[0]}`} onPress={() => openUrl(`tel:${b.workerPhone!.replace(/[^\d+]/g, "")}`)} />}
                    {live && <Btn v="outline" size="sm" icon={X} label="Cancel" onPress={() => cancel(b)} />}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
      {paying && <QrCheckout bookingId={paying.id} amount={paying.amount ?? 0} description={`${paying.tradeTitle} · ${paying.workerName}`} doneLabel="Back to my bookings" onClose={closePay} onSuccess={closePay} />}
    </Card>
  );
}
