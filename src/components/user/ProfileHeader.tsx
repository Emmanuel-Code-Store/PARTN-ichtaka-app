"use client";

import { Button } from "@/components/ui/button";
import { UserCircle, MapPin, Calendar, Link as LinkIcon } from "lucide-react";
import { UserProfile } from "@/types/user";
import useUserEndpoints from "@/hooks/useUserEndpoints";
import { useState } from "react";
import { useAuthStore } from "@/store/auth-store";

interface ProfileHeaderProps {
  profile: UserProfile;
}

export function ProfileHeader({ profile: initialProfile }: ProfileHeaderProps) {
  const [profile, setProfile] = useState(initialProfile);
  const { toggleFollow } = useUserEndpoints();
  const { user: currentUser } = useAuthStore();
  const [loading, setLoading] = useState(false);

  const isOwnProfile = currentUser?.pseudonym === profile.pseudonym;

  const handleFollow = async () => {
    setLoading(true);
    const result = await toggleFollow(profile.pseudonym);
    if (result) {
      setProfile((prev) => ({
        ...prev,
        is_following: result.is_following,
        followers_count: result.is_following
          ? prev.followers_count + 1
          : prev.followers_count - 1,
      }));
    }
    setLoading(false);
  };

  return (
    <div className="border-b border-border">
      {/* Banner Placeholder */}
      <div className="h-32 bg-secondary/30 relative">
        <div className="absolute -bottom-12 left-4">
          <div className="p-1 bg-background rounded-full">
            <UserCircle className="w-24 h-24 text-muted-foreground bg-secondary rounded-full" />
          </div>
        </div>
      </div>

      <div className="pt-14 pb-4 px-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-xl font-bold">{profile.pseudonym}</h1>
            <p className="text-muted-foreground text-sm">
              @{profile.pseudonym}
            </p>
          </div>

          {!isOwnProfile && (
            <Button
              onClick={handleFollow}
              disabled={loading}
              variant={profile.is_following ? "outline" : "default"}
              className="rounded-full"
            >
              {profile.is_following ? "Following" : "Follow"}
            </Button>
          )}

          {isOwnProfile && (
            <Button
              variant="outline"
              className="rounded-full"
            >
              Edit Profile
            </Button>
          )}
        </div>

        <div className="space-y-3 mb-4 text-sm text-muted-foreground">
          <p>
            This is a bio placeholder for {profile.pseudonym}. Community driven
            decentralized news reporting.
          </p>

          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>Global</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>Joined recently</span>
            </div>
          </div>
        </div>

        <div className="flex gap-4 text-sm">
          <div className="flex gap-1 hover:underline cursor-pointer">
            <span className="font-bold">{profile.following_count}</span>
            <span className="text-muted-foreground">Following</span>
          </div>
          <div className="flex gap-1 hover:underline cursor-pointer">
            <span className="font-bold">{profile.followers_count}</span>
            <span className="text-muted-foreground">Followers</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border mt-2">
        <div className="px-4 py-3 border-b-2 border-primary font-bold text-sm cursor-pointer">
          Posts
        </div>
        <div className="px-4 py-3 text-muted-foreground hover:bg-secondary/30 text-sm cursor-pointer">
          Replies
        </div>
        <div className="px-4 py-3 text-muted-foreground hover:bg-secondary/30 text-sm cursor-pointer">
          Media
        </div>
        <div className="px-4 py-3 text-muted-foreground hover:bg-secondary/30 text-sm cursor-pointer">
          Likes
        </div>
      </div>
    </div>
  );
}
