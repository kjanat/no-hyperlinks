# no-hyperlinks

[**no-hyperlinks.org**][no-hyperlinks.org]

A de facto convention for controlling OSC 8 terminal hyperlinks, following the adoption model of [`NO_COLOR`](https://no-color.org).

Two environment variables. One precedence rule.

| Variable           | Effect                                                      |
| ------------------ | ----------------------------------------------------------- |
| `NO_HYPERLINKS`    | Disable OSC 8 hyperlinks globally                           |
| `FORCE_HYPERLINKS` | Enable OSC 8 hyperlinks when heuristics would suppress them |

If both are set, `NO_HYPERLINKS` wins.

## Precedence

1. Explicit CLI flags or app config
2. `NO_HYPERLINKS`
3. `FORCE_HYPERLINKS`
4. Automatic TTY / capability detection

When disabled, emitters should render destinations as plain-text URLs instead of hyperlink-only labels.

## Who this is for

- **CLI authors** deciding when to emit OSC 8
- **Library maintainers** who want one reusable hyperlink decision function
- **Terminal emulators, multiplexers, pagers** that preserve, strip, or document hyperlink behavior
- **Users** who want global control over terminal hyperlinks

## Documents

- [Specification](docs/spec.md) — normative v1 language
- [Adoption guide](docs/adoption.md) — implementation guidance
- [FAQ](docs/faq.md) — rationale and background

[no-hyperlinks.org]: https://no-hyperlinks.org "https://no-hyperlinks.org"
