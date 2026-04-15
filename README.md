# no-hyperlinks

`no-hyperlinks` is a de facto convention for controlling terminal hyperlink emission.

It defines two environment variables:

- `NO_HYPERLINKS` to disable OSC 8 hyperlinks globally
- `FORCE_HYPERLINKS` to enable OSC 8 hyperlinks when local heuristics would otherwise suppress them

The goal is simple: give users and maintainers a shared, predictable way to control terminal hyperlinks across CLI tools, shared output libraries, terminal emulators, multiplexers, pagers, and adjacent tooling.

This effort follows the adoption model of `NO_COLOR`. It is not a formal ECMA, ISO, or IETF standard. It is a public convention intended to become real through clear documentation, ecosystem consensus, and implementation by widely used tools.

## Why this exists

OSC 8 hyperlinks are useful, but today they are governed by fragmented heuristics, tool-specific flags, and terminal-specific behavior. That leaves users without a single obvious way to say:

- never emit hyperlinks here
- always emit hyperlinks here
- show me the actual destination as plain text when links are disabled

That gap matters for accessibility, security review, privacy, supportability, and plain user preference.

## Convention summary

The convention defines this precedence model:

1. Explicit CLI or application config overrides
2. `NO_HYPERLINKS`
3. `FORCE_HYPERLINKS`
4. Automatic capability and TTY detection

If both environment variables are set, `NO_HYPERLINKS` wins.

When hyperlinks are disabled, emitters should render user-relevant destinations as visible plain-text URLs rather than hyperlink-only labels.

## Who this is for

- CLI authors deciding when to emit OSC 8 output
- library maintainers who want one reusable hyperlink decision model
- terminal emulators, multiplexers, and pagers that preserve, strip, or document hyperlink behavior
- users who want global control similar to `NO_COLOR`

## Read the documents

- [Specification](./spec.html): normative v1 language for the convention
- [Adoption guide](./adopt.html): implementation guidance for tools, libraries, and terminal-side software
- [FAQ](./faq.html): rationale, terminology, and background

Markdown source copies live in [`docs/`](./docs/).

## Project position

This project should be judged as a standards/convention effort, not as an application. Its success depends on:

- precise and credible normative language
- minimal, easy-to-implement rules
- broad adoption across languages and tools
- public discussion and revision as the ecosystem responds

Version 1 is intentionally narrow. It standardizes the minimum control surface needed to make hyperlink behavior predictable without trying to redesign terminal capability detection or replace existing per-tool flags.

## Preview

Open [`index.html`](./index.html) directly in a browser, or serve the directory as a static site.
