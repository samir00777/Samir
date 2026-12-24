import {
  siDjango,
  siDocker,
  siFastapi,
  siFlask,
  siGit,
  siGithubactions,
  siMongodb,
  siMysql,
  siPostgresql,
  siPython,
  siReact,
  siTailwindcss,
  siTypescript,
} from "simple-icons";

/** Every logo the site can show, by the name used in content/skills.json. */
export const LOGOS = Object.fromEntries(
  [
    siPython,
    siDjango,
    siFastapi,
    siFlask,
    siPostgresql,
    siMysql,
    siMongodb,
    siDocker,
    siGit,
    siGithubactions,
    siReact,
    siTypescript,
    siTailwindcss,
  ].map((logo) => [logo.slug, logo]),
);
