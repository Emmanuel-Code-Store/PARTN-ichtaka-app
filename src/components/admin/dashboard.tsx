"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  CheckCircle,
  XCircle,
  Eye,
  EyeOff,
  Shield,
  Users,
  FileText,
  ArrowLeft,
  BarChart2,
} from "lucide-react"
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface AdminPost {
  id: string
  title: string
  author: string
  description: string
  status: "pending" | "verified" | "hidden"
  timestamp: string
}

interface AdminUser {
  id: string
  username: string
  joinDate: string
  postsCount: number
  status: "active" | "blocked"
}

const MOCK_POSTS: AdminPost[] = [
  { id: "1", title: "Bank robbery at Aier Avenue", author: "Security Alert Bot", description: "Armed robbery reported at downtown bank branch.", status: "verified", timestamp: "2m" },
  { id: "2", title: "Hit and run incident reported", author: "Traffic Authority", description: "Vehicle collision near intersection at Main & 5th.", status: "pending", timestamp: "12m" },
  { id: "3", title: "Shoplifting incident at mall", author: "Retail Safety", description: "Suspected theft from electronics section.", status: "verified", timestamp: "1h" },
  { id: "4", title: "Suspicious content - removed", author: "Anonymous User", description: "Unverified claim about local resident.", status: "hidden", timestamp: "3h" },
  { id: "5", title: "Domestic disturbance report", author: "Community Safety", description: "Loud noises reported from residential unit.", status: "pending", timestamp: "5h" },
]

const MOCK_USERS: AdminUser[] = [
  { id: "1", username: "security_alert", joinDate: "Jan 15, 2024", postsCount: 45, status: "active" },
  { id: "2", username: "traffic_report", joinDate: "Feb 3, 2024", postsCount: 28, status: "active" },
  { id: "3", username: "retail_safety", joinDate: "Jan 22, 2024", postsCount: 12, status: "active" },
  { id: "4", username: "suspicious_user", joinDate: "Mar 1, 2024", postsCount: 3, status: "blocked" },
  { id: "5", username: "community_watch", joinDate: "Dec 10, 2023", postsCount: 67, status: "active" },
]

