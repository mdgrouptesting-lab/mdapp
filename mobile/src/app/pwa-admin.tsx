import { WebView } from "react-native-webview";
import { Loading } from "@/components/ui";
import { SITE_URL } from "@/lib/api";

/** The PWA admin panel. It has its own login, separate from customers, workers and the main website admin. */
export default function PwaAdmin() {
  return <WebView source={{ uri: `${SITE_URL}/pwa-admin` }} startInLoadingState renderLoading={() => <Loading s="absolute inset-0" />} style={{ flex: 1 }} />;
}
