# MOONDAY Product Requirements

**Status:** Living product definition  
**Current target:** Private companion for one person, with optional local accounts ([ADR 0008](docs/adr/0008-authorized-scope-beyond-v0-1.md))  
**Product name:** Mindful Optimist Onboard Navigator Developed Around You

## Why we are building this

People often need help naming a feeling, untangling a thought, or carrying useful context from one day into the next. General chatbots can answer a prompt, but they rarely feel continuous, emotionally calibrated, or intentionally private.

MOONDAY is a small moonlit companion that listens, remembers what matters, and helps the user understand what they could not easily explain. It should make reflection easier without presenting itself as a therapist, diagnosing the user, or manufacturing intimacy.

## Product promise

MOONDAY gives one person a calm, practical place to:

- talk through daily life and receive emotionally aware responses;
- preserve meaningful context across conversations;
- check in on mood and notice non-clinical patterns over time;
- turn conversations into daily or weekly reflections and useful artifacts;
- choose the companion's warmth, humor, directness, and response style;
- use text or optional voice without losing core functionality;
- inspect, correct, disable, or delete what the companion remembers.

## Target user

The initial user is an individual running MOONDAY privately who wants a personal reflection companion and is comfortable configuring a local web application and AI provider credentials. An installation may hold a few local accounts that its owner creates; multi-user SaaS needs are outside the product boundary.

## Core jobs to be done

1. **Untangle a thought:** “Help me understand what is bothering me without overreacting or diagnosing me.”
2. **Continue where I left off:** “Remember the useful parts of earlier conversations and bring them up only when relevant.”
3. **Notice patterns:** “Help me see recurring moods, stressors, wins, and goals in tentative, practical language.”
4. **Adapt to me:** “Respond with the tone, language, length, and level of directness I prefer.”
5. **Stay in control:** “Show me what is stored and let me edit, delete, or prevent it.”
6. **Bring outside context:** “React thoughtfully to text, links, or images I deliberately share without monitoring me.”

## Functional requirements

### Conversation

- Create, continue, rename, branch, summarize, search, and delete persistent conversations.
- Stream or near-stream assistant responses and expose recoverable errors.
- Support response steering, editing, regeneration, and explicit feedback.
- Use a server-owned conversation lifecycle and structured API errors.

### Emotional reflection

- Classify a small set of emotion labels and numeric mood signals.
- Describe emotional interpretations as possibilities, never facts or diagnoses.
- Support mood check-ins, daily reflection, trends, and weekly reflection.
- Let the user correct or dismiss generated insights.

### Memory

- Extract only stable, reusable, or explicitly requested memories.
- Retrieve a small relevant subset using semantic and deterministic ranking signals.
- Never automatically place sensitive memories into ordinary chat context.
- Let the user view, edit, delete, clear, or disable memory extraction.
- Never store secrets, credentials, precise locations, medical claims, or unnecessary third-party details as memories.

### Personality and language

- Offer built-in characters and let people make their own.
- Allow controlled variation in warmth, humor, sarcasm, formality, directness, and response length.
- Preserve common safety and privacy boundaries across every character.
- Support English and Indonesian response selection and detection.

### Voice and shared context

- Keep text chat fully usable without voice support.
- Turn recorded speech into text that is reviewed before it is sent; read replies aloud with a local voice or the browser's.
- Allow user-initiated text, URL, and image context with clear transient-retention behavior.
- Do not scrape feeds, connect social accounts, or monitor users passively.

### Providers and persistence

- Route all language-model calls through a shared provider abstraction.
- Support Groq, Claude, DeepSeek, Kiwi, and a local model through Ollama behind the same interface, and a mode in which nothing leaves the machine.
- Persist conversations, messages, mood logs, journal entries, memories, reflections, character settings, and provider metadata in PostgreSQL or embedded PGlite through Drizzle, with personal text encrypted.
- Export, restore, and delete everything a person owns.
- Keep the memory embedding dimension configurable and pgvector-ready.

## Experience requirements

- The interface feels calm, moonlit, warm, slightly futuristic, and personal—not like a generic SaaS dashboard.
- The animated moon communicates idle, listening, thinking, speaking, and emotional states.
- Responses are usually concise, thoughtful, practical, and free of repetitive empathy.
- Important controls work with keyboard, touch, screen readers, and reduced-motion preferences.
- Mobile and desktop layouts preserve the same core tasks.

## Safety and trust requirements

- MOONDAY never claims to be conscious, alive, a therapist, a doctor, or a replacement for professional support.
- It does not diagnose mental-health conditions or make medical claims.
- Distress receives empathy and grounding; credible risk of harm prompts reaching trusted people or local emergency services.
- Raw private conversations are not logged in normal operation.
- API keys remain server-only and are never stored in the database.
- The app is not publicly reachable. Remote private access uses local accounts and the staging boundary in ADR 0007.

## Success criteria

The product is successful when a private user can reliably complete the core loop:

1. open MOONDAY and start or continue a conversation;
2. receive a response that uses only relevant recent and remembered context;
3. understand or act on the reflection;
4. inspect and control any saved memory;
5. return later and experience useful continuity;
6. complete the loop with text alone, with voice as an optional enhancement.

Quality is evaluated through task completion, response feedback, memory precision, provider reliability, accessibility checks, and regression tests—not by maximizing time spent or emotional dependency.

## Non-goals

- Therapy, diagnosis, crisis treatment, or medical workflows.
- Public character marketplaces, social feeds, followers, or engagement mechanics.
- OAuth, billing, public sign-up, or multi-user SaaS.
- Passive surveillance, feed ingestion, or autonomous actions in external accounts.
- Custom-model training on private conversations.
- Native mobile/desktop clients, 3D avatars, wake words, or complex automation.

## Related documents

- [Architecture](ARCHITECTURE.md)
- [Design](DESIGN.md)
- [Architecture decisions](docs/adr/README.md)
- [Roadmap](ROADMAP.md)
- [Executable work list](TODO.md)
- [Product backlog, as history](docs/product-backlog.md)