export default function AdminDashboard({ onBack }: { onBack: () => void }) {
  const [posts, setPosts] = useState<AdminPost[]>(MOCK_POSTS)
  const [users, setUsers] = useState<AdminUser[]>(MOCK_USERS)
  const [selectedPost, setSelectedPost] = useState<AdminPost | null>(null)
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null)
  const [showPostDialog, setShowPostDialog] = useState(false)
  const [showUserDialog, setShowUserDialog] = useState(false)
  const [dialogAction, setDialogAction] = useState<string>("")

  const pendingPostsCount = posts.filter((p) => p.status === "pending").length
  const verifiedPostsCount = posts.filter((p) => p.status === "verified").length
  const hiddenPostsCount = posts.filter((p) => p.status === "hidden").length
  const totalUsers = users.length
  const blockedUsers = users.filter((u) => u.status === "blocked").length
  const activeUsers = totalUsers - blockedUsers
  const totalPosts = posts.length

  const handleApprovePost = (postId: string) => setPosts(posts.map((p) => (p.id === postId ? { ...p, status: "verified" } : p)))
  const handleHidePost = (postId: string) => setPosts(posts.map((p) => (p.id === postId ? { ...p, status: "hidden" } : p)))
  const handleBlockUser = (userId: string) => setUsers(users.map((u) => (u.id === userId ? { ...u, status: "blocked" } : u)))
  const handleUnblockUser = (userId: string) => setUsers(users.map((u) => (u.id === userId ? { ...u, status: "active" } : u)))

  const openPostDialog = (post: AdminPost, action: string) => { setSelectedPost(post); setDialogAction(action); setShowPostDialog(true) }
  const openUserDialog = (user: AdminUser, action: string) => { setSelectedUser(user); setDialogAction(action); setShowUserDialog(true) }

  const confirmPostAction = () => { if (!selectedPost) return; dialogAction === "approve" ? handleApprovePost(selectedPost.id) : handleHidePost(selectedPost.id); setShowPostDialog(false); setSelectedPost(null) }
  const confirmUserAction = () => { if (!selectedUser) return; dialogAction === "block" ? handleBlockUser(selectedUser.id) : handleUnblockUser(selectedUser.id); setShowUserDialog(false); setSelectedUser(null) }

  // Chart Data
  const postChartData = [
    { name: "Verified", value: verifiedPostsCount },
    { name: "Pending", value: pendingPostsCount },
    { name: "Hidden", value: hiddenPostsCount },
  ]

  const userChartData = [
    { name: "Active", value: activeUsers },
    { name: "Blocked", value: blockedUsers },
  ]

  const COLORS = ["#3b82f6", "#facc15", "#ef4444"]

  return (
    <div className="flex min-h-screen bg-[#0f172a] text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-[#1e293b] p-6 flex flex-col">
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-2 text-blue-400">
          <Shield className="w-6 h-6" />
          Admin Panel
        </h2>
        <nav className="flex flex-col gap-3">
          <Button variant="ghost" className="justify-start text-white hover:bg-blue-700/30" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <Button variant="ghost" className="justify-start text-white hover:bg-blue-700/30">
            <BarChart2 className="w-4 h-4 mr-2" /> Reports
          </Button>
          <Button variant="ghost" className="justify-start text-white hover:bg-blue-700/30">
            <FileText className="w-4 h-4 mr-2" /> Post Verification
          </Button>
          <Button variant="ghost" className="justify-start text-white hover:bg-blue-700/30">
            <Users className="w-4 h-4 mr-2" /> User Management
          </Button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-[#1e293b] rounded-lg p-5 border border-blue-800">
            <div className="text-sm text-blue-300 mb-2">Total Posts</div>
            <div className="text-3xl font-bold text-blue-400">{totalPosts}</div>
          </div>
          <div className="bg-[#1e293b] rounded-lg p-5 border border-blue-800">
            <div className="text-sm text-blue-300 mb-2">Pending Verification</div>
            <div className="text-3xl font-bold text-yellow-400">{pendingPostsCount}</div>
          </div>
          <div className="bg-[#1e293b] rounded-lg p-5 border border-blue-800">
            <div className="text-sm text-blue-300 mb-2">Total Users</div>
            <div className="text-3xl font-bold text-blue-400">{totalUsers}</div>
          </div>
          <div className="bg-[#1e293b] rounded-lg p-5 border border-blue-800">
            <div className="text-sm text-blue-300 mb-2">Blocked Users</div>
            <div className="text-3xl font-bold text-red-500">{blockedUsers}</div>
          </div>
        </div>

        {/* Reports Section */}
        <div className="bg-[#1e293b] p-5 rounded-lg border border-blue-800 space-y-5">
          <h3 className="text-xl font-bold text-blue-400 mb-4 flex items-center gap-2">
            <BarChart2 className="w-5 h-5" /> Reports
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-64">
            <div className="bg-[#0f172a] p-4 rounded-lg border border-blue-700">
              <h4 className="font-semibold text-blue-300 mb-2">Posts Status</h4>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={postChartData} dataKey="value" nameKey="name" outerRadius={80} label>
                    {postChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="bg-[#0f172a] p-4 rounded-lg border border-blue-700">
              <h4 className="font-semibold text-blue-300 mb-2">Users Status</h4>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={userChartData} dataKey="value" nameKey="name" outerRadius={80} label>
                    {userChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="posts" className="bg-[#1e293b] rounded-lg border border-blue-800 p-5">
          <TabsList className="bg-[#0f172a] border border-blue-800">
            <TabsTrigger value="posts" className="flex items-center gap-2 text-white">
              <FileText className="w-4 h-4" /> Post Verification
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2 text-white">
              <Users className="w-4 h-4" /> User Management
            </TabsTrigger>
          </TabsList>

          {/* Post Verification Tab */}
          <TabsContent value="posts" className="mt-5 space-y-4">
            {posts.length === 0 ? (
              <div className="text-center py-8 text-blue-300">No posts to manage</div>
            ) : (
              posts.map((post) => (
                <div key={post.id} className="bg-[#0f172a] rounded-lg border border-blue-700 p-4 hover:border-blue-400 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-blue-300">{post.title}</h3>
                      <p className="text-sm text-blue-400 mt-1">{post.author}</p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`ml-2 ${
                        post.status === "pending"
                          ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/50"
                          : post.status === "verified"
                          ? "bg-blue-500/20 text-blue-300 border-blue-500/50"
                          : "bg-red-500/20 text-red-300 border-red-500/50"
                      }`}
                    >
                      {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                    </Badge>
                  </div>
                  <p className="text-sm text-blue-200 mb-4">{post.description}</p>
                  <div className="flex gap-2 flex-wrap">
                    {post.status === "pending" && (
                      <>
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-2" onClick={() => openPostDialog(post, "approve")}>
                          <CheckCircle className="w-4 h-4" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="flex items-center gap-2 bg-transparent border-red-500 text-red-400" onClick={() => openPostDialog(post, "hide")}>
                          <XCircle className="w-4 h-4" /> Hide
                        </Button>
                      </>
                    )}
                    {post.status === "verified" && (
                      <Button size="sm" variant="outline" className="flex items-center gap-2 bg-transparent border-red-500 text-red-400" onClick={() => openPostDialog(post, "hide")}>
                        <EyeOff className="w-4 h-4" /> Hide
                      </Button>
                    )}
                    {post.status === "hidden" && (
                      <Button size="sm" variant="outline" className="flex items-center gap-2 bg-transparent border-blue-500 text-blue-300" onClick={() => openPostDialog(post, "approve")}>
                        <Eye className="w-4 h-4" /> Unhide
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </TabsContent>

          {/* User Management Tab */}
          <TabsContent value="users" className="mt-5 space-y-4">
            {users.length === 0 ? (
              <div className="text-center py-8 text-blue-300">No users to manage</div>
            ) : (
              users.map((user) => (
                <div key={user.id} className="bg-[#0f172a] rounded-lg border border-blue-700 p-4 hover:border-blue-400 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-blue-300">@{user.username}</h3>
                      <p className="text-sm text-blue-400 mt-1">
                        Joined {user.joinDate} · {user.postsCount} posts
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className={`ml-2 ${user.status === "active" ? "bg-blue-500/20 text-blue-300 border-blue-500/50" : "bg-red-500/20 text-red-300 border-red-500/50"}`}
                    >
                      {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    {user.status === "active" && (
                      <Button size="sm" variant="outline" className="text-red-400 border-red-500/50 hover:bg-red-500/10 bg-transparent" onClick={() => openUserDialog(user, "block")}>
                        Block User
                      </Button>
                    )}
                    {user.status === "blocked" && (
                      <Button size="sm" variant="outline" className="text-blue-300 border-blue-500/50 hover:bg-blue-500/10 bg-transparent" onClick={() => openUserDialog(user, "unblock")}>
                        Unblock User
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Post Action Dialog */}
      <AlertDialog open={showPostDialog} onOpenChange={setShowPostDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogAction === "approve" ? "Approve Post?" : "Hide Post?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedPost && (
                <>
                  <p className="mb-2 font-semibold">{selectedPost.title}</p>
                  {dialogAction === "approve" ? <p>This post will be verified and visible to all users.</p> : <p>This post will be hidden from the feed and users.</p>}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmPostAction}>{dialogAction === "approve" ? "Approve" : "Hide"}</AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* User Action Dialog */}
      <AlertDialog open={showUserDialog} onOpenChange={setShowUserDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{dialogAction === "block" ? "Block User?" : "Unblock User?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {selectedUser && (
                <>
                  <p className="mb-2 font-semibold">@{selectedUser.username}</p>
                  {dialogAction === "block" ? <p>This user will be blocked from posting and accessing the platform.</p> : <p>This user will regain access to the platform.</p>}
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex gap-2 justify-end">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmUserAction}>{dialogAction === "block" ? "Block" : "Unblock"}</AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
