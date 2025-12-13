"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Card } from "@/components/ui/Card";
import { EDGE } from "@/lib/constants";
import { staggerRows, fadeInUp, viewportOnce } from "@/lib/motion";
import { cn } from "@/lib/utils";

type CardBackground = "mint" | "yellow" | "purple" | "peach";

const backgroundMap: Record<string, CardBackground> = {
  mint: "mint",
  yellow: "yellow",
  purple: "purple",
  peach: "peach",
};

const visualMap: Record<string, string> = {
  speak: "/examples/start-speaking.png",
  feedback: "/examples/pronunciation.png",
  hub: "/examples/learning-hub.png",
};

export function EdgeSection() {
  return (
    <SectionWrapper id="edge" background="off-white" animate={false}>
      <div className="flex flex-col items-center gap-6 text-center">
        <SectionLabel>{EDGE.label}</SectionLabel>

        <h2
          className={cn(
            "max-w-3xl text-3xl font-bold uppercase tracking-tight text-black",
            "md:text-4xl lg:text-5xl",
            "font-[var(--font-epilogue)]"
          )}
        >
          {EDGE.heading}
        </h2>

        <p
          className={cn(
            "max-w-2xl text-lg text-zinc-600",
            "font-[var(--font-epilogue)]"
          )}
        >
          {EDGE.subheading}
        </p>

        <motion.div
          className="mt-8 grid w-full gap-6 md:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          variants={staggerRows}
        >
          {EDGE.cards.map((card) => (
            <motion.div key={card.id} variants={fadeInUp}>
              <Card
                background={backgroundMap[card.background] || "white"}
                className="h-full text-left"
              >
                <Card.Title className="mb-3">{card.title}</Card.Title>
                <Card.Body>{card.body}</Card.Body>
                {card.hasVisual && visualMap[card.id] && (
                  <Card.Visual>
                    <div className="w-full overflow-hidden rounded-lg">
                      <Image
                        src={visualMap[card.id]}
                        alt={card.title}
                        width={400}
                        height={225}
                        className="w-full h-auto"
                      />
                    </div>
                  </Card.Visual>
                )}
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SectionWrapper>
  );
}
