import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "./firebase";
import type { Post } from "./types";
import { toDate } from "./utils";

/** Published blog posts, newest first (written in Admin → Blog on the website). */
export async function getPublishedPosts(): Promise<Post[]> {
  const snap = await getDocs(query(collection(db, "posts"), where("published", "==", true)));
  return snap.docs
    .map((d) => {
      const x = d.data();
      return { ...x, id: d.id, title: x.title || "", slug: x.slug || d.id, excerpt: x.excerpt || "", content: x.content || "", author: x.author || "MD Group", published: true } as Post;
    })
    .sort((a, b) => (toDate(b.createdAt)?.getTime() || 0) - (toDate(a.createdAt)?.getTime() || 0));
}
