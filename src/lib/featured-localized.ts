import { FEATURED_POLLS } from "./featured.ts";
import type { Locale } from "./i18n.ts";
import type { Poll } from "./types.ts";

// Previously seeded docs may still hold renamed featured option labels.
const LEGACY_OPTION_LABELS = new Map<string, ReadonlyMap<number, string>>([
  ["ai-leading-company", new Map([[3, "SpaceX"]])],
]);

const spanish = new Map(
  Object.entries({
    "ai-usage-frequency": {
      question: "¿Con qué frecuencia usas un asistente de IA al programar?",
      options: [
        "Varias veces al día",
        "A diario",
        "Cada semana",
        "Rara vez",
        "Nunca",
      ],
    },
    "ai-leading-company": {
      question:
        "¿Qué empresa crees que está liderando la carrera de la Inteligencia Artificial?",
      options: ["OpenAI", "Anthropic", "Google", "xAI", "Otras"],
    },
    "ai-main-task": {
      question:
        "¿Para qué usas principalmente la IA en tu trabajo de desarrollo?",
      options: [
        "Escribir código nuevo",
        "Depurar",
        "Escribir pruebas",
        "Documentación y explicaciones",
        "Revisar código",
      ],
    },
    "ai-tool-type": {
      question: "¿Qué tipo de herramienta de IA usas más?",
      options: [
        "Autocompletado en el editor",
        "Asistente de chat",
        "Agente de terminal o del IDE",
        "Ninguna",
      ],
    },
    "ai-agent-changes": {
      question:
        "¿Dejas que los agentes de IA modifiquen varios archivos de tu código?",
      options: [
        "Sí, habitualmente",
        "De vez en cuando",
        "Lo probé y dejé de hacerlo",
        "Nunca",
      ],
    },
    "ai-code-trust": {
      question: "¿Cuánto código generado por IA integras sin cambios?",
      options: [
        "La mayor parte",
        "Aproximadamente la mitad",
        "Un poco",
        "Nada",
      ],
    },
    "ai-productivity": {
      question: "¿Cómo ha cambiado la IA tu productividad al programar?",
      options: [
        "Trabajo mucho más rápido",
        "Trabajo algo más rápido",
        "Sin cambios",
        "Trabajo más despacio",
      ],
    },
  }),
);

export function featuredPolls(locale: Locale) {
  return locale === "es"
    ? FEATURED_POLLS.map((poll) => ({ ...poll, ...spanish.get(poll.id) }))
    : FEATURED_POLLS;
}

export function localizeFeaturedPoll(poll: Poll, locale: Locale): Poll {
  const original = FEATURED_POLLS.find(({ id }) => id === poll.id);
  const legacyLabels = LEGACY_OPTION_LABELS.get(poll.id);

  if (
    !original ||
    original.question !== poll.question ||
    original.options.length !== poll.options.length ||
    !poll.options.every(
      (option, i) =>
        original.options[i] === option.label ||
        legacyLabels?.get(i) === option.label,
    )
  )
    return poll;

  const translated = locale === "es" ? spanish.get(poll.id) : undefined;

  const hasLegacyLabel = poll.options.some(
    (option, i) => original.options[i] !== option.label,
  );

  if (!translated && !original.optionIcons && !hasLegacyLabel) return poll;

  return {
    ...poll,
    question: translated?.question ?? poll.question,
    options: poll.options.map((option, i) => {
      const label = translated?.options[i] ?? original.options[i];
      const icon = original.optionIcons?.[i] ?? option.icon;

      return icon ? { ...option, label, icon } : { ...option, label };
    }),
  };
}
