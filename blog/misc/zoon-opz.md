---
title: The synth that waited 8 years for AI
published: false
description: "How I built zoon, new synths, drum machines and effects for teenage engineering's OP-Z, with AI agents: no documentation, no firmware mods, a TR-909 squeezed into 50 KB, and a year of work done in six weeks."
tags: music, synth, ai, dsp
cover_image: ''
date: '2026-12-17T10:00:00Z'
---

There's one device that follows me everywhere. On trains, in planes, in hotel rooms after a conference: the [OP-Z](https://teenage.engineering/products/op-z) from teenage engineering. It's a tiny synthesizer and sequencer that fits in a jacket pocket, and for years it has been my go-to way to scratch the itch of making music when I'm away from home.

For years, I also had a wish: making my own synths for it.

A few weeks ago, I finally did. And it turns out the OP-Z had been waiting for this since 2018.

> 📸 **TODO image** — The OP-Z on the go: in a bag, on a train tray table or a hotel desk (cover candidate). Suggested file: `./assets/zoon-op-z/opz-travel.jpg`

## TL;DR

- I built [**zoon**](https://sinedied.github.io/zoon/), a web app that brings new sounds to the OP-Z: 16 new engines so far, with synths, drum machines, tape effects and master effects.
- No firmware modification: the OP-Z was designed in 2018 to load sound engines as plug-ins. Nobody outside teenage engineering could make them... until very recently.
- There's zero documentation. Everything came from reverse engineering and testing on the device, with the help of AI agents.
- The hardest constraint isn't the CPU, it's the memory: I had to fit a TR-909 inspired drum machine in a 50 KB slot.
- What should have taken me a year took about six weeks.

## The joy of limitations

I love the OP-Z for its limitations. You get 16 steps, 4 knobs and a keyboard, and that's it. No menus to dive into, no mouse, and most importantly: **no screen**.

That last one sounds like a weakness, but for me it's the whole point. Without a screen, you can't stare at waveforms or tweak numbers. You have to listen. All of your focus goes to the sound and the music, and it's incredibly fast to pick up and start jamming. It's also one of the rare moments where I spend creative time *away* from screens, which these days feels like a luxury.

The OP-Z was first unveiled at NAMM in January 2016 and shipped in October 2018. Eight years later, it's still in my bag.

> 📸 **TODO image** — Close-up of the OP-Z: no screen, the 4 colored knobs, the keys. Suggested file: `./assets/zoon-op-z/opz-closeup.jpg`

## The itch

The downside? The built-in synths are quite simple. They sound good, they're fun, but you quickly reach the edges of what they can do.

And that has always felt like a waste to me, because there's a capable chip inside: an Analog Devices Blackfin DSP running at 400 MHz. For all the years I've used this synth, I kept thinking: *I wish I could make my own engines for it.*

Then, not long ago, [op-free](https://github.com/mutlisensor/op-free) came out. Building on [ioma8's work](https://github.com/ioma8/opz-firmware-notes), who first decrypted the OP-Z firmware, the project showed (with a lot of help from Claude) that you could build brand new sound engines and load them onto the device.

You can guess what happened next. I had stars in my eyes, and I got to work right away. ✨

## A 2018 synth built for plug-ins

Here's the part I find mind-blowing. Every OP-Z synth and effect is a small DSP module that the operating system loads from its storage, and calls through a handful of functions. Teenage engineering designed the OP-Z with a **plug-in system for sound engines**, back in 2018.

To my knowledge, very few hardware synths have done that. Roland tried something similar in 2014 with its Plug-Out system on the System-1, letting you load software recreations of classic synths into the hardware. But the OP-Z goes further: synths, drums and effects are all interchangeable modules.

Which means that adding a new engine **doesn't require touching the firmware at all**. Everything was already planned for. The machine was simply waiting for someone to write new engines.

In 2018, writing those engines without any documentation would have been a crazy amount of work. In the era of AI agents, the door is suddenly wide open. This machine was ahead of its time.

## Working blind

Making engines for the OP-Z is a strange way of working, because you're coding for a machine that has **no documentation whatsoever**. Everything you know, you learn either by reverse engineering the firmware code, or by testing things on the device and seeing what happens (or what crashes 💥).

Even the DSP itself isn't easy to learn about. Analog Devices' official toolchain for it is a paid product, so I had to piece things together from obscure docs and the old open source GCC port for Blackfin.

So one of the first things I built was a workbench. A simulator that runs on my computer and models what the OP-Z does around an engine, so I could:

- imagine and design new engines before even touching the device,
- hear whether they actually sound good,
- test the ergonomics, by playing them on an on-screen OP-Z with my computer keyboard,
- and tweak their sound.

That workbench later became the **zoon lab**. It plays an engine on an on-screen OP-Z (or from a real OP-Z plugged in), and rebuilds it every time I save a file.

> 📸 **TODO image** — Screenshot of the zoon lab playing one of the synths, with the tweaks panel visible. Suggested file: `./assets/zoon-op-z/zoon-lab.png`

The lab also gives me access to settings that are **never exposed to the user**. I call them tweaks: hidden parameters I can adjust while playing, to fine tune the sound until it feels right. Once I'm happy, they get baked into the engine's code. And that's essential, because on the device itself you have very few knobs to play with.

## 8 knobs to rule them all

How few? On the OP-Z, each track has pages of 4 knobs. The engine gets two parameters of its own, P1 and P2. Then come the filter, resonance and the envelope page. That's **8 controls** you can reach directly. You can get to about a dozen if you dig a bit further, and up to 16 if you count the LFO page, where the OS itself has its say on the result.

So a big part of the work was figuring out how to build **macro synths**: engines that pack the widest possible sound range into those few controls. I spent a *lot* of time thinking about this, and I'm quite happy with where it landed.

Take **fuse**, a two-operator FM synth. On it, the filter knob becomes the FM feedback: on one half the carrier feeds the modulator, on the other the modulator feeds itself. Resonance becomes a warm overdrive. Decay switches between a pluck and a held note around its middle, sustain shapes the modulator's level over time, and release adds a stereo width or chorus.

The other synths follow the same idea:

- **ph3**: the famous acid line, with its squelchy resonant filter, slides and a built-in distortion pedal.
- **supasaw**: seven detuned saws spread in stereo, after the measurements of the JP-8000's supersaw.
- **bonze**: a singing monk gliding through eight French vowels, inspired by Delay Lama, one of my favorite synths of all time.

I know this makes my engines less accessible than the built-in ones: you need to read the docs to know what each knob does. But that was also the goal: to add more depth and possibilities to the machine, not to replace what's already there. Each engine has its own guide on the [engines page](https://sinedied.github.io/zoon/#/engines), with a player to try it right in the browser before installing it.

> 📸 **TODO image** — Screenshot of an engine's page in the zoon app (fuse or ph3), showing the knob map and the in-browser player. Suggested file: `./assets/zoon-op-z/engine-page.png`

## The tape track hack, done right

The OP-Z has a dedicated tape track, with a fixed effect that works like a tape loop you can manipulate. Back in the day, OP-Z users found a hack in the official app that let them replace this tape effect with one of the regular effects meant for the FX1 and FX2 send buses ([the original thread](https://op-forums.com/t/i-added-a-delay-plug-to-fx2-to-and-fx-plugs-to-the-tape-track/24056) is still up).

It sort of worked, but these effects weren't designed for it, and it could crash the machine.

Digging into the firmware, I found that the tape slot accepts any effect. So I could make effects built *for* that slot, within its exact CPU and memory limits, so they wouldn't crash the machine this time.

Being a huge trance fan, my first effect had to be a **trance gate**. 🔊

**gater** chops, reverses, tremolos or ducks the tracks you send to the tape, and you program it with the tape track's own sequencer. It took many iterations to make it intuitive within the limits of the machine. The trickiest part: the OP-Z sequencer can't go finer than 1/16 steps, but a good trance gate needs 1/32. So the keys ended up mapping gate shapes like "first half", "second half", "hold" or "one and a half steps", so you can program 1/32 patterns with 1/16 steps.

> 📸 **TODO image** — gater in action on the OP-Z's tape track, or its key map from the engines page. Suggested file: `./assets/zoon-op-z/gater.jpg`

### buffer, the crash magnet

I kept going down that path, and added more tape effects. One of them caused more trouble than all the others combined: **buffer**.

I've always loved [dblue's Glitch](https://illformed.com/) plugin, and its idea of switching effects step by step to create glitches and breaks. That concept fits the spirit of the original tape effect perfectly, since you could already sequence it step by step. With buffer, each key plays a different effect on the tape: delays, distortion and filters, but also retriggers, tape stops and scratches.

And because the tape is its own bus, it turns into a sequenced multi-effect. My FX1 and FX2 tracks always end up being a delay and a reverb (you always need those, right?), so I never really got to play with choruses, distortions and the like. Now I can.

But buffer froze my OP-Z again, and again, and again before I managed to stabilize it. More on that in a bit.

> 📸 **TODO image** — buffer's key map, or buffer playing in the lab. Suggested file: `./assets/zoon-op-z/buffer.png`

## Surprise: the master is a slot too

This one happened completely by accident. While testing my new engines with the official OP-Z app, I switched to the master track. And there, just like on the tape track, the app showed an engine slot: the **master chorus**.

It's the fixed effect on the OP-Z's master output, with a single knob. I always found it pretty useless: on drums, it adds a doubling effect that makes them unusable. And digging into the firmware again, it turned out that just like the tape, the master slot accepts other effects too.

Of course, this gave me new ideas. Some for live performance, some to make your tracks sound a bit more polished, or dare I say... mastered.

- **push**: one of my favorite effects ever is the classic OTT preset, a multiband compressor that squashes and lifts everything to make a mix bright and punchy. push brings it with a single knob.
- **stripes**: a side band filter, like the SBF on Roland's TR-6S, which I always loved for live performance.
- **overdone**: a hard overdrive for kick-heavy styles.
- **stage**: a stereo widener that never changes your mono mix.
- **vinyl**: one-knob record wear, from a light squash to a crackling old record.

> 📸 **TODO image** — Screenshot of the official OP-Z app on the master track, showing the chorus slot. Suggested file: `./assets/zoon-op-z/opz-app-master.png`

## It's not (always) the CPU

You have to keep in mind that the OP-Z is a machine with a lot of limitations. In terms of CPU, there's a global limit for each block of audio, and from how the OS handles it, I worked out a CPU budget for each kind of engine. When the synths and drums go over, the OS starts killing notes.

When I started getting crashes, my first guess was that my engines were too heavy on the CPU. With buffer, I spent days chasing freezes, building probes to measure the load, and swapping engines in and out.

Turns out, it had nothing to do with the CPU. The freezes went away every time I replaced *another* engine, **fuse**, and came right back when I put it back on its track. The culprit was a tiny loop in fuse, of a very particular shape, that makes the Blackfin core freeze for reasons that are still unknown. Remove that loop, same sound, no more freezes. Then the exact same pattern showed up later in my 909 drum kit.

Other crashes came from equally obscure corners. Some memory accesses, when the processor speculates them ahead of a branch, can hang the chip. And an effect's memory can be wiped by the OS between two calls, without warning.

Every time I crashed my OP-Z, I learned something. And every time, I turned the lesson into a rule, checked automatically by my build and test tools whenever possible. Now, if an engine contains that freezing loop, it simply doesn't build. That's how I got to engines that I hope are at least as stable as the official ones.

> 📸 **TODO image** — Optional: an OP-Z frozen with all its LEDs stuck, or a crash log. Suggested file: `./assets/zoon-op-z/opz-freeze.jpg`

## Memory, the real boss

The real limit is memory. Every engine on the OP-Z, whether it's a synth, an effect or a drum machine, lives in a fixed memory slot. And there are only three sizes:

- 8 slots of **50 KB**,
- 50 slots of **10 KB**,
- 32 slots of **5 KB**.

A bunch of them are taken by the built-in engines. Your code, constants, tables, samples: *everything* must fit in that slot. On top of that, the state of a synth voice, the memory it gets to keep between two calls, is **280 bytes**. Exactly the length of a tweet.

To give you an idea, the paragraph you just read is already bigger than that.

## Squeezing a 909 into 50 KB

Where this hurt the most was drum machines. I wanted to bring the classics to the OP-Z: my takes on Roland's TR-808 and TR-909, named **otoh** and **nioh**.

The 909 is a hybrid machine. Its kick, snare, toms, rim and clap are analog sounds that I could synthesize. But its hi-hats and cymbals are **samples**. Even on the original machine, they were stored as 6-bit samples to save space, back in 1983.

Let's do the math. The closed hat, open hat, crash and ride add up to about 2.6 seconds of audio. In mono, 44.1 kHz and 16 bits, that's **about 230 KB**. My budget? One 50 KB slot, which also needs to hold the synthesis code for all the other sounds. In the end, the samples had to fit in about **25 KB**.

So we had to get creative:

- **Lower sample rates**: 29.4 kHz for the hats, 25.2 kHz for the crash and ride, with a pre-emphasis to keep the highs crisp.
- **4 bits per sample** for the core of each sound, in blocks of 32 samples sharing a volume scale. That's about as clean as the 909's original 6-bit ROMs at full level.
- **3 bits per sample** for the quiet tails, where the original ROMs weren't any better anyway.
- **Looped tails**: we keep the attack and the body of each cymbal, and the end of the tail is rebuilt as a loop with crossfades, following the original's volume envelope.

That last one took a few rounds. The first loops had an audible tremolo, because they replayed the volume bumps of the source sample. We had to flatten the looped region band by band. Then the open hat sounded like it had a reverb, because its loop came back too often, so it needed to keep more of its original material.

The final result uses **51,168 bytes of the 51,200 available**. At one point, there were only **4 bytes** left in the slot. The 808 kit isn't far behind, at 50,744 bytes.

> 📸 **TODO image** — nioh in the lab, or a before/after waveform of the crash sample (original vs 4/3-bit looped version). Suggested file: `./assets/zoon-op-z/nioh-crash.png`

## AI is a better code golfer than me

None of this would have been possible by hand. Not in this timeframe, and honestly, probably not at all.

I have no problem admitting that today's AI models are **way better than me at code golfing**, the art of making code as small as possible. Same goes for squeezing out CPU cycles. My job was to design the engine: its structure, its sound, what each knob does, and to tweak it until it felt right in the lab. Then the AI took over to optimize memory and CPU.

Some of the commit messages from the last few days read like this:

```
feat(engines): shön v17, 40 % smaller, the same sound
feat(engines): shön v19, fits its slot, the same sound
perf(engines): shön size pass 2, bit-identical
```

Calculating and optimizing this by hand, byte by byte, while checking that the output stays bit-identical? I wouldn't even have tried.

## A year of work in six weeks

I learned a ton on this project. It's fascinating to see how AI makes things possible that were simply unthinkable before, especially on very constrained devices like this one.

Let me put some numbers on it. The first commit is from November 3. Since then:

- **16 engines** released, with more in the lab,
- **~1,000 commits** on the main branch,
- **~34,000 lines** of fixed-point C for the engines,
- plus the web app, the lab, the simulator and a dev CLI to build, crash-check and measure the CPU of every engine.

Doing all this by myself, the old way, would have taken at least a year. It took about six weeks.

## Keeping old gear alive

One thing has always worried me with the OP-Z: the companion app. Changing sound engines, managing samples, backing up your projects... it all goes through teenage engineering's mobile app. How long will it be supported? What happens when it stops working on the next version of iOS or Android?

Once again, the OP-Z turned out to be well designed. Everything the app does goes through **MIDI**, over USB or Bluetooth. Sure, the protocol had to be reverse engineered from the firmware to understand how it works. But it means that zoon can do the same, right from your browser:

- with a USB-C cable or over Bluetooth in Chrome and Edge, on desktop and Android,
- over Bluetooth on iPhone and iPad with the Bluefy browser,
- even offline, as it's a single HTML file you can install as an app.

So even if teenage engineering stops supporting their app one day, you'll still be able to back up your OP-Z and get new sounds on it.

> 📸 **TODO image** — Screenshot of the zoon app's device page (connect, backup, install). Suggested file: `./assets/zoon-op-z/zoon-app.png`

And that's what I find the most exciting about the current wave of synths opening up. Some manufacturers now officially ship SDKs, and even encourage people to vibe code engines for their hardware. Others, like the OP-Z, get opened unofficially by their community. Either way, it's a fantastic way to **extend the life of these machines**, way beyond what their makers planned.

## What's next

I'm far from done. I still have plenty of ideas, and a few new synths and drum kits are already cooking in the lab. 👀

If you have an OP-Z, give [zoon](https://sinedied.github.io/zoon/) a try. Make sure your OP-Z runs the latest firmware, and back it up before changing anything (zoon will prompt you to). One important warning: zoon's engines can't be used alongside other custom engines, as their memory slots may clash. If you installed op-free or other custom engines before, you'll have to factory reset your OP-Z first.

It's still in beta, so if you hit a bug, please report it so I can fix it.

> *Note that zoon is an independent project, not affiliated with teenage engineering. OP-Z is their product and trademark.*

## Going further

- **zoon app**: [sinedied.github.io/zoon](https://sinedied.github.io/zoon/)
- **Engines and their docs**: [sinedied.github.io/zoon/#/engines](https://sinedied.github.io/zoon/#/engines)
- **GitHub repo**: [sinedied/zoon](https://github.com/sinedied/zoon) (source code and SDK will be available soon)
- **Where it all started**: [op-free](https://github.com/mutlisensor/op-free) and [ioma8's firmware notes](https://github.com/ioma8/opz-firmware-notes)

If you enjoy zoon, a ⭐️ on [GitHub](https://github.com/sinedied/zoon) or a [coffee](https://ko-fi.com/sinedied) is always appreciated!
