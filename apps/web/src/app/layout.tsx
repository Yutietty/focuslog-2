import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./globals.css";
import NavMenu from "./components/NavMenu";

export const metadata: Metadata = {
  title: "LifeDraft",
  description: "LifeDraftのWebアプリ",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="appShell">
          <header className="appHeader">
            <div className="appHeaderInner">
              <div className="headerLeft">
                <NavMenu />
                <div className="brandBlock">
                  <div className="brand">LifeDraft</div>
                  <div className="tagline">今日を動かす、静かな相棒。</div>
                </div>
              </div>
              <div className="headerRight">
                <div className="statusPill">v1 ベータ</div>
              </div>
            </div>
          </header>
          <div className="appLayout">
            <div className="appContent">{children}</div>
          </div>
        </div>
      </body>
    </html>
  );
}
