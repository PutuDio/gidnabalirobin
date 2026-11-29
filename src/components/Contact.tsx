"use client";
import { useState, type FormEvent } from "react";
import { useTranslation } from "../lib/i18n";
import ScrollReveal from "./ScrollReveal";
import { motion } from "framer-motion";
import { MessageCircle, ArrowRight, Send } from "lucide-react";

export default function Contact({ form = false }: { form?: boolean }) {
  const { t, whatsappNumber, telegramUsername, i18n } =
    useTranslation("common");
  const lang = i18n.language as "en" | "ru";
  const waLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t("contact.message"))}`;
  const tgLink = `https://t.me/${telegramUsername}?text=${encodeURIComponent(t("contact.message"))}`;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [channel, setChannel] = useState<"whatsapp" | "telegram">("whatsapp");
  const [message, setMessage] = useState("");
  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const greeting =
      lang === "ru"
        ? `Здравствуйте, Робин, меня зовут ${name}.`
        : `Hello Robin, I am ${name}.`;
    const text = `${greeting}\nEmail: ${email}\n\n${message}`;
    const url =
      channel === "whatsapp"
        ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`
        : `https://t.me/${telegramUsername}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="contact" className="py-24 md:py-32 bg-neutral">
      <div className="max-w-7xl mx-auto px-6">
        <ScrollReveal className="relative bg-ink rounded-2xl overflow-hidden px-8 md:px-16 py-16 md:py-20">
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-primary/10 translate-x-32 -translate-y-32 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-primary/10 -translate-x-16 translate-y-16 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-10">
            {/* Left: text */}
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest border border-white/25 text-white/70 mb-6">
                {t("contact.eyebrow")}
              </span>
              <h2
                className="text-4xl md:text-6xl font-bold text-white leading-tight mb-4 tracking-tight"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                {t("contact.title")}
              </h2>
              <p className="text-white/70 text-base leading-relaxed">
                {t("contact.description")}
              </p>
            </div>

            {form ? (
              <form
                onSubmit={sendMessage}
                className="w-full max-w-md space-y-3"
              >
                <input
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-full border border-white/20 bg-white/10 px-5 py-3 text-white placeholder:text-white/50"
                  placeholder={t("contact.name")}
                />
                <label className="block text-sm text-white/80">
                  {t("contact.sendVia")}
                  <select
                    value={channel}
                    onChange={(event) =>
                      setChannel(event.target.value as "whatsapp" | "telegram")
                    }
                    className="mt-2 w-full rounded-full border border-white/20 bg-ink px-5 py-3 text-white"
                  >
                    <option value="whatsapp">WhatsApp</option>
                    <option value="telegram">Telegram</option>
                  </select>
                </label>
                <textarea
                  required
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  className="w-full rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-white placeholder:text-white/50"
                  rows={4}
                  placeholder={t("contact.messagePlaceholder")}
                />
                <button
                  type="submit"
                  className="rounded-full bg-primary px-7 py-3 font-bold text-gray-900"
                >
                  {t("contact.sendMessage")}
                </button>
              </form>
            ) : (
              <div className="flex flex-col gap-4 flex-shrink-0">
                <motion.a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-3 px-7 py-4 bg-primary hover:bg-primary-hover text-gray-900 font-bold rounded-full transition-colors duration-300"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <MessageCircle className="w-5 h-5" />
                  {t("contact.whatsappButton")}
                  <ArrowRight className="w-4 h-4" />
                </motion.a>
                <motion.a
                  href={tgLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-3 px-7 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-full border border-white/25 transition-all duration-300"
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Send className="w-5 h-5" />
                  {t("contact.telegramButton")}
                  <ArrowRight className="w-4 h-4" />
                </motion.a>
              </div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
