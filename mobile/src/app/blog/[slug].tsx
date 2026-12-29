import { useLocalSearchParams } from "expo-router";
import { ArrowLeft, Calendar, User } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Image, View } from "react-native";
import { NotFound } from "@/components/NotFound";
import { B, Blueprint, Ic, Loading, Row, Screen, Sp, T, Tap } from "@/components/ui";
import { returnTo } from "@/lib/nav";
import { getPublishedPosts } from "@/lib/posts";
import { tw } from "@/lib/tw";
import type { Post } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const inline = (text: string) => text.split(/(\*\*[^*]+\*\*)/g).map((p, i) => (p.startsWith("**") && p.endsWith("**") ? <B key={i}>{p.slice(2, -2)}</B> : <Sp key={i}>{p}</Sp>));

/** Blog content: "## Heading", "### Sub", "- bullet", blank-line paragraphs, **bold**. */
function PostContent({ content }: { content: string }) {
  const body = "text-lg leading-relaxed text-navy-700";
  return (
    <View style={{ gap: 20 }}>
      {content.replace(/\r\n/g, "\n").split(/\n{2,}/).map((block, i) => {
        const t = block.trim();
        if (!t) return null;
        if (t.startsWith("### ")) return <T key={i} accessibilityRole="header" s="pt-2 text-xl font-bold">{inline(t.slice(4))}</T>;
        if (t.startsWith("## ")) return <T key={i} accessibilityRole="header" s="pt-4 text-2xl font-bold">{inline(t.slice(3))}</T>;
        const lines = t.split("\n");
        if (lines.every((l) => /^[-*] /.test(l.trim())))
          return (
            <View key={i} style={{ gap: 8 }}>
              {lines.map((l, j) => (
                <View key={j} style={[tw`flex-row pl-2`, { gap: 10 }]}>
                  <T s="text-lg leading-relaxed text-brand-500">•</T>
                  <T s={`flex-1 ${body}`}>{inline(l.trim().slice(2))}</T>
                </View>
              ))}
            </View>
          );
        return <T key={i} s={body}>{inline(t)}</T>;
      })}
    </View>
  );
}

export default function Article() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [post, setPost] = useState<Post | null | undefined>();
  useEffect(() => {
    getPublishedPosts()
      .then((all) => setPost(all.find((p) => p.slug === slug) ?? null))
      .catch(() => setPost(null));
  }, [slug]);

  if (post === undefined) return <Loading s="flex-1" />;
  if (!post) return <NotFound />;
  return (
    <Screen>
      <View style={tw.style("overflow-hidden bg-navy-950 px-4 pt-6", post.coverImage ? "pb-28" : "pb-16")}>
        <Blueprint />
        <Tap onPress={() => returnTo("/blog")} ripple="rgba(255,255,255,.2)" s="flex-row items-center self-start rounded-lg py-1" style={{ gap: 8 }}>
          <Ic i={ArrowLeft} c="navy-300" />
          <T s="text-sm text-navy-300">All posts</T>
        </Tap>
        <T accessibilityRole="header" s="mt-6 text-2xl leading-tight font-medium text-white">
          {post.title}
        </T>
        <View style={[tw`mt-6 flex-row flex-wrap`, { columnGap: 20, rowGap: 8 }]}>
          <Row style={{ gap: 8 }}>
            <Ic i={Calendar} c="brand-400" />
            <T s="text-sm text-navy-300">{formatDate(post.createdAt)}</T>
          </Row>
          <Row style={{ gap: 8 }}>
            <Ic i={User} c="brand-400" />
            <T s="text-sm text-navy-300">{post.author}</T>
          </Row>
        </View>
      </View>
      <View style={tw`px-4 pb-6`}>
        {post.coverImage ? <Image source={{ uri: post.coverImage }} accessibilityLabel={post.title} style={[tw`-mt-20 mb-10 w-full rounded-3xl`, { aspectRatio: 16 / 9 }]} resizeMode="cover" /> : <View style={tw`h-14`} />}
        {!!post.excerpt && (
          <View style={tw`mb-8 border-l-4 border-brand-400 pl-5`}>
            <T s="text-xl font-medium text-navy-600">{post.excerpt}</T>
          </View>
        )}
        <PostContent content={post.content} />
      </View>
    </Screen>
  );
}
