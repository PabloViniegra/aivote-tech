import assert from "node:assert/strict";
import { test } from "node:test";
import { localizeFeaturedPoll } from "./featured-localized.ts";
import type { Poll } from "./types.ts";

function makeLegacyLeadingCompanyPoll(): Poll {
  return {
    id: "ai-leading-company",
    ownerId: "aivote",
    question: "Which company do you think is leading the AI race?",
    options: [
      { id: "o0", label: "OpenAI", icon: "/logos/openai.svg" },
      { id: "o1", label: "Anthropic", icon: "/logos/anthropic.svg" },
      { id: "o2", label: "Google", icon: "/logos/google.svg" },
      { id: "o3", label: "SpaceX", icon: "/logos/spacex.svg" },
      { id: "o4", label: "Other", icon: "/logos/other-ai.svg" },
    ],
    status: "open",
    createdAt: 0,
  };
}

test("localizeFeaturedPoll upgrades legacy SpaceX option to xAI and translates Spanish", () => {
  const stored = makeLegacyLeadingCompanyPoll();

  const en = localizeFeaturedPoll(stored, "en");
  assert.equal(en.options[3].label, "xAI");
  assert.equal(en.options[3].icon, "/logos/xai.svg");

  const es = localizeFeaturedPoll(stored, "es");
  assert.equal(
    es.question,
    "¿Qué empresa crees que está liderando la carrera de la Inteligencia Artificial?",
  );
  assert.equal(es.options[3].label, "xAI");
  assert.equal(es.options[3].icon, "/logos/xai.svg");
  assert.equal(es.options[4].label, "Otras");
});

test("localizeFeaturedPoll leaves customized polls untouched", () => {
  const customized: Poll = {
    ...makeLegacyLeadingCompanyPoll(),
    options: [
      { id: "o0", label: "OpenAI" },
      { id: "o1", label: "Anthropic" },
      { id: "o2", label: "Google" },
      { id: "o3", label: "Custom" },
      { id: "o4", label: "Other" },
    ],
  };

  assert.equal(localizeFeaturedPoll(customized, "es"), customized);
});
