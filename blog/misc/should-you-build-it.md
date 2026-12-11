---
title: You can build it. Should you?
published: true
description: 'AI coding agents let anyone build their own version of any tool in an afternoon. But publishing yet another vibe-coded open source project has a cost: fragmentation, security risks, and maintained projects drowning in the noise.'
tags: ai, opensource, thoughts
cover_image: ''
date: '2026-12-11T10:00:00Z'
---

We can all build anything now.

Got an idea for a tool? Don't like how an existing one works? Fire up a coding agent, write two lines of prompt, burn some tokens, and you have your own version before lunch. Building something new is exciting, fun, and easier than it has ever been.

But should we, really?

![Ian Malcolm questioning whether scientists should do what they can do](./assets/should-you-build-it/could-vs-should.gif)

## Guilty as charged

Let me be upfront: I'm part of the problem too. I love building my own tools, and AI made it [way too easy](/blog/ai-did-this/). Earlier this year I even wrote about how I ended up [building my own email forwarder](/blog/gmailify/) instead of fighting with existing ones.

But here's the thing: I have *a lot* more personal tools than published ones. Most of them never leave my machine, because they're tailored to my setup, my habits, my weird needs. They wouldn't be useful to anyone else, and that's fine.

A personal tool is not an open source project. And lately I've been trying hard to keep those two things separate.

## Open source is more than a `git push`

I've been maintaining open source projects for more than 20 years now, so let me say this plainly: open source is not pushing code to GitHub and posting "look what I built!" on social media.

It's becoming common to see projects that are just the raw output of a prompt. Nobody reviewed the code. Sometimes nobody even tested it... Nobody checked if the same project already existed. *And nobody has any intention of maintaining it the next month.*

Putting a project out there means making a commitment:

- To a **minimum level of quality**: you read the code, you tested it, you understand what it does.
- To **maintenance**: issues, updates, dependencies, breaking changes in the tools you depend on.
- To **security**: making sure your project doesn't open holes in your users' systems. Unreviewed AI-generated code introducing vulnerabilities is happening more and more, and people trusting your repo pay the price.

If you're not ready for that, keep it private. There's no shame in that.

## The hidden cost

Every new tool that does *almost* the same thing as an existing one adds to the fragmentation. No shared strategy, no governance, no long-term vision. Just another option in an already crowded list.

[![xkcd comic about how attempts to unify competing standards create yet another standard](./assets/should-you-build-it/xkcd-standards.png)](https://xkcd.com/927/)

*The obligatory xkcd: ["Standards"](https://xkcd.com/927/) by Randall Munroe, licensed [CC BY-NC 2.5](https://creativecommons.org/licenses/by-nc/2.5/).*

And it has a real cost. Established open source projects, the ones with years of history and dozens of people who reviewed their code, need contributors. They need visibility. They need support, whether it's money or volunteer time. When everyone vibe codes their own little tool in a corner, those projects get buried under a pile of shiny repos that will be abandoned in a few months.

That's how you slowly starve the projects that have been carefully built, battle-tested, and that will most likely be more reliable and secure over time than anything put together in a few hours.

## Use your agent the other way around

Here's the good news: the same AI agents that make it easy to build a new tool can also help you *not* build one.

Before starting from scratch, ask your agent to look for an existing open source project that already solves your problem. There's often one.

Maybe it looks complicated. Maybe it's not designed exactly the way you would have done it. That's *precisely* where agents shine: they can help you learn the project, understand its concepts, and write the configuration you need. Well-established projects have docs, examples, and years of community knowledge that ended up in the training data of LLMs. More often than not, you'll get a better result than with yet another vibe-coded tool that nobody will maintain!

And if something's missing? Contribute it upstream. Yes, it's harder. You'll have to align with the project's strategy, understand real-world constraints you didn't think of, and go through reviews. But it's hard for a good reason: that's how software gets better for *everyone*, not just for you.

## Before you hit publish

Before turning your weekend project into "open source", ask yourself:

- [ ] Did I search for an existing project that does the same thing?
- [ ] Could I contribute to it instead?
- [ ] Did I actually read and review the code?
- [ ] Did I test it, beyond "it works on my machine"?
- [ ] Did I check for security issues: dependencies, secrets, permissions?
- [ ] Is it generic enough to be useful to someone else?
- [ ] Will I still maintain it six months from now?

If you can't check most of these boxes, it's probably a personal tool. Keep it that way.

## Build more, publish less

I'm not saying you should stop building. **By all means, build all the tools you want!** Personal tools are one of the best things AI brought us, and I'm having a blast with mine. 😄

Just be deliberate about what you publish. And maybe put some of those AI tokens into the projects that are already out there, waiting for a helping hand.
