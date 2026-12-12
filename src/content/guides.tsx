import Link from "next/link";
import type { ReactNode } from "react";
import type { Faq } from "@/config/faq";
import { product } from "@/config/products";

/**
 * Helpful how-to articles. They target real searches ("how to remove crayon
 * from wall") and link to the product. Keep them accurate and honest.
 */

export type Guide = {
  slug: string;
  title: string;
  /** <title> tag, ≤ 60 characters so Google doesn't truncate it. */
  metaTitle: string;
  /** Short title for cards and OG images. */
  cardTitle: string;
  /** Cover photo in /public/images. */
  cover: { src: string; alt: string };
  description: string;
  published: string;
  updated: string;
  readMinutes: number;
  body: () => ReactNode;
  faqs?: Faq[];
};

const productLink = <Link href={`/products/${product.slug}`}>Hello Tidy magic cleaning sponge</Link>;

export const guides: Guide[] = [
  {
    slug: "how-to-remove-crayon-from-walls",
    title: "How to Remove Crayon, Pencil and Pen Marks from Walls",
    metaTitle: "How to Remove Crayon, Pencil & Pen from Walls",
    cardTitle: "Remove crayon, pencil & pen from walls",
    cover: { src: "/images/uses/walls.webp", alt: "Crayon marks being wiped off a wall with a magic sponge" },
    description:
      "Remove crayon, pencil and pen marks from painted walls with a damp magic eraser. Learn how to spot-test the paint and when to stop rubbing.",
    published: "2026-10-25",
    updated: "2026-12-12",
    readMinutes: 6,
    body: () => (
      <>
        <p>
          For crayon, pencil or pen marks on washable painted walls, try a damp magic eraser and a light touch. Test a
          hidden spot first, then use the corner of the sponge on the mark and wipe with a soft cloth. Stop if paint
          colour comes off on the sponge or the finish changes.
        </p>

        <h2>What you need</h2>
        <ul>
          <li>A melamine foam sponge, such as the {productLink}</li>
          <li>A small bowl of clean water</li>
          <li>A soft, dry cloth for wiping and checking the wall</li>
          <li>Scissors if you want to cut a smaller piece for a thin line or a corner</li>
        </ul>
        <p>
          Dip the sponge in water and squeeze it gently until it is damp. Avoid twisting or wringing the foam. If this
          is your first time using one, read our guide to{" "}
          <Link href="/guides/how-to-use-magic-eraser-sponge">using a magic eraser sponge</Link> for the wet, rub and
          wipe steps.
        </p>

        <h2>Crayon marks</h2>
        <p>
          Crayon leaves wax on the wall. Once your spot test has dried and the paint looks the same, try a small part of
          one scribble. Hold the damp sponge so just the corner touches the line. Rub lightly in small circles, then
          wipe with the cloth and check how much of the colour has lifted.
        </p>
        <p>
          Rinse the sponge if it picks up wax, so you avoid spreading it onto the next part of the wall. Squeeze out the
          water again before you carry on. For a large scribble, work in small sections and check each one. If a faint
          line remains, you can give it another gentle pass while the paint still looks unchanged. Let the area dry
          before deciding whether it needs more work.
        </p>

        <h2>Pencil marks</h2>
        <p>
          Start with a short, light pass along the pencil line. A narrow edge helps you follow a thin line without
          rubbing the clean paint around it. Wipe away the loosened mark with the cloth, then let the spot dry. On a
          washable wall, a light pencil mark may come off in the first pass.
        </p>
        <p>
          For a darker line, check what is left before going back over it. If the pencil has left a groove in the wall,
          cleaning can lift the surface mark, but it cannot fill the groove. Give the area a gentle wipe and leave it to
          dry before deciding if you need a touch-up.
        </p>

        <p>
          If you are cleaning several pencil marks near a desk or a doorway, begin with the smallest line. That lets you
          judge how much pressure is needed before moving to the larger marks. Wipe the edge of the sponge or rinse it
          as soon as it looks dirty. On a wall with marks of different colours, this also makes it easier to tell
          whether the sponge has picked up pencil or paint during the next pass.
        </p>

        <h2>Pen and ink marks</h2>
        <p>
          For ballpoint pen, start at one end of the line so you can see how the ink responds before cleaning the whole
          mark. Use a clean corner of the damp sponge and keep the pressure light. Wipe the spot to check it, then rinse
          the sponge if it has picked up ink. Use a clean edge for the next section.
        </p>
        <p>
          A fresh pen mark may lift more readily than an old one. If a shadow remains after a gentle pass, let the area
          dry and check the paint in good light. If the mark has faded enough, leave it there. If a visible line remains
          and further rubbing changes the paint, stop and consider a small touch-up.
        </p>

        <h2>Colour pencil, sketch pen and marker</h2>
        <p>
          For colour pencil, follow the line with the edge of a damp sponge after the hidden spot test. Work on a short
          section, wipe it and check how much colour has lifted. If you are dealing with several colours, rinse the
          sponge between them and squeeze it out again.
        </p>
        <p>
          Try the same small-area approach for sketch pen. Check the wall each time you wipe it. Permanent marker may
          leave a faint outline even after cleaning. Start with one small part of the mark before deciding whether to
          clean the rest. If it stays visible, a paint touch-up may be the better next step.
        </p>

        <h2>Remove marks without removing paint</h2>
        <p>
          Choose a hidden spot on the same wall, such as behind a door or near the skirting. Rub it lightly with the
          damp sponge. Wipe it and let it dry, then look at the spot next to the surrounding paint. Check for changes in
          colour or sheen. If the sponge picks up the wall colour during the test or while cleaning, stop.
        </p>
        <p>
          Washable matte emulsion is a good place to start if the test goes well. If you have matte paint and cannot
          confirm it is washable, be especially cautious. For a satin finish, check the paint maker&apos;s cleaning
          instructions and pay close attention to the sheen in the test area. Avoid glossy enamel and other glossy
          finishes. With distemper or chalky paint, leave the sponge aside if the test leaves a patchy spot.
        </p>
        <p>
          Keep the pressure light even when the test goes well. Use the corner for the mark itself. Wipe and check the
          spot after each pass, especially on darker paint where you want the cleaned area to blend in.
        </p>

        <p>
          If you are cleaning more than one wall, repeat the spot test on each finish. Start with the paint closest to
          the mark, such as the part of the same wall hidden by a door. If the test dries patchy, leave the visible mark
          alone until you know what the paint maker recommends for cleaning that finish.
        </p>

        <h2>Wallpaper and textured walls</h2>
        <p>
          For crayon on wallpaper, check the care instructions before trying any wet cleaning. Skip the magic eraser on
          delicate wallpaper or if you are unsure how the paper should be cleaned. If the maker allows damp cleaning and
          you choose to try the sponge, start in a hidden corner. Stop at the first change in the pattern, colour or
          finish.
        </p>
        <p>
          On a textured painted wall, spot-test the texture as well as the paint. Use a small piece so you can see
          exactly where you are rubbing. Rough surfaces wear the foam faster. If the mark sits in a recess you cannot
          reach with light pressure, leave it and check whether a touch-up is possible.
        </p>

        <h2>When to stop and touch up the paint</h2>
        <p>
          Stop as soon as you see paint colour on the sponge or a dull patch on the wall. Let the spot dry before
          judging the result. If a faint pen or marker line is still visible and another gentle pass makes no
          difference, stop rubbing. If you have matching paint, consider touching up that spot. For marks spread over a
          larger area, you may need to repaint that section.
        </p>
      </>
    ),
    faqs: [
      {
        q: "How do I remove pencil marks from a wall without damaging paint?",
        a: "Spot-test washable painted walls first. Use the damp edge of a melamine sponge and pass it lightly over the pencil line. Wipe with a cloth and let the spot dry. Stop if the sponge picks up paint colour or the sheen changes.",
      },
      {
        q: "Will a magic eraser remove pen from a wall?",
        a: "It can lift or fade ballpoint pen on washable painted walls. Try a small section first. Fresh ink may lift more readily than old ink, and permanent marker can leave a shadow. Stop if the paint changes.",
      },
      {
        q: "Does a magic eraser work on matte paint?",
        a: "Try it on washable matte paint after a hidden spot test. Let the test dry and compare its colour and finish with the rest of the wall before you clean the mark.",
      },
      {
        q: "How do I get crayon off wallpaper?",
        a: "Check the wallpaper maker's care instructions first. If damp cleaning is allowed, try it on a small hidden spot before working on the mark. Avoid the sponge on delicate wallpaper or paper with unknown care instructions.",
      },
      {
        q: "Can I use toothpaste or baking soda to remove marks from walls?",
        a: "Follow the paint maker's cleaning instructions before trying a household paste. The sponge method uses clean water alone, so you can leave out toothpaste and baking soda. Test the damp sponge in a hidden spot first.",
      },
      {
        q: "How do I get permanent marker off a painted wall?",
        a: "On washable paint that passes the spot test, try one gentle pass with a damp sponge and wipe the area. Permanent marker may leave an outline. If the mark remains or the paint starts to change, consider a paint touch-up.",
      },
    ],
  },
  {
    slug: "how-to-use-magic-eraser-sponge",
    title: "How to Use a Magic Eraser Sponge",
    metaTitle: "How to Use a Magic Eraser Sponge",
    cardTitle: "How to use a magic eraser sponge",
    cover: { src: "/images/steps/wet.webp", alt: "A white melamine sponge being dipped in a bowl of water" },
    description:
      "Wet a magic eraser sponge, squeeze it out and rub gently. Learn how melamine foam works, where to use it and how to rinse and reuse it.",
    published: "2026-10-25",
    updated: "2026-12-12",
    readMinutes: 5,
    body: () => (
      <>
        <p>
          Wet the magic eraser with clean water, squeeze out the excess and gently rub the mark with a corner. Wipe the
          area with a cloth, then rinse the sponge so you can use it again. Test a small hidden spot first on painted
          walls and other suitable surfaces where you are unsure of the finish.
        </p>

        <h2>What is a magic eraser and how does it work?</h2>
        <p>
          A magic eraser, also called a magic sponge, is made of melamine foam. The soft-looking foam is made of very
          fine, hard strands. When wet, those strands rub marks off the surface. This is what micro-abrasive means here.
          It works like very fine sandpaper, so start with a light touch.
        </p>
        <p>
          For everyday scuffs and marks, clean water is all you need. The same rubbing action that lifts marks also
          explains why you need to check the surface first. A washable wall and a glossy cabinet can react differently,
          even if the marks look alike. Check the finish before choosing where to use the sponge.
        </p>

        <h2>How to use a magic sponge step by step</h2>
        <ol>
          <li>
            <strong>Wet the sponge.</strong> Dip it in clean water. For a small job, such as a mark along the skirting,
            you can cut off a piece with scissors and wet just that piece.
          </li>
          <li>
            <strong>Squeeze out the excess.</strong> Press the foam gently until it is damp and no longer drips. Avoid
            twisting or wringing it, which can tear the foam.
          </li>
          <li>
            <strong>Rub gently with a corner or edge.</strong> Work on the mark itself in small passes. A corner is
            handy when a mark is close to a groove or when you want to avoid rubbing the area around it.
          </li>
          <li>
            <strong>Wipe with a cloth.</strong> Clear away the loosened dirt and bits of foam, then check the spot. On a
            painted wall, let it dry before judging the colour or sheen.
          </li>
          <li>
            <strong>Rinse the sponge.</strong> Rinse away the dirt, gently squeeze out the water and let the sponge
            air-dry before putting it away.
          </li>
        </ol>

        <h2>Do you use a magic eraser wet or dry?</h2>
        <p>
          Wet it first and squeeze it out. The sponge should feel damp in your hand. If water drips when you hold it
          over the bowl, squeeze it again. If the sponge dries out during a job, dip it back into clean water and
          squeeze it out before carrying on.
        </p>
        <p>
          Rinse the sponge if it picks up crayon wax or grime before you move to another mark. Use a dry cloth to wipe
          down the area after cleaning and check what has lifted.
        </p>

        <h2>How hard should you press?</h2>
        <p>
          Use just enough pressure to keep the edge of the sponge against the mark. Rub gently, then wipe the area and
          check the result. If the mark has faded and the surface looks the same, you can make another light pass. If
          the surface starts to look dull or paint colour appears on the sponge, stop.
        </p>
        <p>
          For a small mark, a cut piece is easier to control than the whole sponge. For a larger patch of grime, work in
          sections. That gives you a chance to check the surface as you go.
        </p>

        <p>
          When you are testing an unfamiliar painted finish, use the same light touch you plan to use on the mark. Let
          the test patch dry so you can compare the colour and sheen with the paint next to it. If the test looks
          different, leave the visible area alone. The result on one wall only tells you how that wall responds.
        </p>

        <h2>Where a magic eraser works best</h2>
        <ul>
          <li>
            <strong>Washable matte walls.</strong> Use a hidden spot test before trying to lift scuffs and marks. See
            our{" "}
            <Link href="/guides/how-to-remove-crayon-from-walls">guide to crayon, pencil and pen marks on walls</Link>{" "}
            for steps for each type of mark.
          </li>
          <li>
            <strong>Plastic switchboard plates.</strong> Read the{" "}
            <Link href="/guides/clean-switchboards-tiles-kitchen-grime">switchboard and tile cleaning guide</Link>{" "}
            before you start. It explains how to switch off the power and keep moisture away from socket openings.
          </li>
          <li>
            <strong>Bathroom and kitchen tiles.</strong> Try it on soap scum on bathroom tiles or grime on kitchen tiles
            and the backsplash. A small cut piece is handy along grout lines.
          </li>
          <li>
            <strong>Rubber shoe soles and household plastic.</strong> Try it on scuffs on rubber soles or marks on
            plastic chairs and tables. Test an out-of-sight patch first if you are unsure of the finish.
          </li>
        </ul>

        <h2>Where not to use a magic eraser</h2>
        <ul>
          {product.avoid.map((surface) => (
            <li key={surface}>{surface}</li>
          ))}
          <li>Polished stone</li>
        </ul>
        <p>
          The fine abrasive can leave dull patches on shiny finishes or wear a coating. If you are unsure whether a
          surface is suitable, check its care instructions before trying a hidden spot.
        </p>

        <h2>How to clean and reuse the sponge</h2>
        <p>
          Rinse the used piece with clean water to remove the dirt it picked up. Squeeze it gently and leave it to
          air-dry. You can wet it again for another job as long as it holds together. When it becomes too small to grip
          or starts crumbling as you wipe, use a fresh piece.
        </p>
        <p>
          The foam wears down like a pencil eraser. A small scuff uses less foam than a big cleaning job. Rough tile
          grout also wears it down faster than a smooth wall. Cut off what you need for small tasks and keep the rest
          for another day.
        </p>

        <p>
          If you used a fresh piece for a small wall mark, rinse it before keeping it for the next spot clean. With
          heavier grime, check the sponge while you work and rinse it as needed. Once the corner wears away, you can
          turn the piece and use another clean edge while there is still enough foam to hold.
        </p>

        <h2>Safety</h2>
        <p>
          Keep the sponge out of reach of children and pets, and keep it away from children&apos;s mouths. Use it for
          household cleaning and keep it off your face, hands and body. Wear gloves for longer cleaning sessions. Rinse
          surfaces that touch food with clean water after cleaning them.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Do you wet a magic eraser before using it?",
        a: "Yes. Dip it in clean water and squeeze gently until it is damp and stops dripping. Use a corner to rub the mark lightly.",
      },
      {
        q: "Can you use soap with a magic eraser?",
        a: "Clean water is enough for most everyday marks. For very oily grime on suitable surfaces such as kitchen tiles, you can add a drop of dish soap.",
      },
      {
        q: "Does a magic eraser scratch surfaces?",
        a: "It can scratch or dull some finishes because melamine foam is a fine abrasive. Avoid glossy and polished finishes, screens and non-stick coatings. Use light pressure and test a hidden spot on suitable surfaces if you are unsure.",
      },
      {
        q: "How long does a magic eraser last?",
        a: "It depends on what you clean. The foam wears down like a pencil eraser. Small marks use less foam than big jobs, and rough surfaces such as grout wear it down faster than smooth walls.",
      },
      {
        q: "Can you reuse a magic eraser sponge?",
        a: "Yes. Rinse it with clean water, squeeze it gently and let it air-dry. Reuse it while it holds together and is large enough to grip.",
      },
      {
        q: "Is a magic eraser safe on painted walls?",
        a: "Try it on washable matte paint after a hidden spot test. Use light pressure and let the area dry before checking the finish. Stop if paint colour comes off or the sheen changes. Avoid glossy paint.",
      },
    ],
  },
  {
    slug: "clean-switchboards-tiles-kitchen-grime",
    title: "How to Clean Switchboards, Bathroom Tiles and Kitchen Grime with a Magic Sponge",
    metaTitle: "Clean Switchboards, Tiles & Kitchen Grime the Easy Way",
    cardTitle: "Clean switchboards, tiles & kitchen grime",
    cover: { src: "/images/uses/switchboard.webp", alt: "Switchboard being cleaned with a magic sponge" },
    description:
      "Safe, simple ways to clean black finger marks off switchboards, soap scum off bathroom tiles and oily grime off kitchen tiles using a melamine sponge.",
    published: "2026-10-25",
    updated: "2026-10-25",
    readMinutes: 4,
    body: () => (
      <>
        <p>
          Switchboards, bathroom tiles and the kitchen backsplash collect the most stubborn everyday grime. A melamine
          sponge handles all three with water and a little patience. Here&apos;s how to do each one safely.
        </p>

        <h2>Switchboards and switches</h2>
        <p>
          <strong>Safety first:</strong> switch off the power at the main switch or MCB before cleaning electrical
          fittings.
        </p>
        <ol>
          <li>
            Squeeze the sponge until it is only <strong>slightly damp</strong>. It must never drip into a socket.
          </li>
          <li>Rub the plastic plate and switches gently to lift the grey finger marks.</li>
          <li>Wipe with a dry cloth and let it dry completely before switching the power back on.</li>
        </ol>
        <p>Never push the sponge into socket holes or behind the plate.</p>

        <h2>Bathroom tiles, taps and buckets</h2>
        <ol>
          <li>Wet the sponge and rub the hazy soap scum on tiles, plastic buckets and mugs.</li>
          <li>For grout lines, use a small cut piece of sponge along the line.</li>
          <li>Rinse with water and wipe dry to prevent new water spots.</li>
        </ol>
        <p>On chrome or highly polished taps, test first. Very shiny finishes can lose a little gloss.</p>

        <h2>Kitchen tiles and backsplash</h2>
        <ol>
          <li>Wipe away loose oil with a paper towel first.</li>
          <li>Wet the sponge and rub the sticky grime. For heavy oil, add one drop of dish soap to the sponge.</li>
          <li>Wipe clean with a damp cloth, then dry.</li>
        </ol>
        <p>Skip non-stick pans, glossy laminate cabinets and polished stone counters, which can dull or scratch.</p>

        <h2>Keep it clean longer</h2>
        <p>
          A quick weekly wipe of switchboards and the backsplash stops grime from building up. Keep a small cut piece of
          the {productLink} near the sink for two-minute touch-ups.
        </p>
      </>
    ),
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
