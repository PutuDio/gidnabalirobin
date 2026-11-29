"use client";
import Image from "next/image";
import { useTranslation } from "../lib/i18n";
import { motion } from "framer-motion";
import ScrollReveal from "./ScrollReveal";
import { CheckCircle } from "lucide-react";

export default function About() {
  const { t } = useTranslation("common");

  return (
    <section id="about" className="py-24 md:py-32 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          {/* Left: Image */}
          <ScrollReveal className="relative">
            <div className="absolute -top-8 -left-8 w-64 h-64 rounded-full bg-primary-tint -z-10" />
            <div className="absolute -bottom-4 -right-4 w-40 h-40 rounded-full bg-neutral -z-10" />
            <div className="relative rounded-2xl overflow-hidden aspect-[4/5]">
              <Image
                src={t("about.image")}
                alt={t("about.imageAlt")}
                fill
                className="object-cover hover:scale-105 transition-transform duration-700"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
            <motion.div
              className="absolute -bottom-6 -right-4 md:-right-8 bg-primary text-gray-900 px-6 py-5 rounded-2xl"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <p
                className="text-4xl font-bold leading-none"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                {t("about.badge.value")}
              </p>
              <p className="text-gray-900/75 text-xs uppercase tracking-widest mt-1">
                {t("about.badge.label")}
              </p>
            </motion.div>
          </ScrollReveal>

          {/* Right: Content */}
          <ScrollReveal delay={0.1}>
            <span className="inline-flex mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
              {t("about.eyebrow")}
            </span>
            <h2
              className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight tracking-tight mb-8"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              {t("about.title")}
            </h2>
            <div className="space-y-4 mb-8">
              {[0, 1, 2].map((i) => (
                <p key={i} className="text-gray-600 leading-relaxed text-base">
                  {t(`about.description.${i}`)}
                </p>
              ))}
            </div>
            <div className="relative pl-5 border-l-2 border-primary py-2 mb-8">
              <p className="text-gray-800 font-medium italic text-base leading-relaxed">
                {t("about.mission")}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                "privateTours",
                "russianSpeaking",
                "airportTransfer",
                "support",
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-2.5 rounded-xl bg-neutral px-4 py-3"
                >
                  <CheckCircle className="w-4 h-4 text-gray-900 flex-shrink-0" />
                  <span className="text-gray-700 text-sm">
                    {t(`about.features.${feature}`)}
                  </span>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
