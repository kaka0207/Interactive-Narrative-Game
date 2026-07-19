import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "奥兰纪事：封城前夜", description: "一款关于责任、秩序与事实的五幕中文交互叙事游戏。" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
