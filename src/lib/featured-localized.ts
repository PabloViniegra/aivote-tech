import { FEATURED_POLLS } from "@/lib/featured";
import type { Locale } from "@/lib/i18n";
import type { Poll } from "@/lib/types";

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
  if (locale !== "es") return poll;

  const original = FEATURED_POLLS.find(({ id }) => id === poll.id);

  if (
    !original ||
    original.question !== poll.question ||
    original.options.length !== poll.options.length ||
    !poll.options.every((option, i) => original.options[i] === option.label)
  )
    return poll;

  const translated = spanish.get(poll.id);

  if (!translated) return poll;

  return {
    ...poll,
    question: translated.question,
    options: poll.options.map((option, i) => ({
      ...option,
      label: translated.options[i],
    })),
  };
}
