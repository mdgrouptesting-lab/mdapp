import { LogOut } from "lucide-react-native";
import { View } from "react-native";
import { WebView } from "react-native-webview";
import { RequireRole, useSignOut } from "@/components/Dashboard";
import { Btn, Loading, Row, T } from "@/components/ui";
import { SITE_URL } from "@/lib/api";

/** The website's admin panel. It keeps its own sign-in, so admins log in there once. */
export default function Admin() {
  const signOut = useSignOut();
  return (
    <RequireRole roles={["admin"]}>
      {() => (
        <View style={{ flex: 1 }}>
          <Row s="justify-between border-b border-navy-100 bg-white px-4 py-2" style={{ gap: 12 }}>
            <T s="flex-1 text-xs text-navy-500">The admin panel asks you to sign in once more the first time.</T>
            <Btn v="outline" size="sm" icon={LogOut} label="Log out" textS="text-rose-600" onPress={signOut} />
          </Row>
          <WebView source={{ uri: `${SITE_URL}/admin` }} startInLoadingState renderLoading={() => <Loading s="absolute inset-0" />} style={{ flex: 1 }} />
        </View>
      )}
    </RequireRole>
  );
}
