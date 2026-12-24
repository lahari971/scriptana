import type { ScriptProject } from "../types";
import { parseScreenplay } from "../utils/scriptParser";

const MERIDIAN_RAW = `INT. OBSERVATORY CONTROL ROOM - NIGHT
Rain hammers the dome skylight. Midnight blue light washes across banks of signal monitors.

DR. ELENA VANCE (38), wearing a heavy charcoal wool coat, adjusts a brass wrist compass—her late brother's keepsake—strapped tight on her LEFT wrist. She taps a glowing telemetry console.

MAYA CHEN (27), systems engineer, leans over the acoustic array. A cracked ceramic mug sits beside her keyboard.

ELENA
The harmonic burst repeats every forty-seven minutes. It's not orbital debris, Maya.

MAYA
Director Lind locked out the south relay twenty minutes ago. I still have the bypass keycard tucked inside my sleeve.

ELENA
Don't let Marcus know you pulled the raw logs. He hasn't cleared us since Zurich.

EXT. OBSERVATORY COURTYARD - NIGHT
Wind whips pine branches across wet cobblestones. The storm is still building.

CHIEF INVESTIGATOR MARCUS HALE (49) steps out from a black sedan carrying a sealed silver pelican case. His left forearm carries a faded scar.

SOREN LIND (42) meets him under the sodium lamp, spotless rimless glasses glistening in the rain.

SOREN
You're early, Marcus. The protocol window doesn't open until 03:00.

MARCUS
Your director's report claimed Elena shut down the south relay herself at midnight. I'm here to inspect the archive—nothing more.

SOREN
Elena hasn't been inside that wing since Tuesday. Ask Maya where the spare keycard went.

INT. SUB-LEVEL ARCHIVE CORRIDOR - NIGHT
Fluorescent tubes hum overhead. Concrete walls sweat condensation.

ELENA hurries down the narrow corridor. She wears a crisp white lab coat now, hands trembling slightly as she presses a magnetic badge to the locked bulkhead.

The keypad flashes red.

ELENA
Come on, Maya—you said your bypass card was clear.

MAYA rushes around the corner empty-handed, hair drenched from the rain outside.

MAYA
Someone wiped the badge registry ten minutes ago. Even my sleeve card is dead. And wait—where's your wool coat?

ELENA
I don't wear wool indoors, Maya. Focus on the override.

INT. SIGNAL DECRYPTION BAY - NIGHT
Blue server racks blink in rhythmic waves. A digital wall clock reads 01:12 AM.

ELENA and MAYA crowd around the holographic waveform. Across the table, MARCUS watches from the doorway, his silver pelican case now resting open—completely empty.

MARCUS
Three days ago in Zurich, Elena, you told the tribunal the Meridian frequency was a fabrication. Now you're decoding it in secret.

ELENA
(calm, defensive)
I've never been to Zurich, Marcus. Check my travel records.

MAYA
Elena, your passport stamp from Bern—and Marcus, you cleared both of us on Monday morning. Why are we pretending otherwise?

INT. SOREN'S GLASS OFFICE - DAWN
First amber streaks bleed across the wet ridge outside. 05:40 AM.

SOREN stands beside the tall window, sipping espresso. His spectacles sit folded on the mahogany desk.

MARCUS enters, holding a printed manifest.

MARCUS
The silver case contained two decryption drives when I left the courtyard. Only one reached decryption bay at 01:12.

SOREN
Wait—I saw you hand the second drive to Dr. Vance before dawn yesterday.

MARCUS
Impossible. She refused to meet me until tonight.

EXT. OBSERVATORY RIDGE - MORNING
Crisp sunlight cuts across dry pine needles. Not a trace of rain remains.

ELENA walks toward the heliport pad in her heavy charcoal wool coat, brass wrist compass gleaming on her RIGHT wrist. She checks the time—06:15 AM.

MAYA jogs beside her carrying a leather satchel stuffed with printed signal logs.

MAYA
The storm cleared fast. Soren already flew the missing drive out to Reykjavik on the 04:00 charter.

ELENA
If he left at four, how did I just hear him arguing with Marcus inside his glass office twenty minutes ago?

MAYA
I didn't say Soren took it personally... maybe I mixed up the manifest.

INT. DECRYPTION BAY - MORNING
The digital wall clock flickers: 00:48 AM.

ELENA spreads the printed logs beside Maya's unbroken porcelain mug. The room is quiet except for the cooling fans.

MARCUS enters calmly, shaking his head.

MARCUS
I'm trusting you completely now, Elena. Always have. Take the tribunal key—you know how to handle Zurich's oversight board better than anyone.

ELENA
I don't trust anyone on that board. Especially after they buried my sister's research.

MAYA
(quietly)
Your brother's research, Elena. That's whose compass you're wearing.

INT. SOUTH RELAY VAULT - DAY
Dust hangs in cold steel shafts of light. A blast door stands pried open by hydraulic jaws.

SOREN walks straight to the core rack without hesitation, pulling a hidden latch behind panel C-4.

SOREN
The bypass card never mattered. I only told Marcus the relay was sealed to buy twelve hours for the upload.

MARCUS steps out of the stairwell shadow, weapon holstered, wearing a clean white dress shirt.

MARCUS
Then why did you tell me at 03:00 that Elena was the one who shut it down?

SOREN
Because you never asked whether it was shut down on purpose.

EXT. HELIPAD ACCESS ROAD - DAY
A black SUV climbs the dry gravel switchback. Tires kick up dust.

ELENA stands beside the barrier gate holding a sealed silver pelican case—the latch snapped shut.

MAYA catches up out of breath.

MAYA
Wait—Marcus confiscated that case in the courtyard! How did you pull it out of evidence lockup?

ELENA
I've been carrying this case since the observatory control room. Never left my sight.

INT. COMMAND AMPHITHEATER - DUSK
Deep indigo light settles over tiered glass seating. The Meridian waveform pulses across the main wall screen.

ELENA, MARCUS, MAYA, and SOREN gather around the circular glass console.

SOREN
The signal isn't extraterrestrial. It's an archival mirror—playing back our own future logs forty-seven minutes ahead of time.

MARCUS
Which explains why the decryption bay clock read 00:48 after sunrise.

ELENA
No. It doesn't explain why we spent twelve hours lying to each other about Zurich.

MAYA
(typing rapidly)
Everyone freeze. The upload isn't heading to Reykjavik. It's routing straight to the south relay we pried open.

INT. OBSERVATORY CONTROL ROOM - NIGHT
Midnight blue again. Rain strikes the dome skylight in a steady rhythm.

ELENA sits alone beside the telemetry console. The brass compass rests on the desk—shattered glass face, frozen at 03:14.

MARCUS quietly places a fresh wool coat over the back of her chair.

MARCUS
Whatever we decide to transmit, Elena, the storm is already over. We can still walk away.

ELENA
Look at the skylight, Marcus. It never stopped raining.

INT. OBSERVATORY COURTYARD - DAWN
First pale light touches the wet stone.

ELENA steps out holding the intact brass compass on her LEFT wrist, looking toward the horizon as the helicopter rotors spool up in the distance.

MAYA walks beside her with the cracked ceramic mug still steaming faintly in her hand.

ELENA
Forty-seven minutes until the next burst. Are we ready?

MAYA
We've been ready since we burned the Zurich files.`;

