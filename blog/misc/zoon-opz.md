---
title: My OP-Z was ahead of its time
published: false
description: "How I built zoon, new synths, drum machines and effects for teenage engineering's OP-Z, with AI agents: no documentation, no firmware mods, a TR-909 squeezed into 50 KB, and a year of work done in six weeks."
tags: music, synth, ai, dsp
cover_image: ''
date: '2026-12-17T10:00:00Z'
---

There's one device that follows me everywhere. On trains, in planes, in hotel rooms after a conference: the [OP-Z](https://teenage.engineering/products/op-z) from teenage engineering. It's a tiny synthesizer and sequencer that fits in a jacket pocket, and for years it has been my go-to way to scratch the itch of making music when I'm away from home.

For years, I also had a wish: making my own synths for it.

A few weeks ago, I finally did. And it turns out the OP-Z had been waiting for this since 2018.

![The OP-Z next to a MicroMonsta 2 synth, a power bank, a USB hub and headphones, laid out on a bed next to a travel pouch](./assets/zoon-opz/opz-travel.jpg)
*My travel kit. The OP-Z never leaves the bag (sometimes a friend tags along, like the MicroMonsta 2 here).*

## TL;DR

- I built [**zoon**](https://sinedied.github.io/zoon/), a web app that brings new sounds to the OP-Z: 16 new engines so far, with synths, drum machines, tape effects and master effects.
- No firmware modification needed: the OP-Z was designed in 2018 to load sound engines as plug-ins. Nobody outside teenage engineering could make them... until very recently.
- There's zero documentation. Everything came from reverse engineering and testing on the device, with the help of AI agents.
- The hardest constraint isn't the CPU, it's the memory: Fitting a TR-909 inspired drum machine in 50 KB was a fun challenge.
- What should have taken me at least a year took about six weeks.

## The joy of limitations

I love the OP-Z for its limitations. You get 16 steps, 4 knobs and a keyboard, and that's it. No menus to dive into, no mouse, and most importantly: **no screen**.

That last one sounds like a weakness, but for me it's the whole point. Without a screen, you can't stare at waveforms or tweak numbers. You have to listen. All of your focus goes to the sound and the music, and it's incredibly fast to pick up and start jamming. It's also one of the rare moments where I spend creative time *away* from screens, which these days feels like a luxury.

The OP-Z was first unveiled at NAMM in January 2016 and shipped in October 2018. I wasn't completely convinced at first, but eight years later, it's still in my bag.

## The itch

One downside? The built-in synths are quite simple. They sound good, they're fun, but you quickly reach the edges of what they can do.

And that has always felt like a waste to me, because there's a capable chip inside: an Analog Devices Blackfin DSP running at 400 MHz. For all the years I've used this synth, I kept thinking: *I wish I could make my own engines for it.*

I wasn't the only one dreaming about it. For a long time, I had been closely following [ioma8's investigation](https://github.com/ioma8/opz-firmware-notes) of the OP-Z's insides, work that started way before AI agents were a thing.

Then, not long ago, [op-free](https://github.com/mutlisensor/op-free) came out. With a lot of help from Claude, the project found a way to dump the official firmware, and proved that you could build brand new sound engines and load them onto the device.

You probably can guess what happened next. I had stars in my eyes, and started to work right away!

![Dwight Schrute from The Office cracking his knuckles, with the caption "Let's do this!"](./assets/zoon-opz/lets-do-this.gif)

## A 2018 synth built for plug-ins

Here's the part I find mind-blowing. Every OP-Z synth and effect is a small DSP module that the operating system loads from its storage, and calls through a handful of functions. Teenage engineering designed the OP-Z with a **plug-in system for sound engines**, back in 2018.

To my knowledge, very few hardware synths have done that. Roland tried something similar in 2014 with its Plug-Out system on the System-1, letting you load software recreations of classic synths into the hardware. But the OP-Z goes further: synths, drums and effects are all interchangeable modules.

Which means that adding a new engine **doesn't require touching the firmware at all**. Everything was already planned for. The machine was simply waiting for someone to write new engines.

In 2018, writing those engines without any documentation would have been a crazy amount of work. In the era of AI agents, the door is suddenly wide open. This machine was really ahead of its time!

## Working blind

Making engines for the OP-Z is a strange way of working, because you're coding for a machine that has **no documentation whatsoever**. Everything you know, you learn either by reverse engineering the firmware code, or by testing things on the device and seeing what happens (or what crashes 💥).

Even the DSP itself isn't easy to learn about. Analog Devices' official toolchain for it is a paid product, so I had to piece things together from obscure docs and the old open source GCC port for Blackfin.

So one of the first things I built was a workbench. A simulator that runs on my computer and models what the OP-Z does around an engine, so I could:

- imagine and design new engines before even touching the device,
- hear whether they actually sound good,
- test the ergonomics, by playing them on an on-screen OP-Z with my computer keyboard,
- and tweak their sound.

That workbench later became the **zoon lab**. It plays an engine on an on-screen OP-Z (or from a real OP-Z plugged in), and rebuilds it every time I save a file.

![The zoon lab playing otoh: a panel of tweak knobs (level, accent, choke, compressor settings, drive...), a per-key sound table, and an on-screen OP-Z with its four colored knobs and keyboard shortcuts](./assets/zoon-opz/lab-otoh.png)
*The lab playing otoh, my 808 kit: hidden tweaks at the top, per-key sound tables, and the on-screen OP-Z.*

The lab also gives me access to settings that are **never exposed to the user**. I call them tweaks: hidden parameters I can adjust while playing, to fine tune the sound until it feels right. Once I'm happy, they get baked into the engine's code. And that's essential, because on the device itself you have very few knobs to play with.

## 8 knobs to rule them all

How few? On the OP-Z, each track has pages of 4 knobs. The engine gets two parameters of its own, P1 and P2. Then come the filter, resonance and the envelope page. That's **8 controls** you can reach directly. You can get to about a dozen if you dig a bit further, and up to 16 if you count the LFO page, where the OS itself has its say on the result.

So a big part of the work was figuring out how to build **macro synths**: engines that pack the widest possible sound range into those few controls. I spent a *lot* of time thinking about this, and I'm quite happy with where it landed.

Take **fuse**, a two-operator FM synth. On it, the filter knob becomes the FM feedback: on one half the carrier feeds the modulator, on the other the modulator feeds itself. Resonance becomes a warm overdrive. Decay switches between a pluck and a held note around its middle, sustain shapes the modulator's level over time, and release adds a stereo width or chorus.

The other synths follow the same idea:

- **supasaw**: the first synth I built. The only synth sample I ever used was a fat supersaw, as the official synths are a bit on thin side. So I definitely wanted to bring some classic trance sounds, with extra wide stereo. Did I mention some zoon synths are stereo? Pan here adjusts the stereo spread.
- **ph3**: built after the classic TB-303, with its squelchy resonant filter and slides, then pushed a bit further with extended range, modulation and a built-in distortion pedal. Because we already need a 303, right? 🙂
- **bonze**: this is based on my vst (not public yet) largely inspired by the Delay Lama, one of my favorite synths of all time. Bringing it to my pocket with the OP-Z was a no brainer. The filter has been replaced it with formant controls.

I know this makes my engines less accessible than the built-in ones: you need to read the docs to know what each knob does. But that was also the goal: to add more depth and possibilities to the machine, not to replace what's already there. Each engine has its own guide on the [engines page](https://sinedied.github.io/zoon/#/engines), with a player to try it right in the browser before installing it.

![ph3's guide on the zoon engines page](./assets/zoon-opz/zoon-ph3-doc.png)
*ph3's guide on the engines page: what each knob does, and a "try it" button to play it right in the browser.*

## The tape track hack, done right

The OP-Z has a dedicated tape track, with a fixed effect that works like a tape loop you can manipulate. Back in the day, OP-Z users found a hack in the official app that let them replace this tape effect with one of the regular effects meant for the FX1 and FX2 send buses ([the original thread](https://op-forums.com/t/i-added-a-delay-plug-to-fx2-to-and-fx-plugs-to-the-tape-track/24056) is still up).

It sort of worked, but these effects weren't designed for it, and it could crash the machine.

Digging into the firmware, I found that the tape slot accepts any effect. The door had been there all along, just never documented. So I could make effects built *for* that slot, within its exact CPU and memory limits, so they wouldn't crash the machine this time.

Being a huge trance fan, my first effect had to be a **trance gate**.

**gater** chops, reverses, tremolos or ducks the tracks you send to the tape, and you program it with the tape track's own sequencer. It took many iterations to make it intuitive within the limits of the machine. The trickiest part: the OP-Z sequencer can't go finer than 1/16 steps, but a good trance gate needs 1/32. So the keys ended up mapping gate shapes like "first half", "second half", "hold" or "one and a half steps", so you can program 1/32 patterns with 1/16 steps.

<audio controls preload="metadata" src="./assets/zoon-opz/engine_demo_1.mp3"></audio>
*A quick demo: gater on supasaw, then bonze and ph3.*

### buffer, the crash magnet

I kept going down that path, and added more tape effects. One of them caused more trouble than all the others combined: **buffer**.

I've always loved [dblue's Glitch](https://illformed.com/) plugin, and its idea of switching effects step by step to create glitches and breaks. That concept fits the spirit of the original tape effect perfectly, since you could already sequence it step by step. With buffer, each key plays a different effect on the tape: delays, distortion and filters, but also retriggers, tape stops and scratches.

![buffer's key map on the OP-Z keyboard. White keys: off, delay, modulation, gater, distortion, ring mod, filter, retrigger, reverser, tape stop, scratch, stretcher, pitch shift and random. Black keys: comb, reverse delay, tremolo/pan, lofi, freq shifter, roll, shuffler, backspin, freeze and slow](./assets/zoon-opz/buffer.png)
*buffer's key map: one effect per key, ready to be sequenced step by step on the tape track.*

And because the tape is its own bus, it turns into a sequenced multi-effect. My FX1 and FX2 tracks always end up being a delay and a reverb (you always need those, right?), so I never really got to play with choruses, distortions and the like. Now I can.

But buffer froze my OP-Z again, and again, and again before I managed to stabilize it. More on that in a bit.

## Surprise: the master is a slot too

This one happened completely by accident. While testing my new engines with the official OP-Z app, I switched to the master track. And there, just like on the tape track, the app showed an engine slot: the **master chorus**.

It's the fixed effect on the OP-Z's master output, with a single knob. I always found it pretty useless: on drums, it adds a doubling effect that makes them unusable. And digging into the firmware again, it turned out that just like the tape, the master slot accepts other effects too. Once again, it had been designed in from the start.

Of course, this gave me new ideas. Some for live performance, some to make your tracks sound a bit more polished, or dare I say... mastered.

- **push**: one of my favorite master bus effects is the classic Ableton Live OTT preset, a multiband compressor that squashes and lifts everything to make a mix bright and punchy. push brings it with a single knob.
- **stripes**: a side band filter, like the SBF on Roland's TR-6S, which I always loved for live performance.
- **overdone**: a hard overdrive for kick-heavy styles.
- **stage**: a stereo widener that never changes your mono mix.
- **vinyl**: bringing the SP-303's most sought after effect to the OP-Z.

![push in the zoon lab: 28 tweak knobs for its three bands, crossovers, thresholds, ratios, attack and release times, gains, floor and clip](./assets/zoon-opz/lab-push-tweaks.png)
*On the OP-Z, push is a single knob. In the lab, there are 28 tweaks behind it, tuned by ear and carefully adjusted to fit the OP-Z gain staging before being baked into the code.*

## It's not (always) the CPU

You have to keep in mind that the OP-Z is a machine with a lot of limitations. In terms of CPU, there's a global limit for each block of audio, and from how the OS handles it, I worked out a CPU budget for each kind of engine. When the load goes over, the audio gets scratchy and clicky, the UI starts to lag and the sequencer starts missing notes.

When I started getting crashes, my first guess was that my engines were too heavy on the CPU. With buffer, I spent days chasing freezes, building probes to measure the load and testing effect after effect.

Turns out, it had nothing to do with the CPU. The culprit was a tiny loop in buffer's code, of a very particular shape, that makes the Blackfin core freeze for reasons that are still unknown. Remove that loop, same sound, no more freezes. And once I knew what to look for, I found the same pattern in many of my other engines, which I had to rework one by one.

Other crashes came from equally obscure corners. Some memory accesses, when the processor speculates them ahead of a branch, can hang the chip. And an effect's memory can be wiped by the OS between two calls, without warning.

Every time I crashed my OP-Z, I learned something. And every time, I turned the lesson into a rule, checked automatically by my build and test tools whenever possible. Now, if an engine contains that freezing loop, it simply doesn't build. That's how I got to engines that I hope are at least as stable as the official ones.

## Memory, the real boss

The real limit is memory. Every engine on the OP-Z, whether it's a synth, an effect or a drum machine, lives in a fixed memory slot. Most of them are **10 KB** slots (50 of them), and fewer than ten are **50 KB** (8, to be exact).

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

Can you hear the difference? Here's the original 909 crash, then nioh's version, at the same loudness:

<audio controls preload="metadata" src="./assets/zoon-opz/crash_original.wav"></audio>
*The original 909 crash sample.*

<audio controls preload="metadata" src="./assets/zoon-opz/crash_nioh.wav"></audio>
*nioh's crash: resampled at 25.2 kHz, 4 then 3 bits per sample, its tail looped. 9.5 KB instead of 80 KB.*

## AI is a better code golfer than me

None of this would have been possible by hand. Not in this timeframe, and honestly, probably not at all.

I have no problem admitting that AI models are **way better than me at code golfing**, the art of making code as small as possible. Same goes for squeezing out CPU cycles. My job was to design the engine: its structure, its sound, what each knob does, and to tweak it until it felt right in the lab. Then the AI took over to optimize memory and CPU.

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

One thing has always worried me with the OP-Z: the companion app. Changing sound engines and some TE sample packs install must go through teenage engineering's mobile app. How long will it be supported? What happens when it stops working on the next version of iOS or Android?

Once again, the OP-Z was ahead of its time. Everything the app does goes through **MIDI**, over USB or Bluetooth. Sure, the protocol had to be reverse engineered from the firmware to understand how it works. But it means that zoon can do the same, right from your browser:

- with a USB-C cable or over Bluetooth in Chrome and Edge, on desktop and Android,
- over Bluetooth on iPhone and iPad with the Bluefy browser,
- even offline, as it's a single HTML file you can install as an app.

So even if teenage engineering stops supporting their app one day, you'll still be able to use your OP-Z like before and get new sounds on it.

![The zoon app's device page: last backup date, a connect button, and the arp track's 10 slots mixing teenage engineering's engines (digital, cluster, volt, electric, bow, analog) with zoon's (bonze, ph3, supasaw) and a user sample](./assets/zoon-opz/zoon-app-slots.png)
*zoon's device page: each track's 10 slots, with teenage engineering's engines and zoon's side by side.*

And that's what I find the most exciting about the current wave of synths opening up. Some manufacturers now officially ship SDKs, and even encourage people to vibe code engines for their hardware. Others, like the OP-Z, get opened unofficially by their community. Either way, it's a fantastic way to **extend the life of these machines**, way beyond what their makers planned.

## What's next

Eight years after it came out, my OP-Z keeps getting new sounds. Not bad for a little box designed in 2018, some even calling it a "TV remote control".

And I'm far from done. I still have plenty of ideas, and a few new synths and drum kits are already cooking in the lab. 👀

If you have an OP-Z, give [zoon](https://sinedied.github.io/zoon/) a try! Make sure your OP-Z runs the latest firmware, and back it up before changing anything (zoon will prompt you to). One important warning: zoon's engines can't be used alongside other custom engines, as their memory slots may clash. If you installed op-free or other custom engines before, you'll have to factory reset your OP-Z first.

It's still in beta, so if you hit a bug, please report it so I can fix it.

> *Important note: zoon is an independent project, not affiliated with teenage engineering. OP-Z is their product and trademark.*

## Going further

- **zoon app**: [sinedied.github.io/zoon](https://sinedied.github.io/zoon/)
- **Engines and their docs**: [sinedied.github.io/zoon/#/engines](https://sinedied.github.io/zoon/#/engines)
- **GitHub repo**: [sinedied/zoon](https://github.com/sinedied/zoon)
- **Where it all started**: [op-free](https://github.com/mutlisensor/op-free) and [ioma8's firmware notes](https://github.com/ioma8/opz-firmware-notes)

If you enjoy zoon, a ⭐️ on [GitHub](https://github.com/sinedied/zoon) or a [coffee](https://ko-fi.com/sinedied) is always appreciated!
