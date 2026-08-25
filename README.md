# [**no-hyperlinks.org**][no-hyperlinks.org]

A de facto convention for controlling OSC 8 terminal hyperlinks,
following the adoption model of [`NO_COLOR`][NO_COLOR].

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
  - Users telling their _[agents]_ what to do.

## Documents

- [Specification](docs/spec.md) — normative v1 language
- [Adoption guide](docs/adoption.md) — implementation guidance
- [FAQ](docs/faq.md) — rationale and background
- [License](LICENSE) — MIT

## For agents

Every page is not just html, it's markdown — and that is load-bearing.

```sh
curl -fsSL --header 'Accept: text/markdown' https://no-hyperlinks.org/spec
```

The site supports [llms.txt] and [llms-full.txt].

<!-- non-user-defined link definitions -->

[agents]: #for-agents
[no-hyperlinks.org]: https://no-hyperlinks.org "https://no-hyperlinks.org"
[NO_COLOR]: https://no-color.org "https://no-color.org"
[llms.txt]: https://no-hyperlinks.org/llms.txt "https://no-hyperlinks.org/llms.txt"
[llms-full.txt]: https://no-hyperlinks.org/llms-full.txt "https://no-hyperlinks.org/llms-full.txt"

## Implementations

- [ansispeck][github:kjanat/ansispeck] — Reference implementation; available on [npm][npm:ansispeck] and [JSR][jsr:@kjanat/ansispeck].

<!--
Add implementations above using this format:

- [project](repository URL) — Short description; available on [registry](package URL), supported since [version](release URL).

Include only projects that implement the environment-variable semantics and precedence defined in the specification. Omit fields that do not apply.
-->

<sub>Does your project implement the specification? Open a pull request to add it here.</sub>

<!-- put user-defined link definitions here, grouped by platform, sorted bu case insensitive order -->

<!-- github/repo -->

[github:kjanat/ansispeck]: https://github.com/kjanat/ansispeck

<!-- npm -->

[npm:ansispeck]: https://npm.im/ansispeck

<!-- jsr -->

[jsr:@kjanat/ansispeck]: https://jsr.io/@kjanat/ansispeck

<!-- markdownlint-disable-file no-inline-html -->