const GLASS_HARBOR_RAW = `INT. HARBORMASTER OFFICE - NIGHT
Fog curls against salt-stained glass.

DETECTIVE CLARA REID (36) inspects a soggy shipping ledger under a brass desk lamp. Her left shoulder is wrapped in a fresh sling.

TOMAS (50), dock foreman, leans against the doorframe nervously.

CLARA
Three containers vanished off Pier 9 before low tide. Your signature is on the release slip.

TOMAS
I never signed anything after Tuesday. Check the ink—I'm left-handed.

EXT. PIER 9 - NIGHT
Sodium lamps reflect across oily black water.

CLARA jogs effortlessly along the wet pier, swinging both arms freely to hoist a steel dock chain onto the bollard.

TOMAS watches from beside the warehouse gate holding a dry umbrella.

CLARA
You told me nobody entered Pier 9 after Tuesday, Tomas!

TOMAS
I lied to protect my brother. He works the Tuesday morning shift.

INT. FERRY TERMINAL - MORNING
Pale sunlight filters through frosted skylights.

CLARA drinks black coffee from a paper cup. Her arm is back in the medical sling.

LIA (29), forensic accountant, slides a blue ledger across the bench.

LIA
The release slip wasn't forged. Whoever signed it used your fountain pen, Clara—the one missing from your desk since Friday.

CLARA
Wait. I just dropped that pen into the harbor on Tuesday night when the chain snapped.

INT. HARBORMASTER OFFICE - DAY
Sunlight slices across the desk.

TOMAS signs a witness statement fluidly with his RIGHT hand.

CLARA notices immediately, setting the blue ledger beside the soggy shipping manifest.

CLARA
Left-handed?

TOMAS
Old dock habit. Switched after the crane accident.

EXT. BREAKWATER WALL - DUSK
Cold wind whips spray over concrete blocks.

LIA waits beside the beacon tower holding a sealed waterproof pouch.

LIA
The containers weren't stolen, Clara. They're still anchored under the ferry slip—loaded with municipal water records.

CLARA
Then why did Tomas tell me his brother worked the morning shift if the terminal doesn't open until dusk?

INT. WAREHOUSE FOUR - NIGHT
Echoing footsteps. Bare bulbs sway overhead.

CLARA, LIA, and TOMAS face the open shipping container. Inside sit neat rows of unharmed archive crates.

CLARA
Case closed?

LIA
Not until we explain whose signature is on the fourth page of the ledger.`;

