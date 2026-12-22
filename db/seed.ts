import { config } from "dotenv";
config({ path: ".env.local" });
import { db } from "./index";
import { courses, courseAliases } from "./schema";
import { normalize } from "../lib/resolve";

const seed = [
  {
    slug: "theory-of-computation",
    name: "Theory of Computation",
    aliases: [
      "Formal Language and Automata Theory",
      "Formal Language Automata Theory",
      "Automata Theory",
      "Theory of Automata",
    ],
  },
  {
    slug: "database-systems",
    name: "Database Systems",
    aliases: [
      "Database Management System",
      "Database System",
      "DBMS",
      "Database Structures",
      "Database Engineering",
    ],
  },
  {
    slug: "computer-organization-and-architecture",
    name: "Computer Organization and Architecture",
    aliases: ["COA", "Computer Organization", "Computer Architecture"],
  },
  {
    slug: "object-oriented-programming",
    name: "Object Oriented Programming",
    aliases: [
      "Object Oriented Design and Programming",
      "OODP",
      "OOP",
      "Object Oriented Programming using Java",
      "Object Oriented Design and Programming using Java",
      "Object Oriented Programming using C++",
      "Object Oriented Design and Programming using C++",
    ],
  },
  {
    slug: "algorithm-analysis-and-design",
    name: "Algorithm Analysis and Design",
    aliases: ["Design and Analysis of Algorithm"],
  },
  {
    slug: "discrete-mathematics",
    name: "Discrete Mathematics",
    aliases: [
      "Discrete Mathematical Structure",
      "Discrete Mathematics Structure",
    ],
  },
];

async function main() {
  for (const c of seed) {
    const [row] = await db
      .insert(courses)
      .values({ slug: c.slug, name: c.name })
      .returning();
    for (const a of [c.name, ...c.aliases]) {
      await db
        .insert(courseAliases)
        .values({ alias: normalize(a), courseId: row.id });
    }
  }
  console.log("seeded");
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
})
