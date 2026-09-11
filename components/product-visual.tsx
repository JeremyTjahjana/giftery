"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const KeyScene = dynamic(() => import("./key-scene"), { ssr: false });

/** Mount product geometry only while its editorial spread is near the viewport. */
export default function ProductVisual({
  word,
  single = false,
}: {
  word: string;
  single?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!host.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "180px" },
    );
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div className="product-model" ref={host}>
      {visible ? (
        <KeyScene word={word} single={single} display />
      ) : (
        <span className="product-model-loading" aria-hidden="true">
          {word}
        </span>
      )}
    </div>
  );
}