export const SAMPLE_SCRIPTS: ScriptProject[] = [
  {
    id: "script-meridian-signal",
    title: "The Meridian Signal",
    genre: "Sci-Fi Thriller",
    format: "Sample",
    fileName: "the_meridian_signal_draft3.pdf",
    writer: "Elena Novak",
    uploadedAt: "2026-12-21T18:30:00Z",
    pageCount: 14,
    rawText: MERIDIAN_RAW,
    scenes: parseScreenplay(MERIDIAN_RAW),
    analysis: {
      source: "sample-dataset",
      model: "Precomputed Sample Dataset",
      embeddingModel: "Sample RAG Index",
      embeddingDimensions: null,
      analyzedAt: "2026-12-21T18:34:00Z",
      overallScore: 76,
      characterScore: 74,
      sceneScore: 71,
      narrativeScore: 81,
      executiveSummary:
        "The Meridian Signal maintains strong atmospheric momentum across 12 scenes, yet contains 8 notable continuity breaks spanning Elena's conflicting Zurich backstory, shifting brass compass and pelican case ownership, sudden costume/weather reversals, and an impossible morning wall-clock timestamp.",
      aiInsights: [
        "Resolve the Zurich tribunal contradiction between Scenes 1, 4, and 7 before locking dialogue for production.",
        "Establish a single unbroken prop chain for Marcus's silver pelican case and Elena's brass wrist compass.",
        "Audit timestamps in Scenes 4, 6, 7, and 12—the 00:48 AM clock reading and Soren's 04:00 departure break linear causality.",
      ],
      issues: [
        {
          id: "iss-1",
          title: "Elena contradicts her own Zurich tribunal history",
          category: "character",
          severity: "critical",
          confidence: 96,
          sceneNumber: 4,
          referenceSceneNumber: 1,
          excerpt: "I've never been to Zurich, Marcus. Check my travel records.",
          retrievedExcerpt: "Don't let Marcus know you pulled the raw logs. He hasn't cleared us since Zurich.",
          explanation:
            "In Scene 1, Elena explicitly references Zurich as shared history with Marcus. In Scene 4, she denies ever visiting Zurich—and Maya immediately points to a passport stamp from Bern. Without framing Elena's denial as deliberate deception or memory drift, the character reads as inconsistent.",
          suggestion:
            "Add a brief action beat in Scene 4 showing Elena avoiding eye contact when she denies Zurich, or revise Scene 1 to clarify she is hiding a covert trip rather than forgetting it.",
          ragSimilarity: 0.91,
        },
        {
          id: "iss-2",
          title: "Digital wall clock resets backwards after sunrise",
          category: "scene",
          severity: "critical",
          confidence: 98,
          sceneNumber: 7,
          referenceSceneNumber: 4,
          excerpt: "INT. DECRYPTION BAY - MORNING / The digital wall clock flickers: 00:48 AM.",
          retrievedExcerpt: "INT. SIGNAL DECRYPTION BAY - NIGHT / A digital wall clock reads 01:12 AM.",
          explanation:
            "Scene 7 takes place in the morning after the 05:40 AM dawn sequence and 06:15 AM ridge scene, yet the bay clock reads 00:48 AM. Scene 10 later tries to justify this as a time-loop effect, leaving Scene 7 visually confusing for readers and props crews unless explicitly flagged as anomalous.",
          suggestion:
            "Add a subtle reaction line or visual glitch cue in Scene 7 (e.g., Maya double-checking her watch reading 07:10 AM) so the clock mismatch clearly reads as an intentional plot clue.",
          ragSimilarity: 0.89,
        },
        {
          id: "iss-3",
          title: "Silver pelican case ownership jumps without transition",
          category: "rag",
          severity: "critical",
          confidence: 94,
          sceneNumber: 9,
          referenceSceneNumber: 2,
          excerpt: "I've been carrying this case since the observatory control room. Never left my sight.",
          retrievedExcerpt: "CHIEF INVESTIGATOR MARCUS HALE (49) steps out from a black sedan carrying a sealed silver pelican case.",
          explanation:
            "Cross-scene RAG retrieval confirms Marcus introduced the silver pelican case in Scene 2 and had it open on the table in Scene 4. Elena never possessed it in Scene 1 or Scene 3, making her claim in Scene 9 directly contradictory.",
          suggestion:
            "Insert a handoff or theft beat at the end of Scene 7 or revise Elena's dialogue in Scene 9 to reveal she swapped the case during the blackout.",
          ragSimilarity: 0.93,
        },
        {
          id: "iss-4",
          title: "Brass wrist compass switches wrists and resets damage",
          category: "scene",
          severity: "moderate",
          confidence: 92,
          sceneNumber: 12,
          referenceSceneNumber: 11,
          excerpt: "ELENA steps out holding the intact brass compass on her LEFT wrist",
          retrievedExcerpt: "The brass compass rests on the desk—shattered glass face, frozen at 03:14.",
          explanation:
            "The compass starts on Elena's LEFT wrist (Scene 1), shifts to her RIGHT wrist (Scene 6), lies shattered and frozen on the desk (Scene 11), and reappears intact on her LEFT wrist the very next dawn (Scene 12).",
          suggestion:
            "Standardize wrist placement to LEFT wrist across Scenes 1, 6, and 12, and keep the cracked glass face visible in Scene 12 to honor Scene 11.",
          ragSimilarity: 0.88,
        },
        {
          id: "iss-5",
          title: "Elena's sibling switches from brother to sister",
          category: "character",
          severity: "moderate",
          confidence: 95,
          sceneNumber: 7,
          referenceSceneNumber: 1,
          excerpt: "Especially after they buried my sister's research.",
          retrievedExcerpt: "adjusts a brass wrist compass—her late brother's keepsake",
          explanation:
            "Scene 1 establishes the compass as Elena's late brother's keepsake. In Scene 7, Elena angrily refers to her 'sister's research', which Maya immediately challenges—leaving unclear whether this is an intentional tell or a script draft error.",
          suggestion:
            "Unify both references to 'brother' (or 'sister'), or mark Scene 7 explicitly as Elena testing Maya's memory with a deliberate slip.",
          ragSimilarity: 0.86,
        },
        {
          id: "iss-6",
          title: "Soren's 04:00 charter flight conflicts with 05:40 office scene",
          category: "narrative",
          severity: "critical",
          confidence: 91,
          sceneNumber: 6,
          referenceSceneNumber: 5,
          excerpt: "Soren already flew the missing drive out to Reykjavik on the 04:00 charter.",
          retrievedExcerpt: "INT. SOREN'S GLASS OFFICE - DAWN / 05:40 AM. SOREN stands beside the tall window, sipping espresso.",
          explanation:
            "Maya asserts Soren departed for Reykjavik at 04:00 AM, directly contradicting Scene 5 where Soren is physically present inside his glass office at 05:40 AM speaking with Marcus. Even Elena calls this out without a satisfying explanation.",
          suggestion:
            "Update Maya's line to state Soren sent the *decryption drive* via courier on the 04:00 charter rather than boarding the plane himself.",
          ragSimilarity: 0.84,
        },
        {
          id: "iss-7",
          title: "Sudden shift from wool coat to lab coat and contradictory claim",
          category: "scene",
          severity: "minor",
          confidence: 87,
          sceneNumber: 3,
          referenceSceneNumber: 1,
          excerpt: "She wears a crisp white lab coat now... I don't wear wool indoors, Maya.",
          retrievedExcerpt: "INT. OBSERVATORY CONTROL ROOM - NIGHT / wearing a heavy charcoal wool coat",
          explanation:
            "Scene 1 places Elena indoors wearing a heavy charcoal wool coat, whereas Scene 3 places her in a white lab coat claiming she never wears wool indoors.",
          suggestion:
            "Have Elena remove and drape the wool coat over her console chair at the end of Scene 1, explaining the wardrobe transition naturally.",
          ragSimilarity: 0.82,
        },
        {
          id: "iss-8",
          title: "Abrupt trust reversal between Marcus and Elena",
          category: "rag",
          severity: "minor",
          confidence: 83,
          sceneNumber: 7,
          referenceSceneNumber: 4,
          excerpt: "I'm trusting you completely now, Elena. Always have.",
          retrievedExcerpt: "Three days ago in Zurich, Elena, you told the tribunal the Meridian frequency was a fabrication.",
          explanation:
            "Marcus shifts from adversarial skepticism in Scene 4 to declaring unconditional trust in Scene 7 without a turning-point beat explaining why he changed his stance.",
          suggestion:
            "Add a brief discovery beat between Scenes 5 and 7 showing Marcus verifying Elena's raw telemetry logs against Soren's altered report.",
          ragSimilarity: 0.79,
        },
      ],
      retrievedPairs: [
        {
          currentSceneNumber: 4,
          currentHeading: "INT. SIGNAL DECRYPTION BAY - NIGHT",
          priorSceneNumber: 1,
          priorHeading: "INT. OBSERVATORY CONTROL ROOM - NIGHT",
          sharedCharacters: ["ELENA", "MAYA"],
          similarity: 0.91,
        },
        {
          currentSceneNumber: 9,
          currentHeading: "EXT. HELIPAD ACCESS ROAD - DAY",
          priorSceneNumber: 2,
          priorHeading: "EXT. OBSERVATORY COURTYARD - NIGHT",
          sharedCharacters: ["ELENA", "MAYA"],
          similarity: 0.93,
        },
        {
          currentSceneNumber: 12,
          currentHeading: "INT. OBSERVATORY COURTYARD - DAWN",
          priorSceneNumber: 11,
          priorHeading: "INT. OBSERVATORY CONTROL ROOM - NIGHT",
          sharedCharacters: ["ELENA"],
          similarity: 0.88,
        },
        {
          currentSceneNumber: 6,
          currentHeading: "EXT. OBSERVATORY RIDGE - MORNING",
          priorSceneNumber: 5,
          priorHeading: "INT. SOREN'S GLASS OFFICE - DAWN",
          sharedCharacters: ["SOREN"],
          similarity: 0.84,
        },
        {
          currentSceneNumber: 7,
          currentHeading: "INT. DECRYPTION BAY - MORNING",
          priorSceneNumber: 4,
          priorHeading: "INT. SIGNAL DECRYPTION BAY - NIGHT",
          sharedCharacters: ["ELENA", "MARCUS", "MAYA"],
          similarity: 0.89,
        },
      ],
      characters: [
        {
          id: "char-elena",
          name: "Dr. Elena Vance",
          role: "Lead Signal Astrophysicist",
          description:
            "Brilliant, guarded researcher driven by unresolved grief over a lost sibling's archive. Methodical under pressure but increasingly evasive about Zurich.",
          avatarUrl: "/src/assets/images/char_elena_vance_1798091399307.jpg",
          firstAppearance: 1,
          sceneAppearances: [1, 3, 4, 6, 7, 9, 10, 11, 12],
          traits: ["Analytical", "Guarded", "Obsessive", "Protective"],
          relationships: [
            { target: "Maya Chen", relation: "Trusted collaborator", tension: "ally" },
            { target: "Marcus Hale", relation: "Tribunal adversary turned ally", tension: "evolving" },
            { target: "Soren Lind", relation: "Suspicious director", tension: "conflict" },
          ],
          arcSummary:
            "Moves from isolating her research to confronting shared complicity, though Scenes 3, 4, 7, and 9 require tighter continuity on her honesty and props.",
          consistencyRating: 68,
          timeline: [
            { sceneNumber: 1, consistency: 96, note: "Clear voice; wool coat & LEFT wrist compass established." },
            { sceneNumber: 3, consistency: 74, note: "Wardrobe shift & indoor wool coat contradiction." },
            { sceneNumber: 4, consistency: 52, note: "Denies Zurich despite Scene 1 reference." },
            { sceneNumber: 6, consistency: 76, note: "Compass moves to RIGHT wrist." },
            { sceneNumber: 7, consistency: 64, note: "Sibling switches from brother to sister." },
            { sceneNumber: 9, consistency: 58, note: "Claims continuous possession of Marcus's case." },
            { sceneNumber: 11, consistency: 90, note: "Compass shattered; strong emotional payoff." },
            { sceneNumber: 12, consistency: 70, note: "Compass appears intact on LEFT wrist." },
          ],
        },
        {
          id: "char-marcus",
          name: "Marcus Hale",
          role: "Chief Tribunal Investigator",
          description:
            "Seasoned, observant investigator arriving to audit the observatory after conflicting Zurich filings. Values verifiable chain of custody.",
          avatarUrl: "/src/assets/images/char_marcus_hale_1798091400429.jpg",
          firstAppearance: 2,
          sceneAppearances: [2, 4, 5, 7, 8, 10, 11],
          traits: ["Skeptical", "Measured", "Procedural", "Pragmatic"],
          relationships: [
            { target: "Dr. Elena Vance", relation: "Investigates then shields", tension: "evolving" },
            { target: "Soren Lind", relation: "Distrustful oversight", tension: "conflict" },
          ],
          arcSummary:
            "Arc shifts from skeptical auditor to quiet protector, though his trust leap in Scene 7 and pelican case custody need bridging beats.",
          consistencyRating: 78,
          timeline: [
            { sceneNumber: 2, consistency: 95, note: "Introduces silver pelican case & protocol." },
            { sceneNumber: 4, consistency: 84, note: "Case empty; confronts Elena on Zurich." },
            { sceneNumber: 5, consistency: 88, note: "Flags missing second decryption drive." },
            { sceneNumber: 7, consistency: 60, note: "Abrupt declaration of unconditional trust." },
            { sceneNumber: 8, consistency: 86, note: "Corners Soren on relay deception." },
            { sceneNumber: 11, consistency: 94, note: "Offers quiet closure beside the dome." },
          ],
        },
        {
          id: "char-soren",
          name: "Soren Lind",
          role: "Observatory Director",
          description:
            "Composed executive running containment behind polite protocol. Quietly orchestrating the south relay upload while misdirecting Marcus.",
          avatarUrl: "/src/assets/images/char_soren_lind_1798091398710.jpg",
          firstAppearance: 2,
          sceneAppearances: [2, 5, 8, 10],
          traits: ["Composed", "Calculating", "Evasive", "Strategic"],
          relationships: [
            { target: "Marcus Hale", relation: "Active misdirection", tension: "conflict" },
            { target: "Dr. Elena Vance", relation: "Rival steward of signal", tension: "conflict" },
          ],
          arcSummary:
            "Consistent antagonist-mentor demeanor across all four appearances; only Scene 6's rumor of his 04:00 charter flight breaks his physical timeline.",
          consistencyRating: 86,
          timeline: [
            { sceneNumber: 2, consistency: 96, note: "Establishes 03:00 protocol window." },
            { sceneNumber: 5, consistency: 90, note: "Present in glass office at 05:40 AM." },
            { sceneNumber: 8, consistency: 88, note: "Reveals latch behind panel C-4." },
            { sceneNumber: 10, consistency: 92, note: "Delivers archival mirror reveal." },
          ],
        },
        {
          id: "char-maya",
          name: "Maya Chen",
          role: "Systems & Acoustic Engineer",
          description:
            "Sharp, loyal field engineer who keeps the hardware alive and acts as the script's sharpest continuity observer when facts don't align.",
          avatarUrl: "/src/assets/images/char_maya_chen_1798091398888.jpg",
          firstAppearance: 1,
          sceneAppearances: [1, 3, 4, 6, 7, 9, 10, 12],
          traits: ["Observant", "Loyal", "Resourceful", "Direct"],
          relationships: [
            { target: "Dr. Elena Vance", relation: "Loyal deputy", tension: "ally" },
            { target: "Soren Lind", relation: "Bypassing his lockout", tension: "conflict" },
          ],
          arcSummary:
            "Anchor voice for audience clarity; minor slip in Scene 6 about Soren's flight departure and mug continuity between Scenes 1 and 7.",
          consistencyRating: 84,
          timeline: [
            { sceneNumber: 1, consistency: 94, note: "Cracked mug & bypass keycard established." },
            { sceneNumber: 3, consistency: 92, note: "Flags Elena's missing wool coat." },
            { sceneNumber: 4, consistency: 88, note: "Challenges Elena's Bern stamp." },
            { sceneNumber: 6, consistency: 66, note: "Reports Soren left at 04:00 despite Scene 5." },
            { sceneNumber: 7, consistency: 85, note: "Corrects Elena on brother vs sister." },
            { sceneNumber: 12, consistency: 91, note: "Closes loop with cracked mug." },
          ],
        },
      ],
    },
  },
  {
    id: "script-glass-harbor",
    title: "Glass Harbor",
    genre: "Neo-Noir Mystery",
    format: "Sample",
    fileName: "glass_harbor_episode1.docx",
    writer: "Devon Morales",
    uploadedAt: "2026-12-19T11:15:00Z",
    pageCount: 7,
    rawText: GLASS_HARBOR_RAW,
    scenes: parseScreenplay(GLASS_HARBOR_RAW),
    analysis: {
      source: "sample-dataset",
      model: "Precomputed Sample Dataset",
      embeddingModel: "Sample RAG Index",
      embeddingDimensions: null,
      analyzedAt: "2026-12-19T11:18:00Z",
      overallScore: 79,
      characterScore: 81,
      sceneScore: 75,
      narrativeScore: 82,
      executiveSummary:
        "Glass Harbor establishes taut maritime noir tension across 6 scenes, with 3 clear physical continuity discrepancies involving Clara's injured shoulder, her missing fountain pen, and Tomas's handedness.",
      aiInsights: [
        "Keep Clara's arm sling visible or explain why she temporarily removes it during the Pier 9 chain lift.",
        "Reconcile when Clara lost her fountain pen (Friday vs. Tuesday night).",
        "Clarify Tomas's handedness reveal earlier so it reads as an intentional clue rather than blocking error.",
      ],
      issues: [
        {
          id: "gh-iss-1",
          title: "Clara's shoulder sling disappears during physical action",
          category: "scene",
          severity: "critical",
          confidence: 95,
          sceneNumber: 2,
          referenceSceneNumber: 1,
          excerpt: "swinging both arms freely to hoist a steel dock chain onto the bollard.",
          retrievedExcerpt: "Her left shoulder is wrapped in a fresh sling.",
          explanation:
            "Clara wears a medical sling on her left shoulder in Scenes 1 and 3, yet hoists a heavy steel chain with both arms freely in Scene 2.",
          suggestion:
            "Have Clara brace the chain using only her right arm and boot, visibly wincing to preserve injury continuity.",
          ragSimilarity: 0.9,
        },
        {
          id: "gh-iss-2",
          title: "Contradictory timeline on Clara's missing fountain pen",
          category: "narrative",
          severity: "moderate",
          confidence: 92,
          sceneNumber: 3,
          referenceSceneNumber: 3,
          excerpt: "I just dropped that pen into the harbor on Tuesday night when the chain snapped.",
          retrievedExcerpt: "the one missing from your desk since Friday.",
          explanation:
            "Lia states the pen vanished Friday while Clara claims she dropped it Tuesday night—and the Tuesday dock confrontation hasn't been explained as a flashback.",
          suggestion:
            "Align both dates to Tuesday or specify that Lia noticed it missing on Friday morning.",
          ragSimilarity: 0.87,
        },
        {
          id: "gh-iss-3",
          title: "Tomas claims left-handedness then signs with right hand",
          category: "character",
          severity: "minor",
          confidence: 90,
          sceneNumber: 4,
          referenceSceneNumber: 1,
          excerpt: "TOMAS signs a witness statement fluidly with his RIGHT hand.",
          retrievedExcerpt: "Check the ink—I'm left-handed.",
          explanation:
            "Tomas relies on being left-handed as his alibi in Scene 1, then signs right-handed in Scene 4. Clara notices, which works well as a detective beat if emphasized as intentional.",
          suggestion:
            "Add a crisp close-up on Tomas switching hands naturally and pausing when he realizes Clara caught it.",
          ragSimilarity: 0.85,
        },
      ],
      retrievedPairs: [
        {
          currentSceneNumber: 2,
          currentHeading: "EXT. PIER 9 - NIGHT",
          priorSceneNumber: 1,
          priorHeading: "INT. HARBORMASTER OFFICE - NIGHT",
          sharedCharacters: ["CLARA", "TOMAS"],
          similarity: 0.9,
        },
        {
          currentSceneNumber: 4,
          currentHeading: "INT. HARBORMASTER OFFICE - DAY",
          priorSceneNumber: 1,
          priorHeading: "INT. HARBORMASTER OFFICE - NIGHT",
          sharedCharacters: ["CLARA", "TOMAS"],
          similarity: 0.85,
        },
      ],
      characters: [
        {
          id: "gh-char-clara",
          name: "Detective Clara Reid",
          role: "Lead Investigator",
          description: "Sharp, persistent maritime investigator working through a shoulder injury.",
          firstAppearance: 1,
          sceneAppearances: [1, 2, 3, 4, 5, 6],
          traits: ["Tenacious", "Observant", "Stubborn"],
          relationships: [
            { target: "Tomas", relation: "Primary suspect", tension: "conflict" },
            { target: "Lia", relation: "Forensic partner", tension: "ally" },
          ],
          arcSummary: "Consistent deductive voice; needs physical injury continuity in Scene 2.",
          consistencyRating: 78,
          timeline: [
            { sceneNumber: 1, consistency: 95, note: "Sling introduced on left shoulder." },
            { sceneNumber: 2, consistency: 62, note: "Hoists steel chain with both arms." },
            { sceneNumber: 3, consistency: 80, note: "Sling returns; fountain pen date conflict." },
            { sceneNumber: 4, consistency: 94, note: "Catches Tomas's right-handed signature." },
          ],
        },
        {
          id: "gh-char-tomas",
          name: "Tomas",
          role: "Dock Foreman",
          description: "Defensive veteran dock foreman protecting family secrets.",
          firstAppearance: 1,
          sceneAppearances: [1, 2, 4, 6],
          traits: ["Defensive", "Secretive", "Protective"],
          relationships: [{ target: "Detective Clara Reid", relation: "Under scrutiny", tension: "conflict" }],
          arcSummary: "Handedness contradiction serves as his primary tell.",
          consistencyRating: 82,
          timeline: [
            { sceneNumber: 1, consistency: 90, note: "Claims left-handed alibi." },
            { sceneNumber: 4, consistency: 74, note: "Signs right-handed." },
          ],
        },
        {
          id: "gh-char-lia",
          name: "Lia",
          role: "Forensic Accountant",
          description: "Methodical financial analyst tracing shipping ledgers.",
          firstAppearance: 3,
          sceneAppearances: [3, 5, 6],
          traits: ["Precise", "Calm", "Analytical"],
          relationships: [{ target: "Detective Clara Reid", relation: "Investigative partner", tension: "ally" }],
          arcSummary: "High consistency across all appearances.",
          consistencyRating: 94,
          timeline: [
            { sceneNumber: 3, consistency: 92, note: "Introduces blue ledger." },
            { sceneNumber: 5, consistency: 96, note: "Delivers waterproof pouch reveal." },
          ],
        },
      ],
    },
  },
];
