"use client";

import dynamic from "next/dynamic";
import { KeyArt } from "./ui";

const KeyScene = dynamic(() => import("./key-scene"), {
  ssr: false,
  loading: () => null,
});

export default function HeroScene() {
  return (
    <div className="hero-preview">
      <div className="hero-static-preview" aria-hidden="true">
        <KeyArt word="GIFT" />
      </div>
      <KeyScene hero />
    </div>
  );
}
