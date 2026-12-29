import * as Picker from "expo-image-picker";
import { ImagePlus, X } from "lucide-react-native";
import { Alert, Image, Pressable, View } from "react-native";
import type { Photo } from "@/lib/photos";
import { tw } from "@/lib/tw";
import { Grid, Ic, openUrl, T, Tap } from "./ui";

/** Choose photos (camera or gallery) with previews. Upload happens when the parent form submits. */
export function ImagePicker({ files, onChange, max = 6, label = "Add photos" }: { files: Photo[]; onChange: (f: Photo[]) => void; max?: number; label?: string }) {
  const left = max - files.length;
  const add = (r: Picker.ImagePickerResult) => {
    if (!r.canceled) onChange([...files, ...r.assets.map(({ uri, width, height }) => ({ uri, width, height }))].slice(0, max));
  };
  const camera = async () => {
    const { granted } = await Picker.requestCameraPermissionsAsync();
    if (!granted) return Alert.alert("Camera is off", "Allow camera access for MD Group in your phone's settings, or choose a photo from the gallery.");
    add(await Picker.launchCameraAsync({ mediaTypes: ["images"], quality: 1 }));
  };
  const gallery = async () => add(await Picker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsMultipleSelection: left > 1, selectionLimit: left, quality: 1 }));
  const failed = () => Alert.alert("Could not add the photo", "Please try again.");

  return (
    <View>
      <Grid cols={3} gap={12}>
        {files.map((f, i) => (
          <View key={`${f.uri}-${i}`} style={tw`aspect-square overflow-hidden rounded-xl border border-navy-100 bg-navy-50`}>
            <Image source={{ uri: f.uri }} style={tw`h-full w-full`} resizeMode="cover" />
            <Pressable accessibilityLabel="Remove photo" hitSlop={8} onPress={() => onChange(files.filter((_, j) => j !== i))} style={tw`absolute right-1 top-1 h-7 w-7 items-center justify-center rounded-full bg-navy-950/70`}>
              <Ic i={X} c="#fff" />
            </Pressable>
          </View>
        ))}
        {left > 0 && (
          <Tap
            onPress={() =>
              Alert.alert(label, undefined, [
                { text: "Take a photo", onPress: () => void camera().catch(failed) },
                { text: "Choose from gallery", onPress: () => void gallery().catch(failed) },
                { text: "Cancel", style: "cancel" },
              ], { cancelable: true })
            }
            s="aspect-square items-center justify-center rounded-xl border-2 border-dashed border-navy-200"
            style={{ gap: 4 }}
          >
            <Ic i={ImagePlus} size={28} c="navy-400" />
            <T s="text-xs font-semibold text-navy-400">{label}</T>
          </Tap>
        )}
      </Grid>
      <T s="mt-2 text-xs text-navy-400">
        Up to {max} {max === 1 ? "image" : "images"}
      </T>
    </View>
  );
}

/** Thumbnails of uploaded photos; tap to open full size. */
export function PhotoGrid({ urls }: { urls?: string[] }) {
  if (!urls?.length) return null;
  return (
    <Grid cols={4} gap={8}>
      {urls.map((u) => (
        <Pressable key={u} accessibilityLabel="Open photo" onPress={() => openUrl(u)} style={tw`aspect-square overflow-hidden rounded-xl bg-navy-50`}>
          <Image source={{ uri: u }} style={tw`h-full w-full`} resizeMode="cover" />
        </Pressable>
      ))}
    </Grid>
  );
}
