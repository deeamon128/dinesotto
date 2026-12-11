"use client";

import { useState, useEffect } from "react";

const EFFECTS = [
  {
    heading: "The Lombard Effect",
    body: "When background noise rises, people raise their voices to be heard without noticing they are doing it. That makes the room louder, so everyone talks louder again. A full room gets noisier simply by being full. Studies find that voices start to rise once background noise passes roughly 50 to 60 dB. Most busy London restaurants sit well above that.",
    source: "Bottalico et al. 2022",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9023576/",
  },
  {
    heading: "Listening takes effort",
    body: "Following a conversation in a noisy room is not passive. Your brain has to pick out one voice and fill in the words you miss. Researchers call this listening effort, and it draws on the same limited pool of attention you use for everything else. The harder the room, the more it takes, especially for people with hearing loss.",
    source: "Pichora-Fuller et al. 2016",
    href: "https://pubmed.ncbi.nlm.nih.gov/27355771/",
  },
  {
    heading: "It is tiring",
    body: "Hours of effortful listening can leave you drained. Fatigue after a long stretch of trying to follow speech is a common complaint among adults with hearing loss, and a loud restaurant asks for exactly that kind of effort, for the length of a meal.",
    source: "Bess and Hornsby 2014",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5603232/",
  },
  {
    heading: "It even changes how food tastes",
    body: "In experiments, loud background noise made food taste less sweet and less salty, while crunchy food seemed crunchier. In a study using aircraft noise, sweetness was dulled but savoury umami flavours came through more strongly. Food genuinely tastes different in a noisy room.",
    source: "Spence 2014",
    href: "https://link.springer.com/article/10.1186/2044-7248-3-9",
  },
];

export default function NoiseEffects() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <section className="bg-ivory-dark py-24 px-8 border-t border-warm-border">
      <div className="max-w-5xl mx-auto">
        <div className="mb-16">
          <p className="font-sans text-[0.65rem] tracking-[0.2em] uppercase text-amber mb-3">
            What the research shows
          </p>
          <h2 className="font-display text-4xl font-light italic text-green-700">
            What loud restaurants actually do to you.
          </h2>
        </div>

        <div className="flex flex-col">
          {EFFECTS.map(({ heading, body, source, href }, i) => (
            <div
              key={heading}
              className="border-t border-green-800 last:border-b last:border-green-800"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between py-6 text-left cursor-pointer group"
              >
                <h3 className="font-display text-xl italic text-green-700 group-hover:text-green-600 transition-colors">
                  {heading}
                </h3>
                <span
                  className="text-muted/40 shrink-0 ml-4 text-lg transition-transform duration-200 inline-block"
                  style={{
                    transform:
                      mounted && openIndex === i
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                  }}
                >
                  ▾
                </span>
              </button>

              <div
                className="overflow-hidden transition-all duration-300"
                style={{
                  maxHeight: mounted && openIndex === i ? "400px" : "0px",
                }}
              >
                <div className="pb-8 flex flex-col gap-4">
                  <p className="font-sans font-light text-charcoal/80 text-sm leading-relaxed w-full">
                    {body}
                  </p>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-sans text-[0.6rem] tracking-wide uppercase text-amber transition-colors  hover:text-green-300/30"
                  >
                    {"Source: " + source + " \u2197"}
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
