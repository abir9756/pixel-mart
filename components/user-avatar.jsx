// Small reusable avatar for the logged-in user.
//
// Source priority:
//   1. `user.image` (the photo URL saved from /register or a Google profile)
//   2. Initials generated from the user's name
//
// Used by the home navbar (desktop + mobile) and the dashboard shell.
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getInitials } from "@/lib/roles"
import { cn } from "cn"

export function UserAvatar({
  user,
  className,
  fallbackClassName,
  imageClassName,
}) {
  const displayName = user?.name || user?.email || "PixelMart user"

  return (
    <Avatar className={cn("size-9 shrink-0", className)}>
      {user?.image ? (
        <AvatarImage
          src={user.image}
          alt={`${displayName} avatar`}
          className={imageClassName}
        />
      ) : null}
      <AvatarFallback
        className={cn(
          "bg-ink text-xs font-bold text-ink-foreground",
          fallbackClassName
        )}
      >
        {getInitials(displayName)}
      </AvatarFallback>
    </Avatar>
  )
}
