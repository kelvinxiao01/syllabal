"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardTitle, CardBody } from "@/components/ui/card";
import { fadeInUp } from "@/lib/motion";

export function WelcomeCard() {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <motion.div variants={fadeInUp} initial="hidden" animate="visible">
      <Card background="coral" className="text-white">
        <CardTitle className="text-white">
          {getGreeting()}! Ready to practice?
        </CardTitle>
        <CardBody className="text-white/90">
          <p className="mb-6">
            Start a voice conversation with your AI language companion. Practice
            real conversations and improve your fluency.
          </p>
          <Button
            variant="outline"
            size="xl"
            asChild
            className="border-white bg-white text-coral hover:bg-zinc-100"
          >
            <Link href="/session">Start Session</Link>
          </Button>
        </CardBody>
      </Card>
    </motion.div>
  );
}
