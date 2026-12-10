import { createHash } from "node:crypto";
import { SITE_URL } from "./seo";

/**
 * Files that help AI agents find and use the site: agent skills, an API description and the catalogs that point to them.
 * Everything here describes what the site already does (browse pages, read Markdown, send an enquiry); nothing is invented.
 */

export const HOST = new URL(SITE_URL).hostname;

interface Skill {
  name: string;
  description: string;
  body: string;
}

const skills: Skill[] = [
  {
    name: "browse-projects",
    description: "Find Space Factor's real estate projects in Ahmedabad by area, type or developer, and read the details of one project.",
    body: `# Browse Space Factor projects

Space Factor is an Ahmedabad real estate consultancy. Use this skill to find projects and read their details.

## Steps

1. Read ${SITE_URL}/llms.txt for a short summary of the company, its services, areas and projects.
2. For the full list, open ${SITE_URL}/projects. Filter by area with ${SITE_URL}/projects-in/<area> (for example shela, south-bopal, sanand, wapa, shilaj, iskcon-ambli) or by type with ${SITE_URL}/projects/type/<type> (residential, commercial, mixed-use).
3. Open one project at ${SITE_URL}/projects/<slug>.
4. Every page can be read as Markdown: send the header \`Accept: text/markdown\`, or add \`.md\` to the address (for example ${SITE_URL}/projects.md).

## Notes

- Prices are not published. They are shared on request, so send an enquiry (see the send-enquiry skill).
- Do not invent details that a page does not show. If something is missing, say so and point the person to ${SITE_URL}/contact.
`,
  },
  {
    name: "send-enquiry",
    description: "Send a project or general enquiry to the Space Factor team on behalf of a person who has asked for it.",
    body: `# Send an enquiry to Space Factor

Use this skill only when the person has asked you to contact Space Factor and has given you their name and mobile number.

## Before you send

- Ask the person to confirm the details you will send and that they agree to be contacted. Never send an enquiry on a guess.
- Never use someone else's contact details, and never send more than one enquiry for the same request.

## Request

POST ${SITE_URL}/api/enquiry with a JSON body. The full description is at ${SITE_URL}/.well-known/openapi.json.

\`\`\`json
{
  "name": "Full name",
  "mobile": "9876543210",
  "email": "optional@example.com",
  "message": "What the person wants to know",
  "enquiry_type": "Project Enquiry",
  "project": "optional project name or slug",
  "consent": true
}
\`\`\`

- \`mobile\` is an Indian mobile number (10 digits, optional +91).
- \`enquiry_type\` is one of: Project Enquiry, Price Request, Brochure, Site Visit, Service, Blog, General.
- \`consent\` must be true, and only because the person agreed.
- A successful call returns \`{"ok": true}\`. The team then calls the person back. The endpoint allows 5 enquiries per address per hour.
`,
  },
];

const sha = (s: string) => "sha256:" + createHash("sha256").update(s).digest("hex");

const skillFile = (s: Skill) => `---\nname: ${s.name}\ndescription: ${s.description}\n---\n\n${s.body}`;

export function skillBody(name: string): string | undefined {
  const s = skills.find((x) => x.name === name);
  return s ? skillFile(s) : undefined;
}

export function skillsIndex() {
  return {
    $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    skills: skills.map((s) => ({
      name: s.name,
      type: "skill-md",
      description: s.description,
      url: `/.well-known/agent-skills/${s.name}/SKILL.md`,
      digest: sha(skillFile(s)),
    })),
  };
}

/** RFC 9727 API catalog (application/linkset+json). */
export function apiCatalog() {
  return {
    linkset: [
      {
        anchor: `${SITE_URL}/api/enquiry`,
        "service-desc": [{ href: `${SITE_URL}/.well-known/openapi.json`, type: "application/vnd.oai.openapi+json" }],
        "service-doc": [{ href: `${SITE_URL}/llms.txt`, type: "text/markdown" }],
      },
    ],
  };
}

/** OpenAPI description of the one public write endpoint, the enquiry form. */
export function openApi() {
  return {
    openapi: "3.1.0",
    info: {
      title: "Space Factor website API",
      version: "1.0.0",
      description: "Send an enquiry to Space Factor, an Ahmedabad real estate consultancy. Pages are read as Markdown with an Accept: text/markdown header.",
    },
    servers: [{ url: SITE_URL }],
    paths: {
      "/api/enquiry": {
        post: {
          operationId: "sendEnquiry",
          summary: "Send an enquiry. Only on behalf of a person who has agreed to be contacted.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "mobile", "enquiry_type", "consent"],
                  properties: {
                    name: { type: "string", minLength: 2, maxLength: 120 },
                    mobile: { type: "string", description: "Indian mobile number, 10 digits, optional +91", example: "9876543210" },
                    email: { type: "string", format: "email" },
                    message: { type: "string", maxLength: 2000 },
                    preferred_time: { type: "string", maxLength: 40 },
                    enquiry_type: { type: "string", enum: ["Project Enquiry", "Price Request", "Brochure", "Site Visit", "Service", "Blog", "General"] },
                    project: { type: "string", description: "Project name or slug" },
                    service: { type: "string" },
                    consent: { type: "boolean", enum: [true], description: "The person agreed to be contacted." },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Saved.", content: { "application/json": { schema: { type: "object", properties: { ok: { type: "boolean" } } } } } },
            "422": { description: "A field is missing or invalid." },
            "429": { description: "Too many enquiries from this address (5 per hour)." },
          },
        },
      },
    },
  };
}

/** Agentic Resource Discovery manifest, served at /.well-known/ard.json and the older /.well-known/ai-catalog.json. */
export function ardManifest() {
  return {
    specVersion: "0.91",
    host: { displayName: "Space Factor", domain: HOST, url: SITE_URL },
    entries: [
      {
        identifier: `urn:air:${HOST}:skills/browse-projects`,
        displayName: "Browse Space Factor projects",
        type: "application/agent-skills+md",
        url: `${SITE_URL}/.well-known/agent-skills/browse-projects/SKILL.md`,
        description: skills[0].description,
        representativeQueries: [
          "which residential projects are there in Shela, Ahmedabad",
          "show commercial projects in Ahmedabad",
          "tell me about a project by a specific developer in South Bopal",
        ],
      },
      {
        identifier: `urn:air:${HOST}:skills/send-enquiry`,
        displayName: "Send an enquiry to Space Factor",
        type: "application/agent-skills+md",
        url: `${SITE_URL}/.well-known/agent-skills/send-enquiry/SKILL.md`,
        description: skills[1].description,
        representativeQueries: [
          "contact a real estate consultant in Ahmedabad about a flat",
          "request a site visit for a project in Ahmedabad",
          "ask for the price of a project in Shela",
        ],
      },
      {
        identifier: `urn:air:${HOST}:api/website`,
        displayName: "Space Factor website API",
        type: "application/vnd.oai.openapi+json",
        url: `${SITE_URL}/.well-known/openapi.json`,
        description: "OpenAPI description of the enquiry endpoint.",
        representativeQueries: ["send an enquiry to a real estate consultancy in Ahmedabad", "API to request a callback about a property in Ahmedabad"],
      },
    ],
  };
}
