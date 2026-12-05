// Star Sovereign: Systems — NIGHTFALL story (12-04b). Its own story, separate from the main game.
//
// THE GLASS SOVEREIGNS. The Verge is a pocket of stars cut off by the Rift. Long ago a sovereign called Amaranth watched
// her star die and built a door out of glass so her people would never end. It worked: everyone who goes through
// becomes a reflection that lasts forever. The door has been hungry ever since. Each cycle it copies the sovereigns of
// the Verge, takes the ones who fall, and adds them to its court. The three Houses survived past cycles by paying it.
//
// One week = one chapter. Win the week (seal every rift) and the story moves on; lose and the chapter repeats.
// After chapter 6 the galaxy starts Cycle II: same chapters, stronger, with new lore ("echoes").
// {world} in a line is replaced by a sovereign's world name.

export const CHAPTERS = [
  { key: "thin", title: "The Thin Places",
    again: "The cracks are back, in the same places, as if the sky had been waiting. The Listener is standing in the largest rift again. This time it isn't listening for the loudest world. It's listening for yours.", winAgain: "Sealed again. The glass hums your names back to you, a little out of tune.",
    intro: "Seven nights ago the sky over the Verge cracked like ice on a pond. Every night since, something presses on the cracks. Your Ward is all that stands between your people and the Rift. Hold it, and find out what is on the other side.",
    oracle: ["", "The rifts are thin tonight. Something on the other side is listening.",
      "Six nights left. It heard your engines. It is turning toward the sound.",
      "Five nights left. A long shape stands in the crack and does not blink.",
      "Four nights left. The Listener is through. It goes where the voices are loudest.",
      "Three nights left. It has begun to copy you.",
      "Two nights left. It wears your colours now.",
      "Tonight it comes through. Every rift. Every shape. Every one of them is you."],
    herald: { id: "listener", name: "The Listener", hullK: 0.6, shape: { c: 0.6, f: 0.3, d: 0.1 }, eye: "loudest",
      announce: "Something tall stands in the largest rift. The Houses call it the Listener. It comes through at Nightfall 3 and goes for the loudest world: the one with the most people.",
      eyeLine: "The Listener turns toward {world}, the loudest world in the Verge.",
      kill: "The Listener falls without a sound. Where it fell, the glass holds a voice: someone's log, from long ago.",
      escape: "The Listener walks back into the rift. It will stand with your mirrors tonight." },
    win: "Every rift sealed. For one night the Verge is quiet, and in the quiet you hear it: the glass is not empty. Someone is in there.",
    lose: "The rifts close on their own at dawn, slow and satisfied. It learned what it came to learn.",
    codex: [
      { id: "oduya", on: "herald", title: "Log of Sovereign Oduya", text: "Day 3. The thing in the crack copies our ships perfectly. Not just the shape: the scratches, the names painted on the hulls. My captain swears his mirror waved at him." },
      { id: "oldlie", on: "win", title: "The Houses' Oldest Lie", text: "House Ost's archives say the Rift is a storm that comes every few generations. Ost's own ledgers disagree. Every cycle, the Houses paid it. Every cycle, it went home fed." }] },

  { key: "names", title: "Names",
    again: "The scroll has a new name at the top. It is written in your handwriting.", winAgain: "Sealed. The Namer's new scroll burns. One name on it is still warm.",
    intro: "The Rift remembers. This week it opened with a list: your names, spelled correctly, in a hand no one in the Verge has ever written. The proudest name is at the top.",
    oracle: ["", "It has written your names on the inside of the glass.",
      "Six nights left. It is practising your voices.",
      "Five nights left. The Namer is coming for the name it likes best.",
      "Four nights left. Say your name quietly tonight.",
      "Three nights left. It answers when you call it.",
      "Two nights left. It knows which of you it wants to be.",
      "Tonight every mirror steps through with your name in its mouth."],
    herald: { id: "namer", name: "The Namer", hullK: 0.85, shape: { c: 0.2, f: 0.6, d: 0.2 }, eye: "proudest",
      announce: "A herald waits behind the glass with a scroll of names. It comes through at Nightfall 3 and goes for the most renowned sovereign.",
      eyeLine: "The Namer reads a name aloud: {world}.",
      kill: "The Namer's scroll shatters. One name on it is very old, and was crossed out by hand.",
      escape: "The Namer goes back through, still reading." },
    win: "Sealed. Under the last rift you find the crossed-out name: Amaranth. The Houses go quiet when you say it.",
    lose: "The rifts close mid-sentence. Your names are still on the glass.",
    codex: [
      { id: "scroll", on: "herald", title: "The Namer's Scroll", text: "Every name on it belonged to a sovereign of the Verge, and every one is crossed out except yours and one at the very top: AMARANTH, written over and over, pressed so hard the glass cracked." },
      { id: "saelnote", on: "win", title: "House Sael's Records, Sealed", text: "'Do not say the First Sovereign's name near the glass.' Signed, Warden-Admiral Sael. The note is ninety years old. Sael does not look ninety." }] },

  { key: "hollow", title: "The Hollow House",
    again: "Hollow Zhaal remembers who sealed Grisk. Its raiders paint your colours on their hulls now, the way a hunter wears a trophy.", winAgain: "Sealed. Hollow Zhaal falls back to lick its glass. It will not forget.",
    intro: "Swarm-Marshal Grisk of House Zhaal always said the Rift was the strongest thing in the sky, and he wanted to stand next to strength. Two nights ago he flew into it. Something came back wearing his flagship. Zhaal's raiders answer to it now, and a hollow House does not take tribute.",
    oracle: ["", "One of the Houses has come home to us.",
      "Six nights left. Zhaal's banners are glass now.",
      "Five nights left. Grisk is learning to be more than Grisk.",
      "Four nights left. The Unmade hunts the strongest fleet. It wants to be the strongest.",
      "Three nights left. A hollow House does not bargain.",
      "Two nights left. Grisk says he isn't afraid any more. He means it as an invitation.",
      "Tonight the hollow and the mirrors come together."],
    herald: { id: "grisk", name: "Grisk Unmade", hullK: 1.0, shape: { c: 0.15, f: 0.25, d: 0.6 }, eye: "strongest",
      announce: "Grisk Unmade, the thing inside Zhaal's flagship, comes through at Nightfall 3. It hunts whoever has the strongest fleet.",
      eyeLine: "Grisk Unmade picks a fight with {world}'s fleet.",
      kill: "Grisk Unmade breaks apart. For a heartbeat the real Grisk speaks on the open channel: 'It was cold. I thought it would be strong. It was only cold.'",
      escape: "Grisk Unmade laughs and goes back through. It will meet you on the last night." },
    win: "Sealed. The Swarm-Marshal is gone, but his House is not. Hollow Zhaal is still out there, and it is still hungry.",
    lose: "Hollow Zhaal's fleet is louder tonight. It grows on what it takes.",
    codex: [
      { id: "griskorder", on: "herald", title: "Grisk's Last Order", text: "'All ships follow me in. If it wants a strong House, it will have the strongest. Do not be afraid. Fear is what the weak call the cold.' Not one captain followed him." },
      { id: "onglass", on: "win", title: "On the Glass", text: "The Verge's scholars finally agree on one thing: the Rift does not copy ships. It copies people. The ships are only the shape a person makes when they are afraid." }] },

  { key: "choir", title: "The Choir",
    again: "The Choir is singing again, and it has learned new words. One of the voices sounds like a sovereign who won last cycle.", winAgain: "Sealed. The song breaks off. Sael's ships hold the line beside yours, the way she promised.", finale: "choir",
    intro: "All week the rifts have been singing: not a song, but many voices trying to remember one. The sovereigns of older cycles are in the glass, and they are not mirrors. They are the people who lost. They want you to join them, and they sound kind.",
    oracle: ["", "Can you hear us? We were sovereigns once.",
      "Six nights left. It doesn't hurt. You stop being afraid.",
      "Five nights left. The Cantor is coming to teach you the song.",
      "Four nights left. Every night the Cantor sings, the mirrors grow stronger.",
      "Three nights left. A mirror struck alone remembers itself and mends. Strike together.",
      "Two nights left. We were lonely. You will not be lonely.",
      "Tonight the Choir comes for its new voices."],
    herald: { id: "cantor", name: "The Cantor", hullK: 0.95, shape: { c: 0.34, f: 0.33, d: 0.33 }, eye: "thinnest", song: 0.03,
      announce: "The Cantor, who leads the Choir, comes through at Nightfall 3. Each night it lives, every mirror grows stronger. It sings at the thinnest Ward.",
      eyeLine: "The Cantor sings at {world}'s Ward, where it is thinnest.",
      kill: "The Cantor's song stops mid-note. In the silence, Warden-Admiral Sael opens a channel to every sovereign at once.",
      escape: "The Cantor goes back to its choir. It will lead them tonight." },
    win: "Sealed. The singing stops. Warden-Admiral Sael asks to speak with all of you, and House Sael will not raid the Verge again.",
    lose: "The Choir has a few new voices this morning. You recognise one.",
    finaleNote: "The Choir: any mirror struck by fewer than two sovereigns in a round mends a little. Strike together.",
    codex: [
      { id: "saelconf", on: "herald", title: "Sael's Confession", text: "'Ninety years ago I was a sovereign of the Verge. When the Reflection came I watched my own mirror take my world, and I ran. House Sael is built on that night. I will not run again.'" },
      { id: "choirwants", on: "win", title: "What the Choir Wants", text: "They do not want to win. They want company. Every sovereign the Rift takes makes it a little less lonely, and it has been lonely for a very long time." }] },

  { key: "tide", title: "Glass Tide",
    again: "The tide is back, higher than before. Penhallow sends his apologies, and an invoice.", winAgain: "Sealed. The tide goes out. The door on the shore is open now, and it is not empty.", finale: "tide",
    intro: "The Rift is rising like a tide, and House Ost has been selling it maps. Commodore Penhallow calls it neutral trade: the Rift pays in shards, the Verge pays in worlds. This week the Surge climbs faster and every Rift Shard you earn is doubled. Ost's prices have doubled too.",
    oracle: ["", "The tide is in. Everything floats a little higher.",
      "Six nights left. Penhallow sold us a map with your world on it.",
      "Five nights left. The Tidewarden mends whatever you leave alone.",
      "Four nights left. Hunt it every night, or start again.",
      "Three nights left. The water is very high now.",
      "Two nights left. Tonight it reaches the doorsteps.",
      "Tonight the tide comes all the way in."],
    herald: { id: "tidewarden", name: "The Tidewarden", hullK: 0.9, shape: { c: 0.45, f: 0.1, d: 0.45 }, eye: "random", heal: 0.2,
      announce: "The Tidewarden comes through at Nightfall 3. Any night nobody hunts it, it mends a fifth of itself.",
      eyeLine: "The tide breaks hardest on {world} tonight.",
      kill: "The Tidewarden drains away. In the wreck: an Ost ledger, in Penhallow's own hand.",
      escape: "The Tidewarden rolls back into the rift. It will rise with your mirrors." },
    win: "Sealed. The tide goes out and leaves something on the shore: a door. On the far side of the glass is a court, and a throne, and someone sitting very still.",
    lose: "The tide goes out slowly. It took a few worlds with it, and Penhallow's books balance.",
    finaleNote: "Glass Tide: the Reflection lasts six rounds, and the mirrors grow faster each round.",
    codex: [
      { id: "ostledger", on: "herald", title: "Ost Ledger, Private", text: "'Sold: star charts of the Verge, complete. Paid: forty shards, and the Rift's word that Ost will be spared. The Rift has kept its word for three cycles. Do not ask why.'" },
      { id: "lifeboat", on: "win", title: "The Lifeboat", text: "Before the Verge was settled there was a dying star, and a court that refused to die with it. Their sovereign built a door out of glass and put everyone she loved inside. It worked. That was the problem." }] },

  { key: "original", title: "The Original",
    again: "Amaranth is gone, but her door is not. Something sits on her throne with her patience and your face. It calls itself the Victor. It says it only wants what she wanted.", winAgain: "The Victor breaks, and for a moment you see what is under the face: nothing. A copy of winning, with no one inside. The rifts close.", loseAgain: "The Victor bows, exactly the way you would. 'Next week,' it says, in your voice.", finale: "original",
    intro: "Behind the last door sits Amaranth, the First Sovereign. She built the Rift to save her people from a dying star, and it saved them in glass, forever. Ever since, she has copied sovereigns, looking for one who would stay. This week no herald comes. She is coming herself.",
    oracle: ["", "Hello. I have been watching you for a long time.",
      "Six nights left. I built this to keep my people safe. Are yours safe?",
      "Five nights left. No herald this time. I would rather come myself.",
      "Four nights left. Every sovereign I copied was afraid. Are you?",
      "Three nights left. Stay with me. It doesn't have to end.",
      "Two nights left. I will wear the face of whoever hurts me most.",
      "Tonight. All of you. Come and see."],
    herald: null,
    boss: { name: "Amaranth, the First Sovereign", k: 1.2,
      enter: "Amaranth steps through the largest rift. She is smaller than you expected, and she is smiling.",
      face: "Amaranth's glass ripples. She is wearing {world}'s face now, and {world}'s fleet." },
    win: "Amaranth breaks. As the glass falls, her last log plays on every channel: 'Thank you. I only wanted someone to stay until the end.' The rifts close. For one week, the sky over the Verge is whole.",
    lose: "Amaranth withdraws, unhurried. 'Next week, then,' she says. 'I have nothing but time.'",
    finaleNote: "The Original: Amaranth joins the Reflection and must be sealed too. When she is half broken she takes the face of whoever hurt her most.",
    codex: [
      { id: "amarlog", on: "win", title: "Amaranth's Last Log", text: "'My star is dying and my people are frightened. I have built a door. I will go through first, so they know it is safe. If anything goes wrong, someone please stay with me.'" }] },
];

