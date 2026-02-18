// "use client";

// import { useSearchParams } from "next/navigation";
// import { useQuery } from "@tanstack/react-query";
// import useUserEndpoints from "@/hooks/useUserEndpoints";
// import { Post } from "@/components/user/Post";
// import { UserCircle, Search as SearchIcon, Users } from "lucide-react";
// import { Spinner } from "@/components/ui/spinner";
// import Link from "next/link";
// import { Button } from "@/components/ui/button";
// import { useState } from "react";
// import { cn } from "@/lib/utils";

// export default function SearchPage() {
//   const searchParams = useSearchParams();
//   const q = searchParams.get("q") || "";
//   const { search, toggleFollow } = useUserEndpoints();
//   const [activeTab, setActiveTab] = useState<"posts" | "users">("posts");

//   const { data, isLoading } = useQuery({
//     queryKey: ["search", q],
//     queryFn: () => search(q),
//     enabled: !!q,
//   });

//   const handleFollow = async (pseudonym: string) => {
//     await toggleFollow(pseudonym);
//     // In a real app, we'd invalidate the search query or update local state
//   };

//   if (isLoading) {
//     return (
//       <div className="flex h-screen items-center justify-center">
//         <Spinner />
//       </div>
//     );
//   }

//   if (!q) {
//     return (
//       <div className="flex flex-col items-center justify-center h-screen text-muted-foreground p-4 text-center">
//         <SearchIcon className="w-16 h-16 mb-4 opacity-20" />
//         <h2 className="text-xl font-bold">Search Ichtaka</h2>
//         <p>Enter a query in the search bar to find incidents or users.</p>
//       </div>
//     );
//   }

//   const posts = data?.posts || [];
//   const users = data?.users || [];

//   return (
//     <div className="flex flex-col min-h-screen">
//       <div className="p-4 border-b border-border bg-background/80 backdrop-blur sticky top-0 z-10">
//         <h1 className="text-xl font-bold">Search results for "{q}"</h1>
//       </div>

//       <div className="flex border-b border-border overflow-x-auto scrollbar-hide">
//         <button
//           onClick={() => setActiveTab("posts")}
//           className={cn(
//             "flex-1 px-4 py-3 font-bold text-sm transition-colors",
//             activeTab === "posts"
//               ? "border-b-2 border-primary"
//               : "text-muted-foreground hover:bg-secondary/30",
//           )}
//         >
//           Posts ({posts.length})
//         </button>
//         <button
//           onClick={() => setActiveTab("users")}
//           className={cn(
//             "flex-1 px-4 py-3 font-bold text-sm transition-colors",
//             activeTab === "users"
//               ? "border-b-2 border-primary"
//               : "text-muted-foreground hover:bg-secondary/30",
//           )}
//         >
//           Users ({users.length})
//         </button>
//       </div>

//       <div className="flex-1">
//         {activeTab === "posts" ? (
//           <div className="divide-y divide-border">
//             {posts.length === 0 ? (
//               <div className="p-10 text-center text-muted-foreground">
//                 No posts found matching your search.
//               </div>
//             ) : (
//               posts.map((post) => (
//                 <Post
//                   key={post.id}
//                   {...post}
//                 />
//               ))
//             )}
//           </div>
//         ) : (
//           <div className="divide-y divide-border">
//             {users.length === 0 ? (
//               <div className="p-10 text-center text-muted-foreground">
//                 No users found matching your search.
//               </div>
//             ) : (
//               users.map((user) => (
//                 <div
//                   key={user.pseudonym}
//                   className="p-4 flex items-center justify-between hover:bg-secondary/20 transition-colors"
//                 >
//                   <Link
//                     href={`/app/u/${user.pseudonym}`}
//                     className="flex items-center gap-3 group"
//                   >
//                     <UserCircle className="w-12 h-12 text-muted-foreground" />
//                     <div>
//                       <div className="font-bold group-hover:underline">
//                         {user.pseudonym}
//                       </div>
//                       <div className="text-sm text-muted-foreground">
//                         @{user.pseudonym}
//                       </div>
//                     </div>
//                   </Link>
//                   <Button
//                     variant={user.is_following ? "outline" : "default"}
//                     size="sm"
//                     className="rounded-full"
//                     onClick={() => handleFollow(user.pseudonym)}
//                   >
//                     {user.is_following ? "Following" : "Follow"}
//                   </Button>
//                 </div>
//               ))
//             )}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }



// app/search/page.tsx
import SearchPageClient from './SearchPageClient'
import { Suspense } from 'react'

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center">Loading...</div>}>
      <SearchPageClient />
    </Suspense>
  )
}
