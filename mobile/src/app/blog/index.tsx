import { ArrowRight, HardHat, Newspaper } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import { Image, RefreshControl, View } from "react-native";
import { Blueprint, Btn, Gradient, Ic, Loading, Row, Screen, T, Tap } from "@/components/ui";
import { push } from "@/lib/nav";
import { getPublishedPosts } from "@/lib/posts";
import { tw } from "@/lib/tw";
import type { Post } from "@/lib/types";
import { formatDate } from "@/lib/utils";

function PostCard({ post }: { post: Post }) {
  return (
    <Tap onPress={() => push(`/blog/${encodeURIComponent(post.slug)}`)} s="rounded-3xl border border-navy-100 bg-white">
      <View style={[tw`items-center justify-center overflow-hidden`, { aspectRatio: 16 / 10 }]}>
        <Gradient c="from-navy-700 to-navy-950" />
        {post.coverImage ? (
          <Image source={{ uri: post.coverImage }} style={tw`h-full w-full`} resizeMode="cover" />
        ) : (
          <>
            <Blueprint opacity={1} />
            <Ic i={HardHat} size={48} c="brand-400" />
          </>
        )}
      </View>
      <View style={tw`p-6`}>
        <T s="text-xs font-semibold uppercase tracking-wider text-brand-600">{formatDate(post.createdAt)}</T>
        <T s="mt-2 text-lg leading-snug font-bold">{post.title}</T>
        <T numberOfLines={3} s="mt-2 text-sm text-navy-500">
          {post.excerpt}
        </T>
        <Row s="mt-4" style={{ gap: 4 }}>
          <T s="text-sm font-semibold">Read more</T>
          <Ic i={ArrowRight} />
        </Row>
      </View>
    </Tap>
  );
}

export default function Blog() {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => {
    try {
      setPosts(await getPublishedPosts());
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => void load(), [load]);

  return (
    <Screen
      contentContainerStyle={[tw`px-4 py-5`, { gap: 24 }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }}
        />
      }
    >
      {posts?.length ? (
        posts.map((p) => <PostCard key={p.id} post={p} />)
      ) : !posts && !failed ? (
        <Loading />
      ) : (
        <View style={tw`items-center rounded-3xl border border-dashed border-navy-200 p-12`}>
          <Ic i={Newspaper} size={40} c="navy-300" />
          <T s="mt-4 text-center font-semibold">{failed ? "Could not load updates" : "No posts yet"}</T>
          <T s="mt-1 text-center text-sm text-navy-500">{failed ? "Check your internet connection and try again." : "News and articles from MD Group will appear here."}</T>
          {failed && <Btn v="outline" label="Try again" onPress={load} s="mt-4" />}
        </View>
      )}
    </Screen>
  );
}
