import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Rate Anything — Đăng nhập và đăng ký",
  description:
    "Đăng nhập và đăng ký để sử dụng các tính năng của Rate Anything.",
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
