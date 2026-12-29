import { View } from "react-native";
import { replace } from "@/lib/nav";
import { tw } from "@/lib/tw";
import { Btn, T } from "./ui";

export const NotFound = () => (
  <View style={tw`flex-1 items-center justify-center p-6`}>
    <T s="text-xl font-bold">This page is not available</T>
    <T s="mt-1 text-center text-sm text-navy-500">It may have been moved or removed.</T>
    <Btn label="Go home" onPress={() => replace("/")} s="mt-6" />
  </View>
);
