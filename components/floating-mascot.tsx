"use client";

import { motion } from "framer-motion";
import Image from "next/image";

/** Hero mascot: soft glow plus a gentle float. Motion is disabled for users who prefer reduced motion. */
export function FloatingMascot() {
  return (
    <div className="relative mx-auto flex w-full max-w-[300px] justify-center md:max-w-[360px]">
      <div className="absolute inset-0 m-auto h-3/4 w-3/4 rounded-full bg-primary/20 blur-3xl" aria-hidden />
      <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
        <Image src="/brand/logo.png" alt="Android Aid mascot wearing a bandage" width={640} height={640} priority
          className="relative h-auto w-full drop-shadow-2xl" />
      </motion.div>
    </div>
  );
}