// Cycle II and later: the same chapters, harder, and new lore. The thing behind the door now wears the face of the
// sovereigns who broke Amaranth: the Rift learned how to win from you.
export const CYCLE = {
  hullK: 0.25,     // Heralds and the boss get 25% stronger per cycle after the first
  intro: "Cycle {n}. Something in the glass is wearing Amaranth's face, and it is not Amaranth. Every Herald is stronger now, and the Houses remember what you did.",
  end: "Cycle {n} is over. Amaranth is gone. The rifts stay shut for exactly one night, and then, very quietly, they open again.",
  boss2: { name: "The Victor", enter: "The thing behind the door steps through. It has Amaranth's patience and your face.", face: "The Victor changes its face to {world}'s. It learned that from you." },
  echoes: [ // unlocked by winning each chapter in Cycle II
    { id: "echo1", title: "Echo: The Listener Returns", text: "It came back. It is listening differently now: not for the loudest world, but for the one that won." },
    { id: "echo2", title: "Echo: A New Name", text: "Your names are at the top of the scroll now. Under them, in fresh glass, is the name of the thing that wears Amaranth's face. It is your name." },
    { id: "echo3", title: "Echo: Zhaal Salutes", text: "Hollow Zhaal salutes you now. It has decided you are the strong thing in the sky." },
    { id: "echo4", title: "Echo: A Familiar Voice", text: "The Choir has a new soloist. It sings in the voice of a sovereign who sealed the Original, and it sings that winning was cold." },
    { id: "echo5", title: "Echo: Ost Changes Sides", text: "Penhallow has sold the Rift a new map: of you. The price was higher this time." },
    { id: "echo6", title: "Echo: The Victor", text: "The thing behind the door says it wants what Amaranth wanted: someone to stay. It says it learned how to make people stay from watching you win." }],
  deep: [ // one per cycle won from Cycle III on, in turn
    { title: "Deep Glass", text: "The glass is deeper every cycle. Down there, very small, a court is still waiting for its queen to come home." },
    { title: "Deep Glass: The Door", text: "Someone has started building a second door from the inside. It is the same shape as the first, but smaller, as if made by a child." },
    { title: "Deep Glass: Company", text: "The reflections have started leaving messages for each other. Most of them are the same three words: are you there?" }],
};
