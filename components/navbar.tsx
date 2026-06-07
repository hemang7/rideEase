"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Car, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const [userName, setUserName] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function getUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("name")
          .eq("id", user.id)
          .single()
        setUserName(profile?.name ?? user.email?.split("@")[0] ?? null)
      } else {
        setUserName(null)
      }
      setLoading(false)
    }

    getUser()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      getUser()
    })

    return () => subscription.unsubscribe()
  }, [])

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
    router.refresh()
  }

  function getInitials(name: string) {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  const isAuthPage = pathname === "/login" || pathname === "/signup"

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-100">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex h-16 items-center gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-900 group-hover:bg-gray-800 transition-colors">
              <Car className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-black text-gray-900 tracking-tight">
              Ride<span className="text-green-500">Ease</span>
            </span>
          </Link>

          {/* Center navigation */}
          {!isAuthPage && (
            <nav className="hidden md:flex items-center flex-1">
              {(userName != null
                ? [
                    { href: "/", label: "Home" },
                    { href: "/book", label: "Book a Ride" },
                  ]
                : [
                    { href: "/", label: "Home" },
                    { href: "/login", label: "Rides" },
                    { href: "/login", label: "Drivers" },
                    { href: "/login", label: "Business" },
                  ]
              ).map(({ href, label }) => {
                const isActive = href !== "/login" && pathname === href
                return (
                  <Link
                    key={label}
                    href={href}
                    className={cn(
                      "relative px-4 py-2 text-sm font-medium transition-colors rounded-lg",
                      isActive
                        ? "text-gray-900"
                        : "text-gray-500 hover:text-gray-900"
                    )}
                  >
                    {label}
                    {isActive && (
                      <span className="absolute bottom-0.5 left-4 right-4 h-0.5 bg-gray-900 rounded-full" />
                    )}
                  </Link>
                )
              })}
            </nav>
          )}

          {/* Right side */}
          <div className="ml-auto flex items-center gap-2">
            {loading && (
              <div className="flex items-center gap-2">
                <div className="hidden sm:block h-4 w-16 animate-pulse rounded-full bg-gray-100" />
                <div className="h-9 w-9 animate-pulse rounded-full bg-gray-100" />
              </div>
            )}

            {!loading && userName == null && (
              <>
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="cursor-pointer font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                  >
                    Sign In
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button
                    size="sm"
                    className="cursor-pointer bg-gray-900 text-white hover:bg-gray-800 rounded-full font-semibold px-5"
                  >
                    Sign Up
                  </Button>
                </Link>
              </>
            )}

            {!loading && userName != null && (
              <div className="flex items-center gap-2">
                <Link href="/book" className="hidden md:block">
                  <Button
                    size="sm"
                    className="cursor-pointer bg-gray-900 text-white hover:bg-gray-800 rounded-full font-semibold px-5"
                  >
                    Book a Ride
                  </Button>
                </Link>
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-gray-900 text-white text-xs font-bold">
                    {getInitials(userName)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden lg:block text-sm font-semibold text-gray-700">
                  {userName.split(" ")[0]}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleLogout}
                  className="h-9 w-9 cursor-pointer text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-full"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
