import * as Location from "expo-location";
import { LocateFixed, MapPin } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";
import { SITE_URL } from "@/lib/api";
import { tripuraPlaces, type GeoPoint } from "@/lib/trades";
import { tw } from "@/lib/tw";
import { Btn, Ic, Row, Select, Spinner, T } from "./ui";

/** The same Leaflet + OpenStreetMap map as the web app, inside a WebView (no Google Maps key needed). */
const html = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin=""></script>
<style>html,body,#m{margin:0;height:100%;background:#eef3fb}</style></head><body><div id="m"></div><script>
var send=function(o){window.ReactNativeWebView.postMessage(JSON.stringify(o))};
var m=L.map("m",{scrollWheelZoom:false}).setView([${tripuraPlaces[0].lat},${tripuraPlaces[0].lng}],10),pin,ring;
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:"&copy; OpenStreetMap"}).addTo(m);
m.on("click",function(e){send({lat:+e.latlng.lat.toFixed(5),lng:+e.latlng.lng.toFixed(5)})});
window.show=function(v,km){if(pin)pin.remove();if(ring)ring.remove();pin=ring=null;if(!v)return;var at=[v.lat,v.lng];
if(km){ring=L.circle(at,{radius:km*1000,color:"#f98207",weight:2,fillColor:"#f98207",fillOpacity:.15}).addTo(m);m.fitBounds(ring.getBounds(),{padding:[12,12]})}
else m.setView(at,Math.max(m.getZoom(),14));
pin=L.circleMarker(at,{radius:9,color:"#fff",weight:3,fillColor:"#0d1b38",fillOpacity:1}).addTo(m)};
send({ready:true});</script></body></html>`;

type Props = { value: GeoPoint | null; onChange: (p: GeoPoint) => void; /** draw a coverage circle of this many km */ radiusKm?: number; s?: string };

/** Pick a Tripura town, use the phone's location, or tap the map. */
export function MapPicker({ value, onChange, radiusKm, s }: Props) {
  const web = useRef<WebView>(null);
  const [ready, setReady] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  useEffect(() => {
    if (!ready) return;
    const at = value ? JSON.stringify({ lat: value.lat, lng: value.lng }) : "null";
    web.current?.injectJavaScript(`window.show(${at},${radiusKm ?? 0});true;`);
  }, [ready, value, radiusKm]);

  async function locate() {
    setGeoError("");
    setLocating(true);
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) throw new Error("denied");
      const pos = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
        new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), 12000)),
      ]);
      onChange({ lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5), label: "My current location" });
    } catch {
      setGeoError("Could not get your location. Allow location access, or pick a town / tap the map.");
    }
    setLocating(false);
  }

  const town = tripuraPlaces.find((p) => value && p.lat === value.lat && p.lng === value.lng)?.label ?? "";

  return (
    <View style={[tw.style(s), { gap: 8 }]}>
      <Row style={{ gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Select
            title="Choose a town"
            value={town}
            placeholder={value && !town ? value.label : "Choose a town…"}
            options={tripuraPlaces.map((p) => ({ value: p.label, label: p.label }))}
            onChange={(v) => {
              const p = tripuraPlaces.find((x) => x.label === v);
              if (p) onChange(p);
            }}
          />
        </View>
        <Btn v="outline" label="Use my location" icon={LocateFixed} busy={locating} onPress={locate} />
      </Row>
      <View style={tw`h-56 overflow-hidden rounded-2xl border border-navy-100 bg-navy-50`}>
        <WebView
          ref={web}
          source={{ html, baseUrl: SITE_URL }}
          originWhitelist={["*"]}
          nestedScrollEnabled
          setSupportMultipleWindows={false}
          style={{ flex: 1, backgroundColor: "transparent" }}
          // links in the map (attribution) must not replace the map
          onShouldStartLoadWithRequest={(r) => r.url === "about:blank" || r.url.startsWith(SITE_URL)}
          onMessage={(e) => {
            const d = JSON.parse(e.nativeEvent.data) as { ready?: boolean; lat?: number; lng?: number };
            if (d.ready) setReady(true);
            else if (d.lat !== undefined && d.lng !== undefined) onChange({ lat: d.lat, lng: d.lng, label: "Pinned location" });
          }}
        />
        {!ready && (
          <View pointerEvents="none" style={tw`absolute inset-0 items-center justify-center`}>
            <Spinner />
          </View>
        )}
      </View>
      <Row style={{ gap: 6 }}>
        <Ic i={MapPin} size={14} c="brand-500" />
        <T s="flex-1 text-xs text-navy-500">{value ? `${value.label} · ${value.lat.toFixed(4)}, ${value.lng.toFixed(4)}` : "Tap the map to drop a pin."}</T>
      </Row>
      {!!geoError && <T s="text-xs font-semibold text-rose-600">{geoError}</T>}
    </View>
  );
}
