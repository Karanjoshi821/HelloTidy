import Link from "next/link";
import type { ReactNode } from "react";
import type { Faq } from "@/config/faq";
import { product } from "@/config/products";
import { LivePackTable } from "@/components/guides/live-pack-table";

/**
 * Helpful how-to articles. They target real searches ("how to remove crayon
 * from wall") and link to the product. Keep them accurate and honest.
 */

export type Guide = {
  slug: string;
  title: string;
  /** Page title before the site suffix. Keep the full title within 60 characters. */
  metaTitle: string;
  /** Short title for cards and OG images. */
  cardTitle: string;
  /** Cover photo in /public/images. */
  cover: { src: string; alt: string };
  description: string;
  published: string;
  updated: string;
  readMinutes: number;
  answer?: string;
  worksOn?: string[];
  avoidOn?: string[];
  related?: string[];
  /** Customer clips (ids in src/config/video-reviews.ts) shown after the body, with VideoObject schema. */
  videos?: { heading: string; ids: string[] };
  body: () => ReactNode;
  faqs?: Faq[];
};

/*
 * Links to the product page. The anchor text rotates between the names people
 * search for (magic eraser sponge, magic sponge, melamine sponge) so the page
 * is tied to all of them.
 */
const productHref = `/products/${product.slug}`;
const productLink = <Link href={productHref}>Hello Tidy magic eraser sponge</Link>;
const magicSpongeLink = <Link href={productHref}>Hello Tidy magic sponge</Link>;
const melamineSpongeLink = <Link href={productHref}>Hello Tidy melamine sponge</Link>;

export const guides: Guide[] = [
  {
    slug: "how-to-remove-crayon-from-walls",
    title: "How to Remove Crayon, Pencil and Pen Marks from Walls",
    metaTitle: "How to Remove Pencil & Crayon Marks from Walls",
    cardTitle: "Remove crayon, pencil & pen from walls",
    cover: { src: "/images/uses/walls.webp", alt: "Crayon marks being wiped off a wall with a magic sponge" },
    description:
      "Remove pencil, pen and crayon marks from painted walls with a damp magic eraser and water. How to spot-test the paint first and when to stop rubbing.",
    published: "2026-12-12",
    updated: "2026-12-23",
    readMinutes: 7,
    answer:
      "For pencil, pen or crayon marks on washable painted walls, try a damp magic eraser and a light touch. Test a hidden spot first, then use the corner of the sponge on the mark and wipe with a soft cloth. Stop if paint colour comes off on the sponge or the finish changes.",
    worksOn: ["Washable matte emulsion after a spot test", "Crayon, pencil and light pen marks"],
    avoidOn: ["Glossy enamel", "Chalky distemper", "Delicate wallpaper"],
    related: ["how-to-remove-stains-from-walls", "how-to-use-magic-eraser-sponge"],
    videos: { heading: "Watch: pencil and crayon coming off real walls", ids: ["review-1", "review-3"] },
    body: () => (
      <>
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

        <h2>How to remove marks from painted walls</h2>
        <ol>
          <li>Test a hidden spot with the damp sponge. Wipe it dry and check the paint colour and sheen.</li>
          <li>If the finish looks the same, use a clean corner to rub a small part of the mark with light pressure.</li>
          <li>
            Wipe away the loosened mark. Let the wall dry and check it before deciding whether to go over it again.
          </li>
        </ol>
        <p>
          For scuffs, food splashes and other marks, see our{" "}
          <Link href="/guides/how-to-remove-stains-from-walls">guide to cleaning stains on painted walls</Link>. Packs
          for this job are on our <Link href="/magic-eraser-for-walls">magic eraser for walls</Link> page.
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
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 6,
    answer:
      "Wet the magic eraser with clean water, squeeze out the excess and gently rub the mark with a corner. Wipe the area with a cloth, then rinse the sponge so you can use it again. Test a small hidden spot first on painted walls and other suitable surfaces where you are unsure of the finish.",
    worksOn: ["Spot-tested washable matte walls", "Suitable bathroom tiles", "Rubber shoe soles"],
    avoidOn: ["Glossy or polished finishes", "Screens", "Non-stick coatings", "Skin"],
    related: [
      "what-is-a-magic-eraser",
      "how-long-does-a-magic-eraser-last",
      "is-magic-eraser-safe",
      "how-to-clean-switch-board",
      "how-to-clean-bathroom-tiles",
      "how-to-clean-white-shoes",
    ],
    videos: { heading: "Watch it used in real homes", ids: ["review-1", "review-3"] },
    body: () => (
      <>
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

        <h2>What you need</h2>
        <ul>
          <li>A melamine foam sponge, such as the {productLink}</li>
          <li>Clean water and a soft cloth</li>
          <li>Scissors if you want a smaller piece for a narrow mark</li>
        </ul>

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
            <Link href="/guides/how-to-clean-switch-board">switch board cleaning guide</Link> before you start. Switch
            off the power and keep moisture away from socket openings.
          </li>
          <li>
            <strong>Bathroom and kitchen tiles.</strong> Try it on soap scum on bathroom tiles or grime on kitchen tiles
            and the backsplash where the finish allows it. See our{" "}
            <Link href="/guides/how-to-clean-bathroom-tiles">bathroom tile and grout cleaning guide</Link> for when to
            use a soft cloth or a regular cleaner instead.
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
        a: "Use the Hello Tidy sponge with clean water. For greasy kitchen tiles, start with a drop of dish soap on a separate soft cloth, then rinse away the soap before trying the sponge on any remaining spot.",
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
    slug: "how-to-clean-switch-board",
    title: "How to Clean a Switch Board Safely at Home",
    metaTitle: "How to Clean a Switch Board: Remove Black Marks",
    cardTitle: "Clean a switch board safely",
    cover: {
      src: "/images/uses/guide-switch-board.webp",
      alt: "White modular switch board on a sage wall with a white sponge on the shelf below",
    },
    description:
      "Black finger marks on your switch board? Switch off the MCB, then lift them with a barely damp sponge. Simple safety steps for Indian homes.",
    published: "2026-12-12",
    updated: "2026-12-23",
    readMinutes: 6,
    answer:
      "Switch off the circuit at the MCB first, or the mains switch if you cannot find the right breaker. Wipe with a dry cloth, then use a well-squeezed, barely damp sponge only on suitable outer plastic, away from socket holes and gaps. Dry the board and wait until it is fully dry before switching the power back on.",
    worksOn: ["Intact matte plastic faceplates", "Grey or black finger marks"],
    avoidOn: ["Sockets and openings", "Glossy or printed finishes", "Loose or damaged fittings"],
    related: ["how-to-use-magic-eraser-sponge", "how-to-clean-greasy-kitchen-tiles", "how-to-remove-stains-from-walls"],
    videos: { heading: "Watch: real switch boards cleaned with a damp sponge", ids: ["review-3", "review-4"] },
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A soft, dry microfibre cloth for dust</li>
          <li>A second clean, dry cloth to wipe the plastic afterwards</li>
          <li>Clean water in a small bowl kept away from the board</li>
          <li>A small piece of melamine foam, such as the {magicSpongeLink}, for marks on suitable plastic</li>
        </ul>
        <p>
          Check the switch maker&apos;s care instructions before using moisture or a sponge. Some fittings call for a
          dry cloth only. If that is what yours needs, stick with the cloth. For day-to-day dust, a dry wipe is often
          enough and is a good place to start with any intact plate.
        </p>

        <h2>How to clean a switch board at home</h2>
        <ol>
          <li>
            <strong>Switch off the power.</strong> With dry hands, turn off the miniature circuit breaker (MCB) at the
            distribution board for the circuit you are cleaning. If the board is on more than one circuit or you are
            unsure which breaker supplies it, switch off the mains. If you cannot safely isolate the board or you are
            unsure it is off, stop and ask an electrician.
          </li>
          <li>
            <strong>Check the plate and dust it first.</strong> Look for cracks, gaps around a loose plate or signs of
            heat. If the fitting looks sound, wipe across the flat exterior with a dry cloth. Leave socket holes and the
            narrow gaps around switches alone.
          </li>
          <li>
            <strong>Squeeze out the sponge and spot-test.</strong> Away from the board, dip the foam in clean water and
            press it until no water drips. Pick a discreet bit of plastic away from openings. Rub lightly, wipe dry and
            check whether the colour or sheen has changed. Skip the sponge if the plate looks different after the test.
          </li>
          <li>
            <strong>Work on the marks you can reach safely.</strong> Use a small corner on the exposed plastic. Wipe and
            check the mark after each gentle pass. If the mark sits in a seam or next to a socket hole, leave it. Keep
            water and bits of foam out of all openings.
          </li>
          <li>
            <strong>Dry the board before restoring power.</strong> Wipe the exterior with the second dry cloth. Wait
            until it is fully dry before switching the circuit or mains back on. If you think moisture got inside, leave
            the power off and ask an electrician to check it.
          </li>
        </ol>
        <p>
          See the{" "}
          <a href="https://leviton.com/support/resources/product-support/decora-smart-support/decora-smart-wi-fi/how-should-i-clean-my-decora-smart-product">
            switch and wallplate cleaning advice from Leviton
          </a>{" "}
          for an example of manufacturer guidance. Follow the instructions for the fitting in your own home.
        </p>

        <h2>Cleaning a board with switches and sockets</h2>
        <p>
          Move the bowl away from the wall and keep the floor and your hands dry. If a plug needs to come out, do that
          with dry hands after switching off the circuit and before you get the cloth or sponge damp. Keep the plugs and
          leads clear of the cleaning area.
        </p>
        <p>
          On a crowded board, there may be very little flat plastic between the switches and sockets. A dry cloth is the
          better choice there. If you cannot reach a mark without touching the edge of a socket or a switch gap, leave
          it alone.
        </p>

        <h2>Black finger marks and grime around switches</h2>
        <p>
          The patch you touch every day is a good place to start. Grey or black finger marks often collect on the rocker
          face and the bit of plate beside it. First see what comes off with a dry cloth. If the plastic passes the spot
          test, hold the damp sponge by a clean edge and rub the flat part of the mark gently.
        </p>
        <p>
          On a wide modular switch board, do a small area at a time. Wipe away loosened dirt before moving on, so you
          can see the original finish next to the cleaned spot. Rinse the sponge away from the board if it picks up
          grime, then squeeze it well again. If a mark looks burnt or sits beside a melted edge, stop and have the
          fitting checked.
        </p>
        <p>
          If the wall beside the board has hand marks too, see our{" "}
          <Link href="/guides/how-to-remove-stains-from-walls">guide to cleaning painted walls</Link>. Keep moisture
          away from the board while you work on the paint.
        </p>

        <h2>Can you clean a yellow switch board?</h2>
        <p>
          A patch of kitchen grime can make white plastic look yellow. A gentle wipe may lift that surface dirt. On
          older fittings, the plastic itself can change colour as it ages. If the discolouration stays after the surface
          is clean, repeated rubbing may dull the plastic without making it white again.
        </p>
        <p>
          Look at the dry plate in daylight before deciding whether to do more. If the colour bothers you, ask an
          electrician about a compatible replacement. If the yellow or brown patch is concentrated around one switch or
          socket and you suspect heat damage, have it inspected before using it again.
        </p>

        <h2>Should you remove a modular switch cover plate?</h2>
        <p>
          Cleaning in place is enough for most visible marks. Only remove a decorative cover if the maker says it can
          come off separately, you know how to remove and refit it, and the power is off. Leave screws that hold the
          switch assembly, the modules and the wiring to an electrician. If you are unsure which part is the cover or
          what comes off with it, clean the accessible exterior in place.
        </p>

        <h2>Where not to use it and when to stop</h2>
        <ul>
          <li>Never push a sponge or cloth into a socket hole, switch gap or the space behind a plate.</li>
          <li>Skip dripping cloths, sprays directly on the board, harsh chemicals and abrasive pads.</li>
          <li>Keep the magic eraser off glossy, printed or coated plates. Use the maker&apos;s recommended cloth.</li>
          <li>Stop if the plastic dulls, colour comes off, the plate moves or you see a crack or scorch mark.</li>
        </ul>
        <p>
          Make a quick dry wipe part of your weekly dusting, after switching off the circuit. Save the sponge for
          occasional marks and read <Link href="/guides/how-to-use-magic-eraser-sponge">how to use a magic eraser</Link>{" "}
          for tips on squeezing it out and keeping pressure light.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Do I need to turn off the power to clean a switch board?",
        a: "Yes. Switch off the MCB for the circuit before you start, or switch off the mains if you cannot identify the circuit. If you cannot safely isolate it, ask an electrician.",
      },
      {
        q: "How do I remove black finger marks from a switch board?",
        a: "Switch off the power and try a dry cloth first. On suitable plastic, spot-test a barely damp melamine sponge and rub the mark lightly. Stay clear of holes and gaps. Wipe dry and wait until the board is fully dry before restoring power.",
      },
      {
        q: "How do I make a yellow switch board white again?",
        a: "Cleaning may lift yellow surface grime. Older plastic can change colour as it ages, and cleaning may leave that discolouration in place. Ask an electrician about a compatible replacement if needed.",
      },
      {
        q: "Can I spray cleaner on switches and sockets?",
        a: "Keep sprays away from electrical fittings. Use a soft dry cloth on the exterior with the power off and follow the fitting maker's care instructions.",
      },
      {
        q: "Can I take off a modular switch plate to clean it?",
        a: "Only remove a separate decorative cover if the maker allows it, you know how to remove and refit it, and the power is off. Otherwise, clean the plate in place and leave the assembly to an electrician.",
      },
    ],
  },

  {
    slug: "how-to-clean-bathroom-tiles",
    title: "How to Clean Bathroom Tiles and Grout",
    metaTitle: "How to Clean Bathroom Tiles and Grout at Home",
    cardTitle: "Clean bathroom tiles and grout",
    cover: {
      src: "/images/uses/guide-bathroom-tiles.webp",
      alt: "Light ceramic bathroom tiles beside a basin with a white sponge on the counter",
    },
    description:
      "A simple routine to clean bathroom tiles and grout at home: weekly wipe-down, soap scum, light hard water marks, and when you need a descaler.",
    published: "2026-12-12",
    updated: "2026-12-23",
    readMinutes: 7,
    answer:
      "Wipe bathroom tiles weekly with a soft cloth or mop and a suitable tile cleaner, then rinse and dry. A damp magic eraser can help with a small patch of soap scum or light hard water film after a spot test. For thick limescale, use a descaler approved for the tile and grout, and keep acids off marble and stone.",
    worksOn: [
      "Spot-tested matte ceramic or vitrified tiles",
      "Small patches of soap scum",
      "Sound grout after a spot test",
    ],
    avoidOn: ["Glossy or polished tiles", "Marble and polished stone", "Loose or crumbling grout"],
    related: ["how-to-remove-hard-water-stains", "magic-eraser-on-glass", "how-to-clean-greasy-kitchen-tiles"],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A soft cloth for wall tiles and a mop for the floor</li>
          <li>A second cloth, floor wiper or squeegee for drying</li>
          <li>Clean water, a bucket and a cleaner that suits your tile and grout</li>
          <li>A soft nylon brush for sound grout</li>
          <li>Gloves, plus a cut piece of the {magicSpongeLink} if a stubborn spot passes the test</li>
        </ul>
        <p>
          Open a window or run the exhaust fan before using a cleaner. Read the label for dilution, ventilation and
          glove instructions. Never mix bleach with vinegar, acidic descalers, toilet cleaner or any other cleaner.
          Mixing bleach with acid can release dangerous fumes. See the{" "}
          <a href="https://www.cdc.gov/hygiene/about/cleaning-and-disinfecting-with-bleach.html">
            CDC guidance on using bleach safely
          </a>
          .
        </p>

        <h2>How to clean bathroom tiles every week</h2>
        <ol>
          <li>
            <strong>Clear the area and check the finish.</strong> Move bottles, buckets and the bath mat. Look for
            cracked tiles or loose grout before you start. If you have spare tiles or the box, check what the maker
            recommends. Spot-test any cleaner in a discreet place and let it dry before checking the finish.
          </li>
          <li>
            <strong>Remove loose dirt.</strong> Pick up hair and wipe away dust so you are working on the film left
            behind. Use separate cloths for the walls and the floor so grit from the floor stays off the wall tiles.
          </li>
          <li>
            <strong>Wash the walls from top to bottom.</strong> Use a soft cloth with a tile-safe cleaner. Work in small
            sections and follow the label. Give the tiles around the shower and near the bucket a closer look, since
            soap and water tend to collect there. Wipe the cleaner away with clean water.
          </li>
          <li>
            <strong>Spot-clean the stubborn marks.</strong> A small piece of damp melamine foam can help on a suitable
            matte tile if your hidden test dried without a change in colour or sheen. Squeeze it well and use light
            pressure on the mark. Wipe and check before going over it again.
          </li>
          <li>
            <strong>Mop, rinse and dry the floor.</strong> Work towards the door so you have a dry route out. Rinse with
            clean water to remove any slippery residue, then use a floor wiper or dry mop. Keep children and others off
            the floor until it is dry. Put the mat back once the floor is dry.
          </li>
        </ol>
        <p>
          After a bath, a quick pass with a squeegee or dry cloth can help keep the splash zone from drying with fresh
          water spots. Check the ledge where shampoo bottles sit as well. Drying those small areas is useful in a
          bathroom where hard water leaves marks as it dries.
        </p>

        <h2>How to remove soap scum on tiles</h2>
        <p>
          Soap scum can leave a cloudy film at splash height or around a soap dish. Start with a soft cloth and a
          cleaner made for the surface. For a thin patch left on a suitable tile, squeeze out a small piece of melamine
          foam and rub softly after a spot test. Wipe away the loosened film and check the dry tile in good light. For a
          film across several tiles, use the regular cleaner and cloth for the wider area.
        </p>
        <p>
          A damp sponge may also lift a haze on a spot-tested matte plastic bucket or mug. Rinse it with clean water and
          wipe dry afterwards. Use a soft cloth and a finish-safe cleaner on chrome or very shiny taps. Melamine foam
          can take the shine off polished fittings.
        </p>

        <h2>Grout cleaning between tiles</h2>
        <p>
          For everyday grout cleaning, use a soft nylon brush and a cleaner labelled for your grout. Work along the line
          with light pressure. If a small mark remains and the grout and tile finish allow it, try a cut piece of damp
          sponge along that line. Spot-test both the grout and the tile edge and stay off glossy trim. Rough grout can
          wear down the foam. Wipe away any bits and rinse with clean water.
        </p>
        <p>
          Leave loose or crumbling grout alone until it can be repaired. If dark patches return after cleaning, check
          whether the bathroom stays damp or water is getting through a joint. For damp patches on painted areas, see
          our <Link href="/guides/how-to-remove-stains-from-walls">guide to wall stains and damp</Link>.
        </p>

        <h2>How to remove hard water stains on tiles</h2>
        <p>
          White marks that show up as tiles dry may be mineral deposits from hard water. A damp magic eraser may lift
          light film from a spot-tested matte tile. If a chalky ring or thick, rough deposit remains, stop rubbing. Use
          a descaler or vinegar-based cleaner only if it is approved for your tile, grout and nearby fittings. Follow
          the label and rinse well. Use a stone-safe product on marble or other natural stone and{" "}
          <a href="https://www.cleaninginstitute.org/cleaning-tips/clean-home/ask-aci/ask-aci-cleaning-vinegar">
            keep vinegar and other acids off natural stone
          </a>
          .
        </p>

        <h2>How to tell soap film from a hard water deposit</h2>
        <p>
          Look at the pattern once the tile is dry. Soap film tends to show where soapy water splashes or where a bar of
          soap rests. Hard water can leave pale drip outlines, spots near a tap or a ring where water collects. The two
          can overlap, so try a soft cloth and a suitable routine cleaner first. Let the area dry before deciding what
          is left.
        </p>
        <p>
          A chalky patch next to the wall and floor joint can be difficult to judge. Check that the tile, grout and
          sealant are sound before trying anything stronger. If the surface is pitted, chipped or stained below the
          finish, more rubbing may make the damage easier to see. A tile professional can help identify it.
        </p>

        <h2>Which tile finishes can you clean with a magic eraser?</h2>
        <ul>
          <li>
            <strong>Glossy ceramic.</strong> Use a soft cloth and the recommended cleaner. Fine abrasives can dull the
            shine, so save the sponge for a more suitable finish.
          </li>
          <li>
            <strong>Matte ceramic.</strong> A soft cloth is enough for routine cleaning. For a stubborn spot, check the
            care instructions, test the damp sponge and compare the dry patch with the tiles around it.
          </li>
          <li>
            <strong>Vitrified tiles.</strong> Check whether yours are matte, glossy or polished. Skip the sponge on
            glossy or polished tiles. Spot-test on suitable matte tiles and stick with light pressure.
          </li>
        </ul>

        <h2 id="kitchen-tiles">A quick note on greasy kitchen tiles</h2>
        <p>
          For the backsplash behind the gas stove, let the surface cool and lift loose oil with a paper towel. For a
          heavier greasy layer, start with a drop of dish soap on a soft cloth if the tile maker allows it. Wipe away
          the soap, then try a damp piece of the {productLink} with clean water on any small sticky spot that remains on
          a suitable, spot-tested tile. Wipe with a clean damp cloth and dry. A weekly wipe helps keep the backsplash
          from getting sticky. Skip the sponge on non-stick pans, glossy laminate cupboards and polished stone counters.
          For the stove and chimney splash zone, see{" "}
          <Link href="/guides/how-to-clean-greasy-kitchen-tiles">how to clean greasy kitchen tiles</Link>.
        </p>

        <h2>Where not to use it and when to stop</h2>
        <p>
          Keep the sponge off polished stone, glossy tile and taps. Stop if the surface turns dull or colour transfers
          to the cloth or foam. Use a regular cleaner for full walls and floors and a compatible descaler for thick
          mineral deposits. See{" "}
          <Link href="/guides/how-to-use-magic-eraser-sponge">how to wet and squeeze a magic eraser</Link> before trying
          it on a small spot.
        </p>
      </>
    ),
    faqs: [
      {
        q: "What is the best way to clean bathroom tiles every week?",
        a: "Wipe wall tiles with a soft cloth and a suitable cleaner, starting at the top. Mop the floor, rinse well with clean water and dry it before walking on it.",
      },
      {
        q: "Bathroom tiles ke daag kaise saaf karein?",
        a: "Start with a soft cloth and a cleaner suitable for the tile. For a small soap scum mark on matte tile, try a barely damp melamine sponge after a hidden spot test.",
      },
      {
        q: "How do I clean grout between bathroom tiles?",
        a: "Use a soft nylon brush and a cleaner suitable for the grout. You can try a small cut piece of damp sponge on a stubborn spot if both the grout and surrounding tile pass a hidden spot test.",
      },
      {
        q: "How do I remove white hard water stains from bathroom tiles?",
        a: "Light film may lift with a damp sponge on a spot-tested matte tile. Thick limescale needs a compatible descaler. Keep vinegar and other acidic cleaners off marble and natural stone.",
      },
      {
        q: "Can I use a magic eraser on glossy or vitrified bathroom tiles?",
        a: "Use a soft cloth on glossy or polished tiles because the sponge can dull them. On suitable matte vitrified tiles, follow the maker's instructions and spot-test before trying it on a small mark.",
      },
    ],
  },

  {
    slug: "how-to-remove-stains-from-walls",
    title: "How to Remove Stains from Painted Walls",
    metaTitle: "How to Remove Stains from Painted Walls",
    cardTitle: "Remove stains from painted walls",
    cover: {
      src: "/images/uses/guide-wall-stains.webp",
      alt: "Light scuff marks on a painted wall beside a sage sofa, with a white sponge on a side table",
    },
    description:
      "Learn how to clean painted walls and tackle scuffs, hand marks, grease, ink and sticker residue. Know when to stop cleaning or repaint.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 7,
    answer:
      "To remove stains from a painted wall, start with a soft dry cloth and check whether the paint can be washed. On washable paint, try a barely damp cloth first and save a spot-tested magic eraser for small scuffs on a suitable matte finish. Stop if paint transfers or the sheen changes, and deal with the source of moisture if you see damp or mould.",
    worksOn: ["Spot-tested washable matte emulsion", "Small surface scuffs and pencil marks"],
    avoidOn: ["Glossy enamel and chalky distemper", "Peeling paint", "Damp or mould patches"],
    related: [
      "how-to-remove-crayon-from-walls",
      "how-to-clean-switch-board",
      "what-is-a-magic-eraser",
      "is-magic-eraser-safe",
    ],
    videos: { heading: "Watch: marks coming off real painted walls", ids: ["review-4", "review-2"] },
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>Two soft microfibre cloths, one for cleaning and one for drying</li>
          <li>A bowl of clean water and, if the paint maker allows it, a mild cleaner</li>
          <li>
            A small piece of the {productLink} for marks on suitable matte paint. Our{" "}
            <Link href="/magic-eraser-for-walls">magic eraser for walls</Link> page covers which walls suit it.
          </li>
          <li>A towel or dust sheet to catch drips during a larger wall cleaning job</li>
        </ul>

        <h2>Check the paint before you clean</h2>
        <ul>
          <li>
            <strong>Washable emulsion.</strong> Check the label or ask your painter if you can. A soft, barely damp
            cloth is a good start where the maker allows it. For small marks on washable matte emulsion, test a damp
            magic eraser in an out-of-sight patch first. Matte paint can still show a dull or shiny patch.
          </li>
          <li>
            <strong>Distemper.</strong> Some varieties are washable, but older or chalky distemper can come off when
            wiped. Start with gentle dry dusting. If the cloth picks up paint or powder, stop and leave the sponge
            aside. Use moisture only if you know the paint is washable and the cloth test goes well.
          </li>
          <li>
            <strong>Enamel.</strong> Where the maker allows it, wipe enamel with a soft cloth and an approved cleaner.
            Keep melamine foam off glossy enamel. Fine abrasion can change how the surface catches the light even when
            the mark fades.
          </li>
        </ul>
        <p>
          If you cannot identify the paint, keep to dry dusting until you know how it should be cleaned. For more on
          routine care, see the{" "}
          <a href="https://www.asianpaints.com/content/ap/en/home/blogs/how-to-maintain-painted-walls.html">
            Asian Paints guide to maintaining painted walls
          </a>
          .
        </p>

        <h2>How to clean walls step by step</h2>
        <ol>
          <li>
            <strong>Dust from top to bottom.</strong> Move furniture away and spread a towel near the skirting if you
            are cleaning a large area. Use a dry cloth first so loose dust stays out of the wet wipe. On a wall near
            switches, keep moisture away from electrical fittings.
          </li>
          <li>
            <strong>Test your cleaning method.</strong> Pick a hidden spot on the same wall, such as behind a door. Try
            the same cloth or sponge and pressure you plan to use on the stain. Let it dry and check it in daylight.
            Stop if the finish changes or the cloth picks up the wall colour.
          </li>
          <li>
            <strong>Start with the gentlest option.</strong> Use a barely damp cloth on washable paint. If you need a
            cleaner and the maker allows it, follow the instructions, then remove any residue with a separate cloth
            dampened with clean water. Avoid soaking the wall.
          </li>
          <li>
            <strong>Work on small marks individually.</strong> If the spot test passed on a suitable matte wall, try a
            damp sponge corner with light pressure on a stubborn scuff. Read{" "}
            <Link href="/guides/how-to-use-magic-eraser-sponge">how to use a magic eraser sponge</Link> if you are
            unsure how damp to make it. Wipe away any loose residue.
          </li>
          <li>
            <strong>Let the paint dry and check it.</strong> Look at the mark from a few angles in daylight. If a gentle
            pass makes little difference, stop. More rubbing can make the patch more visible.
          </li>
        </ol>

        <h2>Shoe scuffs, furniture marks and fingerprints</h2>
        <p>
          Grey scuffs often show up near the skirting or behind a chair or sofa. Move the furniture so you can see the
          full mark. Try a soft cloth first. If a scuff remains on suitable washable matte paint, use the spot-tested
          sponge on just the mark and check it after each gentle pass. A scratch or dent may still show after the
          surface mark comes away.
        </p>
        <p>
          For hand marks near doors or switches, work on a small patch with an almost dry cloth and wipe away any
          moisture. Keep clear of gaps around the switch plate. If the plate itself needs a wipe, read our{" "}
          <Link href="/guides/how-to-clean-switch-board">guide to cleaning a switch board safely</Link> first.
        </p>

        <h2>Food and oil splashes on painted kitchen walls</h2>
        <p>
          Blot a fresh splash with a clean cloth before it spreads. For a dried food mark or oily patch near the dining
          table or stove, check whether your washable paint allows a mild cleaner. Put it on a cloth, wipe gently and
          remove any residue with a second barely damp cloth. Dry the area and see what remains.
        </p>
        <p>
          An old greasy mark may stay visible if it has soaked into the paint. Stop if the surface starts to fade or
          turn patchy. For a tiled backsplash, follow the{" "}
          <Link href="/guides/how-to-clean-greasy-kitchen-tiles">steps for greasy kitchen tiles</Link>.
        </p>

        <h2>Crayon, pencil and pen marks</h2>
        <p>
          Crayon leaves wax, and a pencil can leave a line or a groove. If your washable matte paint passes the hidden
          test, try the damp corner of the sponge on a small part of the mark. Ballpoint ink may fade, and permanent
          marker can leave a shadow. See our{" "}
          <Link href="/guides/how-to-remove-crayon-from-walls">guide to crayon, pencil and pen marks</Link> for steps
          for each type.
        </p>

        <h2>Tape and sticker residue</h2>
        <p>
          Lift a loose edge gently and peel the tape back slowly. If paint lifts with it, stop. For a little sticky
          residue on washable paint, test a barely damp cloth and use a paint-safe cleaner only if the maker recommends
          it. Avoid metal blades and strong solvents. If the adhesive holds tight, check with your painter before trying
          to scrape it off.
        </p>

        <h2>Damp patches and fungus on walls</h2>
        <p>
          Look for patches that come back after rain, show up below a bathroom or grow around a window. You may be
          dealing with seepage, a leak or condensation. Skip the sponge. Ventilate the room where you can and get a
          professional to check recurring damp, suspected seepage or widespread mould. Fix the moisture source before
          repainting. See the{" "}
          <a href="https://www.epa.gov/mold/brief-guide-mold-moisture-and-your-home">
            EPA guide to mould and moisture at home
          </a>
          .
        </p>

        <h2>Cleaning several marks on the same wall</h2>
        <p>
          Check which marks need attention before you start on the whole room. Clean loose dust off the wall first and
          tackle only the patches that still show. Fold the cloth so you can turn to a clean part when it picks up
          grime. If a stain smears as you wipe it, pause, switch to a clean cloth and check that you are using a method
          suitable for that type of mark.
        </p>
        <p>
          Use daylight to compare the dry patch with the area around it. Near a window, look from the side as well,
          where changes in sheen are easier to see. If the cleaned spot now stands out because the surrounding wall is
          dusty, try a gentle dry wipe of the nearby area first. On a washable finish, follow the paint maker&apos;s
          instructions if a wider wipe is needed. Check a second wall separately even when it looks like the same
          colour.
        </p>

        <h2>Where not to use it and when to repaint</h2>
        <p>
          Keep the sponge off glossy paint, chalky distemper, peeling paint and damp areas. Stop if the paint colour
          comes off or if the spot looks shinier or duller after drying. If a small dry patch still shows, check whether
          you have matching paint for a touch-up. On an older wall, the new paint may show. For widespread stains or a
          patch that will not blend in, repainting from corner to corner may give a more even finish. Let repaired damp
          areas dry fully before painting.
        </p>
      </>
    ),
    faqs: [
      {
        q: "How do I clean wall stains without removing paint?",
        a: "Check that the paint is washable. Spot-test a barely damp soft cloth on the same wall and let the patch dry. Wipe gently and stop if the cloth picks up paint or the colour or sheen changes.",
      },
      {
        q: "How do I remove shoe scuffs from a painted wall?",
        a: "Start with a soft cloth. If a mark remains on washable matte paint that passes a spot test, rub lightly with the damp corner of a melamine sponge. Wipe the spot and let it dry.",
      },
      {
        q: "Can I clean a distemper wall with water?",
        a: "Some paints are sold as washable distemper. Check the maker's instructions and start with dry dusting. If the paint feels chalky or colour transfers, stop and avoid wet cleaning.",
      },
      {
        q: "How do I get oil stains off a kitchen wall?",
        a: "Blot fresh grease. On washable paint, use a soft cloth and a mild cleaner approved by the paint maker, then wipe away the residue. A stain that has soaked into the paint may need a touch-up.",
      },
      {
        q: "Can I wash off black fungus on a painted wall?",
        a: "Find and fix the moisture source first. Ventilate where possible and ask a professional to check recurring damp, seepage or widespread mould. Skip the magic eraser on damp patches.",
      },
    ],
  },
  {
    slug: "how-to-clean-white-shoes",
    title: "How to Clean White Shoes, From Uppers to Soles",
    metaTitle: "How to Clean White Shoes and Sneakers",
    cardTitle: "Clean white shoes and sneakers",
    cover: {
      src: "/images/uses/guide-white-shoes.webp",
      alt: "White canvas sneakers with scuffed rubber soles beside a white sponge and green cloth",
    },
    description:
      "Clean white shoes by material, from scuffed rubber soles to canvas, mesh and leather uppers. Get tips for washing laces and drying in the shade.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 6,
    answer:
      "Brush off dry dirt, then clean each part of your white shoes according to its material. Use mild soap and a soft brush on suitable canvas or mesh, and a damp magic eraser on scuffs on spot-tested white rubber sole edges. Wash the laces separately and let the shoes air-dry in the shade. Use a leather cleaner for genuine leather and a dry suede brush for suede or nubuck.",
    worksOn: ["Spot-tested white rubber soles and midsole edges", "Suitable smooth synthetic uppers after a spot test"],
    avoidOn: ["Suede and nubuck", "Glossy, painted or printed trim", "Delicate mesh and knit"],
    related: [
      "what-is-a-magic-eraser",
      "is-magic-eraser-safe",
      "how-to-use-magic-eraser-sponge",
      "how-to-remove-stains-from-walls",
    ],
    videos: { heading: "Watch: real white sneakers cleaned with a damp sponge", ids: ["review-2", "review-1"] },
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A soft shoe brush and two clean, light-coloured cloths</li>
          <li>A bowl of cold water and a little mild soap for washable fabric and laces</li>
          <li>A small piece of the {magicSpongeLink} for scuffed white rubber</li>
          <li>Plain white paper to help the shoes hold their shape while drying</li>
          <li>Leather cleaner or a suede brush and suede eraser if your shoes need them</li>
        </ul>
        <p>
          Check the care label or look up the exact pair before you start. A white school shoe might have a canvas upper
          with a rubber toe, while a white trainer can have mesh, imitation leather and a painted midsole on the same
          shoe. Treat each part separately and follow the maker&apos;s directions for the pair. See the{" "}
          <a href="https://www.nike.com/gb/a/how-to-clean-shoes/">Nike guide to hand-cleaning shoes by material</a>.
        </p>

        <h2>How to clean white sneakers by hand</h2>
        <ol>
          <li>
            <strong>Take out the laces and brush away dry dirt.</strong> Loosen the laces so you can reach the tongue
            and the fabric around the eyelets. If you picked up mud in the monsoon, let the surface mud dry before
            brushing it off. Clear grit from the tread with a separate brush or clean the brush before touching the
            upper.
          </li>
          <li>
            <strong>Check the material and test a hidden spot.</strong> Try your chosen cleaner or tool on a discreet
            patch of the same material. Wipe the patch and let it dry so you can see if the colour, texture or shine
            changes. A successful test on the sole tells you only about that part of the shoe.
          </li>
          <li>
            <strong>Clean the upper with the method below.</strong> Work on small areas and use just enough moisture to
            clean the surface. Wipe soap away with a clean damp cloth before it dries, then blot excess moisture. Change
            to a clean part of the cloth whenever it picks up dirt.
          </li>
          <li>
            <strong>Clean the sole edges separately.</strong> Start with a soft damp cloth. For a scuff left on plain
            white rubber, use a damp, well-squeezed melamine sponge after a spot test. Keep the damp foam below the seam
            between the upper and the sole.
          </li>
          <li>
            <strong>Dry the shoes and laces in the shade.</strong> Wipe off excess moisture and loosely stuff the shoes
            with plain white paper. Open up the tongues so air can reach the inside. Put the laces back when everything
            is dry, including the fabric under the tongue.
          </li>
        </ol>

        <h2>How to clean white shoe soles and midsole edges</h2>
        <p>
          The midsole edge is the band you see from the side, between the upper and the part that touches the ground.
          Try a magic eraser on a black or grey scuff on a plain white rubber edge. Dip the foam in clean water, then
          squeeze until it stops dripping. Use a corner to follow the mark with light pressure. Wipe with a cloth to
          pick up the dirt and any bits of foam, then check the rubber before doing any more.
        </p>
        <p>
          Treat painted midsoles, shiny trim and printed lettering according to the maker&apos;s care instructions. For
          dirt wedged in a patterned tread, use a soft brush and wipe the dirt away. If the dry rubber has yellowed
          through the material or there is a worn patch, leave it alone. More rubbing can wear the edge further. See the{" "}
          <Link href="/white-shoe-cleaner-sponge">white shoe cleaner sponge</Link> page for more on cleaning rubber.
        </p>

        <h2>How to clean the upper by material</h2>
        <h3>Canvas</h3>
        <p>
          Use a soft brush with a little mild soap in cold water. Brush gently across the fabric, paying attention to
          the toe and the seams where dust settles. Wipe with a damp cloth and air-dry in the shade. If you try a magic
          eraser on a small mark, use very light pressure after testing a hidden spot. The foam can roughen the fibres.
          If the weave starts to look fuzzy, stop and stick with the cloth.
        </p>
        <h3>Synthetic and leather-look uppers</h3>
        <p>
          Wipe smooth synthetic panels with a soft cloth, using a little water if the care instructions allow it. If a
          scuff remains, test a barely damp piece of melamine foam on a hidden patch of the same finish. Use very light
          pressure and keep clear of printed logos and glossy coatings. Let the patch dry before checking it.
        </p>
        <h3>Genuine leather</h3>
        <p>
          Use a leather cleaner suitable for the shoe&apos;s finish and test it in a discreet place first. Apply it with
          a soft cloth as directed. Avoid soaking the leather or letting water collect in the seams. Keep the melamine
          sponge off the upper, especially if the leather is glossy or has a delicate finish.
        </p>
        <h3>Mesh and knit</h3>
        <p>
          Use a soft brush with a little mild soap and water if the maker allows it. Work gently with the weave and blot
          away soap with a damp cloth. Keep abrasive sponges off the threads. On mixed-material trainers, use the soft
          brush for the fabric and reserve the melamine foam for the suitable rubber edge.
        </p>
        <h3>Suede and nubuck</h3>
        <p>
          Let the material dry, then lift dust with a brush made for suede or nubuck. Use a suede eraser on a small mark
          if the maker recommends one. Keep the magic eraser away from these materials and avoid soaking them in water.
          Check the heel and toe for small suede panels before cleaning the rest of the shoe.
        </p>

        <h2>Wash the laces and dry the shoes</h2>
        <p>
          Hand-wash ordinary washable laces separately in mild soapy water, rinse them and hang them in the shade. Keep
          the shoes away from harsh direct sun and heaters to help avoid yellowing and heat damage. Change the paper if
          it becomes damp, and leave the pair out of the shoe cupboard until it is dry. Follow the shoe maker&apos;s
          instructions before using a washing machine. See the{" "}
          <a href="https://www.vans.com/en-us/news/how-to-clean-vans-shoes">Vans guide to cleaning and drying shoes</a>.
        </p>

        <p>
          If a white lace looks grey only where it crosses the eyelets, work a little soapy water into those spots with
          your fingers before rinsing. While the laces are out, wipe dust from the tongue with the method suited to its
          material. Use a clean cloth to blot around the toe and heel, where damp fabric can take longer to dry. On a
          humid day, pick a shaded spot with airflow. Check inside the toes with your fingers before wearing the pair
          again. If the shoes have removable insoles, take them out to air separately if the maker allows it. Put them
          back only when both the shoes and insoles feel dry.
        </p>

        <h2>Where not to use the sponge and when to stop</h2>
        <p>
          Skip the sponge on suede, nubuck, glossy panels and coloured details that might lose their finish. Stop if the
          sponge picks up colour, the surface dulls or fibres begin to lift. If a dark line remains on the dry shoe,
          look closely before rubbing again. A cut or scrape in the material will still be there after the surface dirt
          is gone.
        </p>
      </>
    ),
    faqs: [
      {
        q: "White shoes kaise saaf kare?",
        a: "Brush off dust first. Hand-clean washable canvas or mesh with mild soap and a soft brush. Use a well-squeezed magic eraser on spot-tested white rubber edges, then let the shoes dry in the shade.",
      },
      {
        q: "How do I clean the white sole of my shoes?",
        a: "Brush away grit and wipe with a soft damp cloth. For scuffs on plain white rubber, spot-test a damp magic eraser and rub lightly. Wipe off the residue and keep the foam away from the fabric and painted trim.",
      },
      {
        q: "Can I wash white sneakers in the washing machine?",
        a: "Only if the shoe maker specifically allows it for your pair. Follow its cycle and drying instructions. Otherwise, hand-clean each material and wash the laces separately.",
      },
      {
        q: "Can I use a magic eraser on white leather shoes?",
        a: "Use a suitable leather cleaner on genuine leather. A small piece of damp melamine foam can help with a scuff on some smooth synthetic uppers, after a spot test. Skip glossy or printed areas.",
      },
      {
        q: "How do I dry white shoes without yellowing them?",
        a: "Wipe off soap and blot excess water. Loosely stuff the shoes with plain white paper and let them air-dry in a ventilated spot away from harsh sun and heaters.",
      },
    ],
  },
  {
    slug: "how-to-remove-hard-water-stains",
    title: "How to Remove Hard Water Stains from Tiles, Taps and Glass",
    metaTitle: "How to Remove Hard Water Stains",
    cardTitle: "Remove hard water stains",
    cover: {
      src: "/images/uses/guide-hard-water-stains.webp",
      alt: "White water marks on sage bathroom tiles above a basin with a white sponge and green cloth",
    },
    description:
      "Remove hard water stains from tiles, taps, shower glass and buckets. Learn when to use a damp sponge, when to descale and what to avoid.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 6,
    answer:
      "Wipe the surface with a soft cloth and check what remains once it dries. A damp magic eraser may lift light hard water film from spot-tested matte ceramic tiles and suitable plastic buckets. For a rough, chalky deposit, use a descaler approved for the surface or white vinegar if the maker allows it. Rinse and dry. Keep the sponge off polished chrome and coated glass, and keep acids off marble.",
    worksOn: [
      "Light film on spot-tested matte ceramic tiles",
      "Light marks on suitable matte plastic buckets and mugs",
    ],
    avoidOn: ["Polished chrome or glossy tiles", "Coated shower glass", "Marble and polished stone"],
    related: [
      "how-to-clean-bathroom-tiles",
      "magic-eraser-on-glass",
      "how-to-clean-stainless-steel-sink",
      "how-to-use-magic-eraser-sponge",
    ],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>Soft microfibre cloths and clean water for wiping, rinsing and drying</li>
          <li>A small piece of the {melamineSpongeLink} for a light film on a suitable surface</li>
          <li>A surface-approved descaler or plain white vinegar where the maker allows it</li>
          <li>A non-abrasive glass cleaner approved for your shower panel</li>
          <li>A squeegee and any gloves recommended on the cleaner label</li>
        </ul>
        <p>
          Open a window or run the exhaust fan when using a descaler. Follow the label for dilution, contact time,
          ventilation and rinsing. Never mix bleach with vinegar, acidic descaler or other cleaners. Bleach and acid can
          release dangerous fumes. If another product is already on the surface, rinse it away thoroughly before
          changing cleaners. See the{" "}
          <a href="https://www.cdc.gov/hygiene/about/cleaning-and-disinfecting-with-bleach.html">
            CDC guidance on using bleach safely
          </a>
          .
        </p>

        <h2>Is it hard water scale or soap scum?</h2>
        <p>
          A borewell supply or municipal tap water can leave a pale ring around a bucket or drip marks below a tap.
          Hardness comes mainly from dissolved calcium and magnesium. When water dries on a surface, minerals can stay
          behind as spots or a chalky crust called scale. Soap scum forms when soap reacts with minerals in hard water.
          It can look cloudy and collect around the soap dish or where soapy water splashes. The{" "}
          <a href="https://www.usgs.gov/water-science-school/science/hardness-water">
            U.S. Geological Survey explanation of water hardness
          </a>{" "}
          covers both kinds of deposit.
        </p>
        <p>
          Look at the surface when it is dry. A faint haze may come away with a damp cloth. A rough white ring that
          follows the waterline in your bath mug is more likely to be built-up scale. In a shower both films can sit on
          the same tile. Start by washing away any soapy residue with a mild cleaner suitable for the surface, rinse it
          off and let the surface dry. Then judge the mark that remains.
        </p>

        <h2>How to remove hard water stains from tiles</h2>
        <ol>
          <li>
            <strong>Check the tile, grout and nearby fittings.</strong> Read the care instructions or ask the supplier
            if you cannot identify the finish. A cleaner that suits the tile may still damage the grout sealer or the
            metal trim. If you are unsure about compatibility, start with a soft cloth and a cleaner the maker approves.
          </li>
          <li>
            <strong>Try a gentle wipe for fresh marks.</strong> Wipe with a soft damp cloth. If a thin film stays on
            suitable matte ceramic, test a small piece of damp melamine foam on a hidden patch. Squeeze it until it
            stops dripping, rub lightly and wipe the patch. Let it dry and check the finish before working on the mark.
          </li>
          <li>
            <strong>Use a compatible cleaner for heavier scale.</strong> Stop rubbing once you reach a rough deposit.
            Choose a descaler approved for the tile and the grout, or use plain white vinegar only if the surface maker
            allows it. Apply and leave it on for the time specified in the cleaner label or the surface care directions.
            Keep it off nearby finishes unless it is approved for them too.
          </li>
          <li>
            <strong>Rinse, dry and check.</strong> Wipe off the loosened deposit, rinse thoroughly and dry with a soft
            cloth or squeegee. Let the area dry completely before deciding whether any scale remains. Stop if you see a
            change in colour, sheen or texture. Keep people off a wet tiled floor until it is dry.
          </li>
        </ol>
        <p>
          For cleaning the rest of the shower or the lines between the tiles, follow our{" "}
          <Link href="/guides/how-to-clean-bathroom-tiles">bathroom tiles and grout guide</Link>.
        </p>

        <p>
          If one tile has heavy scale and the others only have a haze, deal with the thick patch on its own. Apply an
          approved cleaner as directed and work in a small area so you can control where it goes. Pay attention to where
          the liquid will run when you rinse, especially if the splashback sits above a stone ledge or there is a metal
          strip at the bottom. If you cannot keep the cleaner off an incompatible finish, use a method approved for all
          the surfaces it can reach.
        </p>

        <h2>Choose a method for taps, glass and buckets</h2>
        <h3>Chrome taps</h3>
        <p>
          Start with a soft cloth dampened with water. If the tap maker allows diluted white vinegar, dampen a soft
          cloth with it, wipe the spot briefly, then rinse well and dry. Follow the directions for your particular
          finish, especially around the base where liquid can collect. Never use a magic eraser or abrasive pad on
          polished chrome. See{" "}
          <a href="https://solutions.moen.com/Article_Library/Faucet_Finish_Care_and_Cleaning">
            Moen&apos;s faucet finish care guidance
          </a>
          .
        </p>
        <h3>Glass shower panels</h3>
        <p>
          Start with a clean, soft cloth and a non-abrasive cleaner suited to your glass. If the panel has a coating,
          follow the coating maker&apos;s care directions and keep abrasives off the glass. When the glass type is
          unknown, check before trying a descaler. Rinse as directed and dry the panel so you can see which marks are
          left. See{" "}
          <a href="https://assist.kohler.com/en/shower-doors/Shower-Door-CleanCoat-Glass-Treatment">
            Kohler&apos;s care advice for coated shower glass
          </a>
          .
        </p>
        <h3>Plastic bath buckets and mugs</h3>
        <p>
          Wash with mild soap, rinse and check the waterline. A damp sponge may help with a thin film on a plain matte
          plastic bucket or bath mug after a spot test. Keep the foam off printed designs. For a thick ring, use a
          descaler only if it is suitable for that plastic, then rinse thoroughly and leave the item to dry.
        </p>

        <p>
          A waterline ring can be easier to see once the plastic is dry. On a coloured bucket, check for a pale patch
          where you tested the sponge before using it on the rest of the ring. If the surface changes, switch to the
          cleaning method the bucket maker recommends. Check the flat bottom separately if water tends to pool there
          when you put the bucket away.
        </p>

        <h2>Where to stop and how to prevent new marks</h2>
        <p>
          Keep vinegar and acidic descalers off marble and other natural stone. Use a stone-safe cleaner instead. If the
          area has sealed grout, check which products the sealer maker allows before trying an acid. On any surface,
          stop if the finish dulls, colour comes off or the material starts to feel rougher. See the{" "}
          <a href="https://www.cleaninginstitute.org/cleaning-tips/clean-home/ask-aci/ask-aci-cleaning-vinegar">
            American Cleaning Institute&apos;s advice on cleaning with vinegar
          </a>
          .
        </p>
        <p>
          After bathing, squeegee the glass and tiles around the shower and wipe taps dry with a soft cloth. Empty
          buckets and bath mugs after use and let them drain. Dry the ledge around the basin as well, especially at the
          base of the tap. Removing the droplets gives the minerals less chance to settle there again.
        </p>
        <p>
          If white spots keep coming back around one tap, wipe it dry and see where the next drop comes from. A tap that
          drips after use can keep leaving a mark in the same place. Fixing the drip can save you from cleaning the same
          patch over and over. For glass, make a pass with the squeegee from top to bottom and wipe the lower edge where
          the last drops gather.
        </p>
      </>
    ),
    faqs: [
      {
        q: "How do I remove white hard water stains from bathroom tiles?",
        a: "Start with a soft damp cloth. Try a damp magic eraser on a light film on spot-tested matte ceramic. For a chalky crust, choose a descaler approved for both the tile and grout, then rinse thoroughly and dry.",
      },
      {
        q: "Can vinegar remove hard water stains from taps?",
        a: "Diluted white vinegar can help if the tap maker allows it for your finish. Wipe briefly with a soft cloth, rinse well and dry. Keep abrasive pads and melamine foam off polished chrome.",
      },
      {
        q: "How do I get hard water marks off shower glass?",
        a: "Use a soft cloth and a cleaner approved for your type of glass. Follow the maker's instructions for coated glass, avoid abrasive sponges and dry the panel after cleaning.",
      },
      {
        q: "Is soap scum the same as limescale?",
        a: "Limescale is a mineral deposit. Soap scum forms when soap reacts with minerals in hard water. The two can overlap, so rinse away soap residue before dealing with the deposit underneath.",
      },
      {
        q: "Can I use vinegar on hard water stains on marble?",
        a: "Keep vinegar and other acidic cleaners off marble. They can dull or etch the stone. Use a cleaner approved for your stone and ask the supplier about stubborn marks.",
      },
    ],
  },
  {
    slug: "what-is-a-magic-eraser",
    title: "What Is a Magic Eraser and How Does It Work?",
    metaTitle: "What Is a Magic Eraser? How Melamine Works",
    cardTitle: "What is a magic eraser?",
    cover: {
      src: "/images/uses/guide-magic-eraser.webp",
      alt: "White melamine sponge and a cut piece beside a bowl of water and a folded green cloth",
    },
    description:
      "Find out how a melamine sponge lifts scuffs with water, where to use it, which finishes it can scratch and how to handle worn foam.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 6,
    answer:
      "A magic eraser is a cleaning sponge made from melamine foam. Its fine, hard strands lift some surface marks through gentle abrasion when you rub with a damp piece. Try it on scuffs on suitable rubber, matte plastic or washable matte paint after a spot test. Keep it off skin, glossy or polished finishes, screens and non-stick cookware.",
    worksOn: [
      "Scuffs on spot-tested white rubber",
      "Marks on suitable matte plastic",
      "Washable matte paint after a spot test",
    ],
    avoidOn: ["Skin and face", "Glossy or polished finishes", "Non-stick cookware", "Screens and spectacles"],
    related: [
      "is-magic-eraser-safe",
      "how-long-does-a-magic-eraser-last",
      "how-to-clean-fridge",
      "magic-eraser-vs-scrub-sponge",
      "how-to-use-magic-eraser-sponge",
    ],
    body: () => (
      <>
        <h2>What is a melamine sponge made of?</h2>
        <p>
          Melamine foam is made from a resin that forms a web of very fine, hard strands. The tiny pockets in the web
          connect to each other, which is what open-cell foam means. The strands are stiff on their own, but the whole
          block feels light and can flex in your hand. The same family of foam is also used for acoustic insulation. For
          an example of both applications, see the{" "}
          <a href="https://plastics-rubber.basf.com/northamerica/en/performance_polymers/products/basotect">
            BASF page on its Basotect melamine resin foam
          </a>
          .
        </p>

        <h2>How does a magic eraser work with water?</h2>
        <p>
          As the strands move across a mark, they act a little like very fine sandpaper. That rubbing action is called
          micro-abrasion. It can loosen material sitting on the surface, such as a grey rubber scuff on a shoe sole.
          Water wets the foam and helps you wipe or rinse away the loosened dirt. For plain melamine foam such as the
          Hello Tidy sponge, clean water is enough. The strands do the rubbing even when you can barely feel it.
        </p>
        <p>
          The same rubbing can also wear the surface underneath the mark. This is especially easy to see when a shiny
          patch turns dull or a coloured finish transfers to the sponge. Start with the gentlest tool that might do the
          job. For dust on a plastic chair or loose dirt on a shoe, that may be a soft cloth or brush. Save the foam for
          a small mark that remains on a suitable surface.
        </p>
        <p>
          A scuff is sometimes material that has rubbed off onto another surface. Think of a dark shoe mark just above
          the skirting. If the paint is washable and matte, a spot test can tell you whether to try the foam. A nick
          where paint has already chipped away needs a touch-up. Look at the mark in daylight first. If the paint is
          missing or the plastic is gouged, further rubbing can make the worn area larger.
        </p>

        <h2>What you need</h2>
        <ul>
          <li>A plain melamine foam sponge, such as the {productLink}</li>
          <li>A bowl of clean water and a soft cloth for wiping the cleaned area</li>
          <li>Scissors if you want to cut a small piece for a corner or a thin line</li>
        </ul>

        <h2>How to use a magic sponge on a small mark</h2>
        <ol>
          <li>
            <strong>Check the surface.</strong> Read the care instructions if you have them. Choose a hidden spot on the
            same material and finish. A test on the back of a chair only helps if the plastic and its finish match the
            part you plan to clean.
          </li>
          <li>
            <strong>Wet, squeeze and test.</strong> Dip the foam in clean water. Squeeze out the excess without
            twisting, then rub the test spot lightly. Wipe it and wait for it to dry so you can check the colour,
            texture and sheen in good light.
          </li>
          <li>
            <strong>Work on the mark and wipe.</strong> If the test patch looks fine, use a damp corner on the mark
            itself. Pick up dirt and any foam bits with a clean cloth. Check the surface before going over it again.
            Rinse the piece and squeeze it out before reusing it.
          </li>
        </ol>

        <h2>Magic eraser uses around the home</h2>
        <p>
          Use this table to choose a starting point for the mark you have. Follow the surface guide first if you are
          dealing with painted walls, electrical fittings or a mix of materials on one item.
        </p>
        <table className="my-4 w-full table-fixed border-collapse text-left text-sm sm:text-base">
          <thead className="bg-brand-soft">
            <tr>
              <th scope="col" className="w-1/3 p-3">
                Surface
              </th>
              <th scope="col" className="p-3">
                What to try and where to read more
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            <tr>
              <th scope="row" className="p-3 align-top">
                Washable matte walls
              </th>
              <td className="p-3">
                Spot-test for crayon or scuffs. See{" "}
                <Link href="/guides/how-to-remove-stains-from-walls">wall stains</Link>,{" "}
                <Link href="/guides/how-to-remove-crayon-from-walls">crayon and pen marks</Link> and the{" "}
                <Link href="/magic-eraser-for-walls">magic eraser for walls</Link> page.
              </td>
            </tr>
            <tr>
              <th scope="row" className="p-3 align-top">
                Switch boards
              </th>
              <td className="p-3">
                Read <Link href="/guides/how-to-clean-switch-board">how to clean a switch board safely</Link> before
                trying a damp sponge. Switch off power first and keep all openings dry.
              </td>
            </tr>
            <tr>
              <th scope="row" className="p-3 align-top">
                Matte tiles
              </th>
              <td className="p-3">
                Try a spot-tested patch of light soap film. See{" "}
                <Link href="/guides/how-to-clean-bathroom-tiles">bathroom tiles and grout</Link>,{" "}
                <Link href="/guides/how-to-remove-hard-water-stains">hard water stains</Link>.
              </td>
            </tr>
            <tr>
              <th scope="row" className="p-3 align-top">
                Glazed kitchen tiles
              </th>
              <td className="p-3">
                Wash off the oily film first. See{" "}
                <Link href="/guides/how-to-clean-greasy-kitchen-tiles">how to clean greasy kitchen tiles</Link> and{" "}
                <Link href="/guides/magic-eraser-vs-scrub-sponge">which sponge or cloth to choose</Link>.
              </td>
            </tr>
            <tr>
              <th scope="row" className="p-3 align-top">
                Matte white plastic fridge handles
              </th>
              <td className="p-3">
                Spot-test for grey hand marks if the maker allows it. See{" "}
                <Link href="/guides/how-to-clean-fridge">how to clean a fridge</Link> for the interior and other door
                finishes.
              </td>
            </tr>
            <tr>
              <th scope="row" className="p-3 align-top">
                White rubber shoe edges
              </th>
              <td className="p-3">
                Use a damp corner for scuffs after testing. See{" "}
                <Link href="/guides/how-to-clean-white-shoes">how to clean white shoes</Link> and the{" "}
                <Link href="/white-shoe-cleaner-sponge">white shoe cleaner sponge</Link> page.
              </td>
            </tr>
            <tr>
              <th scope="row" className="p-3 align-top">
                Matte plastic furniture
              </th>
              <td className="p-3">
                Try a small mark on a spot-tested plastic chair or table. See the{" "}
                <Link href="/guides/how-to-use-magic-eraser-sponge">guide to using a magic eraser sponge</Link> and{" "}
                <Link href="/guides/is-magic-eraser-safe">which surfaces to avoid</Link>. Save the rest of the block by{" "}
                <Link href="/guides/how-long-does-a-magic-eraser-last">cutting and reusing a small piece</Link>.
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          Give dirt that covers a large area a regular clean first. For example, wipe dust off the seat and arms of a
          plastic balcony chair with a soft cloth and a cleaner the maker allows. If a dark scuff remains on a
          spot-tested matte part of the chair, use the corner of the foam just there. Wipe and check the spot as you go.
          This helps you keep the sponge away from glossy trim on an otherwise matte item.
        </p>

        <h2>Where not to use a magic eraser and when to stop</h2>
        <p>
          Keep the foam off car paint, glossy paint and polished finishes such as wood, lacquer, high-gloss steel and
          shiny chrome. Use the recommended cloth or cleaner for phone, TV and laptop screens or spectacles. Wash
          non-stick pans and ordinary dishes with a suitable dish sponge. If a hidden test patch looks duller, lighter
          or rougher when dry, choose another tool. Stop if colour transfers to the foam.
        </p>
        <p>
          Never use a melamine sponge on your skin or face. Store full sponges and cut pieces out of reach of children
          and pets, and follow the pack directions. For a surface that touches food, use the sponge only if the surface
          and sponge makers allow it, and rinse thoroughly with clean water afterwards. Use the sponge with clean water
          and keep it away from bleach, strong cleaners and chemical mixtures.
        </p>

        <h2>Is it the same as Mr. Clean Magic Eraser?</h2>
        <p>
          Magic Eraser is a Procter &amp; Gamble brand name under Mr. Clean. People also use the words to refer to
          melamine cleaning sponges generally. Mr. Clean Magic Erasers and the Hello Tidy sponge both use melamine foam.
          Hello Tidy is independent of Procter &amp; Gamble. Follow the directions on the pack you buy. See{" "}
          <a href="https://www.mrclean.com/en-us/shop-products/magic-erasers/magic-eraser-sponge-whole-home-classic">
            Mr. Clean&apos;s Magic Eraser product page
          </a>
          .
        </p>

        <h2>What happens to the sponge as it wears?</h2>
        <p>
          The foam gradually wears into tiny particles as it cleans. Use only what you need and cut a small piece for a
          small job. Pick up loose bits with a cloth and put worn pieces in the dry waste, following your local
          collection rules. The{" "}
          <a href="https://www.acs.org/pressroom/presspacs/2024/june/melamine-sponges-shed-microplastics-when-scrubbed.html">
            American Chemical Society summary of research on melamine sponge wear
          </a>{" "}
          explains how the particles form.
        </p>
        <p>
          Keep the unused part dry in a place where children and pets cannot get to it. If the cut piece is still in
          good shape after cleaning, rinse off the dirt, squeeze out the water and let it dry before putting it away.
          When it starts breaking apart as you work, collect the bits with your wiping cloth and discard the worn piece.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Is a magic eraser just melamine foam?",
        a: "A plain magic eraser, such as the Hello Tidy sponge, is made of melamine foam. Check the pack for the material and use directions for the sponge you have.",
      },
      {
        q: "Why does a magic eraser work with just water?",
        a: "The foam's fine strands do the rubbing. Water wets the foam and helps you wipe away the loosened dirt. Squeeze the sponge well and use a light touch.",
      },
      {
        q: "Is a magic eraser toxic?",
        a: "Melamine cleaning foam is meant for suitable surfaces. Keep it away from skin and mouths, store it out of reach of children and pets, and follow the pack directions.",
      },
      {
        q: "Can a magic eraser scratch?",
        a: "Yes. The foam can scratch or dull sensitive finishes. Avoid glossy and polished surfaces, screens and non-stick coatings. On a suitable surface, test a hidden spot and check it once dry.",
      },
      {
        q: "Magic eraser vs normal sponge: which should I use?",
        a: "Choose an ordinary soft sponge for everyday washing or wiping up spills. A melamine sponge is useful for particular marks, such as scuffs on spot-tested white rubber. Use a dish sponge for utensils.",
      },
      {
        q: "Where can I buy a magic eraser in India?",
        a: "You can order the Hello Tidy melamine cleaning sponge from our online store in India. The product page linked in this guide shows the pack options and availability.",
      },
    ],
  },
  {
    slug: "magic-eraser-vs-scrub-sponge",
    title: "Magic Eraser vs Scrub Sponge for Everyday Cleaning",
    metaTitle: "Magic Eraser vs Scrub Sponge: Which to Use When",
    cardTitle: "Magic eraser vs scrub sponge",
    cover: {
      src: "/images/uses/guide-scrub-sponge.webp",
      alt: "White melamine sponge, green kitchen scrub sponge, soft brush, metal scourer and cloth on a kitchen counter",
    },
    description:
      "Magic eraser or kitchen scrub sponge? See which one to use on dishes, tiles, steel and wall marks, what each can scratch, and when a cloth is better.",
    published: "2026-12-12",
    updated: "2026-12-23",
    readMinutes: 6,
    answer:
      "Use a damp magic eraser for small scuffs and marks on suitable hard, washable surfaces. Use a kitchen scrub sponge with dish soap for utensils and greasy pans, with the soft side on finishes that scratch. Use microfibre for dust and glass, a soft brush for grout, and steel wool only on bare metal the maker approves.",
    worksOn: ["Scuffs on spot-tested white rubber", "Marks on suitable matte plastic", "Small spots on suitable tiles"],
    avoidOn: ["Dishes and cookware", "Glossy paint and polished finishes", "Screens and spectacles"],
    related: ["how-to-clean-greasy-kitchen-tiles", "how-to-clean-stainless-steel-sink", "is-magic-eraser-safe"],
    body: () => (
      <>
        <p>Hello Tidy sells magic eraser sponges.</p>

        <h2>What you need</h2>
        <ul>
          <li>A soft microfibre cloth, clean water and a dry cloth for checking the finish</li>
          <li>Dish soap and a kitchen sponge suited to your cookware for washing up</li>
          <li>A small soft nylon brush for grout that is in good condition</li>
          <li>A piece of the {melamineSpongeLink} for stubborn marks on a suitable surface</li>
        </ul>
        <p>
          Think of the washing up after dinner. There might be oily steel plates in the sink, a streak on the glass
          window and a black mark on a plastic chair. The quickest way to choose a cleaning sponge or cloth is to look
          at the finish and see whether you are dealing with loose dirt, a greasy film or a single scuff.
        </p>

        <h2>Compare five common cleaning tools</h2>
        <div
          className="my-5 overflow-x-auto rounded-2xl border border-line"
          role="region"
          aria-label="Cleaning tool comparison"
          tabIndex={0}
        >
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-brand-soft [&_th]:p-3">
              <tr>
                <th scope="col">Tool</th>
                <th scope="col">Best for</th>
                <th scope="col">Avoid on</th>
                <th scope="col">Needs soap?</th>
                <th scope="col">Lasts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line [&_td]:p-3 [&_th]:p-3 [&_tr]:align-top">
              <tr>
                <th scope="row">Melamine magic eraser</th>
                <td>Small marks on suitable washable surfaces</td>
                <td>Cookware, skin, gloss and polish</td>
                <td>Clean water is usually enough</td>
                <td>The foam wears down with use</td>
              </tr>
              <tr>
                <th scope="row">Kitchen scrub sponge</th>
                <td>Washing up with the side suited to the utensil</td>
                <td>Keep the green scourer off non-stick and delicate finishes</td>
                <td>Use dish soap for washing up</td>
                <td>Replace when worn or hard to rinse clean</td>
              </tr>
              <tr>
                <th scope="row">Steel wool</th>
                <td>Stubborn deposits on bare metal that allows it</td>
                <td>Non-stick, polished metal, tile glaze and glass</td>
                <td>Follow the tool and surface directions</td>
                <td>Replace when rusty or breaking apart</td>
              </tr>
              <tr>
                <th scope="row">Microfibre cloth</th>
                <td>Dusting, wiping and cleaning suitable glass</td>
                <td>Delicate finishes if the cloth has picked up grit</td>
                <td>Dry for dust, with suitable cleaner if needed for grease</td>
                <td>Wash and reuse while clean and in good condition</td>
              </tr>
              <tr>
                <th scope="row">Soft brush</th>
                <td>Sound grout lines, grooves and corners</td>
                <td>Loose grout and finishes the bristles could mark</td>
                <td>Use a surface-safe cleaner as needed</td>
                <td>Reuse until the bristles wear or lose their shape</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          A common kitchen scrub sponge has a soft foam side and a rough green scourer. Check its label before using
          either side on a delicate utensil. A white melamine sponge feels soft in the hand, but its fine structure can
          abrade a finish. See the{" "}
          <a href="https://www.cleaninginstitute.org/cleaning-tips/clean-home/ask-aci/ask-aci-melamine-foam">
            American Cleaning Institute&apos;s guide to melamine foam
          </a>
          .
        </p>

        <h2>How to choose a cleaning sponge or cloth</h2>
        <ol>
          <li>
            <strong>Start with the surface.</strong> For a non-stick tawa, follow its care instructions and use a soft
            dish sponge marked suitable for the coating. Keep the rough green pad and steel wool for jobs the maker
            allows. Even a steel utensil may have a polished finish you want to keep.
          </li>
          <li>
            <strong>Lift loose dirt first.</strong> A clean microfibre cloth is useful for dust on shelves and
            fingerprints on suitable window glass. Fold the cloth so you can switch to a clean face when one side picks
            up grit. Follow the glass maker&apos;s care instructions, especially if the glass has a coating.
          </li>
          <li>
            <strong>Wash the grease away.</strong> Dish soap and a suitable kitchen sponge are the tools for washing
            greasy utensils. On wall tiles, start with a soft cloth and a cleaner the tile maker allows. Move to a soft
            nylon brush for sound grout if residue is sitting in the joints.
          </li>
          <li>
            <strong>Spot-test before tackling a single mark.</strong> Dampen a small piece of melamine foam in clean
            water and squeeze it well. Lightly rub a hidden patch of the same finish, wipe and let it dry. If the
            colour, texture and sheen look the same, use a gentle pass on the mark and check again.
          </li>
        </ol>
        <p>
          A black scuff on a white rubber sole is a good example of a small job for melamine foam. Read{" "}
          <Link href="/guides/how-to-clean-white-shoes">how to clean white shoes by material</Link> before working near
          the upper. If you are buying a sponge mainly to wash lunch boxes and kadhais, pick a dish sponge suited to
          those surfaces.
        </p>

        <h2>What to reach for around the house</h2>
        <h3>For stuck food on a kadhai or tawa</h3>
        <p>
          Check the cookware instructions for soaking. If they allow it, let warm soapy water soften stuck food before
          washing with the soft side of a suitable kitchen sponge. For seasoned cookware, follow the maker&apos;s
          cleaning and drying directions. Pick up steel wool only if the instructions for that exact utensil allow it.
          The base and the cooking surface can have different finishes, so check both if you are cleaning the whole pan.
        </p>
        <h3>For a balcony chair with dust and scuffs</h3>
        <p>
          Use a soft cloth to get the dust off the seat and legs. Wipe the chair with a cleaner suited to the material
          if it still looks grimy. Look at what remains when the chair is dry. A narrow black mark on suitable matte
          plastic may be a job for a damp corner of melamine foam after a hidden test. If the chair still looks dirty
          all over, go back to the cloth and clean it in sections.
        </p>
        <h3>For a cloudy patch on a bathroom wall</h3>
        <p>
          Begin with a cloth and a cleaner made for the tiles. If the tile faces look clear once they dry but the joints
          still look dirty, work the soft brush along sound grout with a suitable cleaner. If what remains is a chalky
          rim where splashes dry, check the{" "}
          <Link href="/guides/how-to-remove-hard-water-stains">hard water stains guide</Link> before choosing another
          tool or cleaner.
        </p>
        <p>
          The name Magic Eraser is also used by Procter &amp; Gamble for products sold under its Mr. Clean brand. See
          the{" "}
          <a href="https://www.mrclean.com/en-us/shop-products/magic-erasers/magic-eraser-sponge-whole-home-classic">
            official Mr. Clean Magic Eraser page
          </a>{" "}
          for the use directions for that sponge.
        </p>

        <h2>Which tool works on kitchen tiles and grout?</h2>
        <p>
          For a wide patch of sticky oil behind the hob, use a soft cloth and a tile-safe cleaner. A soft brush gets
          into the grout line without forcing you to scrub the entire tile face. If a small mark is still there once the
          film is gone, a damp white sponge may help on a suitable spot-tested tile. Keep abrasives off glossy
          decorative tiles. See the steps for{" "}
          <Link href="/guides/how-to-clean-greasy-kitchen-tiles">cleaning greasy kitchen tiles</Link>.
        </p>

        <h2>When to stop and switch tools</h2>
        <p>
          Stop if the test patch loses its shine, looks lighter, feels rough, or leaves colour on your cloth or sponge.
          Keep coated glass, glossy cupboards and polished fittings to the cleaner and cloth their makers recommend.
          Choose a soft brush for a narrow grout line and a cloth for the broad tile face. A stubborn mark can call for
          a different cleaner or a touch-up. Pressing harder can leave a bigger patch to deal with.
        </p>
        <p>
          After cleaning, rinse reusable tools as directed and let them dry. A melamine sponge wears away a little as
          you use it. Cut off only what you need for a small mark and collect loose bits with your cloth. Keep your
          washing-up sponge separate from the tools you use on shoes, floors or bathroom tiles. Rinse grit off the brush
          before you use it on another surface.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Is a magic eraser better than a scrub sponge?",
        a: "For a scuff on a suitable spot-tested hard surface, try a damp magic eraser. For everyday washing up, use a kitchen scrub sponge with dish soap and choose the side that suits the utensil.",
      },
      {
        q: "Can I use a magic eraser on utensils?",
        a: "Use a suitable dish sponge for utensils and other food-contact cookware. Keep melamine foam away from non-stick pans and follow the cookware maker's care instructions.",
      },
      {
        q: "Is Hello Tidy the same as Mr. Clean Magic Eraser?",
        a: "Hello Tidy and Mr. Clean are separate brands. Hello Tidy is unaffiliated with Procter & Gamble, which owns Mr. Clean. Both the Hello Tidy sponge and Mr. Clean Magic Eraser use melamine foam. Follow the directions for the sponge you buy.",
      },
      {
        q: "Which sponge is best for kitchen tiles?",
        a: "Start with a soft cloth or non-scratch sponge and a cleaner approved for the tile. A damp magic eraser can help with a small leftover mark on a suitable spot-tested tile. Keep it off glossy decorative finishes.",
      },
      {
        q: "Can I use a magic eraser with dish soap?",
        a: "Yes, a drop of dish soap can help with very oily grime if the surface allows it. Clean water is enough for most marks. On kitchen tiles, put the soap on a cloth first, rinse the tile and use the damp magic eraser on a small leftover mark.",
      },
    ],
  },
  {
    slug: "how-to-clean-greasy-kitchen-tiles",
    title: "How to Clean Greasy Kitchen Tiles Behind the Gas Stove",
    metaTitle: "How to Clean Greasy Kitchen Tiles",
    cardTitle: "Clean greasy kitchen tiles",
    cover: {
      src: "/images/uses/guide-kitchen-tiles.webp",
      alt: "White sponge and green cloth on a counter beside an unlit gas stove and pale kitchen tiles",
    },
    description:
      "Clean sticky oil stains from kitchen tiles behind the gas stove. Learn how to wash glazed ceramic, brush grout and prevent grease build-up.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 6,
    answer:
      "Switch off the gas stove and let the hob and tiles cool. Blot loose oil with a dry paper towel, then wipe the tiles with warm water and dish soap or a cleaner approved for your tiles. Rinse off the cleaner. For a leftover mark on suitable glazed ceramic, try a well-squeezed magic eraser after a spot test. Wipe with clean water and dry.",
    worksOn: [
      "Oil splashes on washable kitchen tiles",
      "Sound grout with a soft brush",
      "Spot-tested matte-glazed ceramic",
    ],
    avoidOn: [
      "Glossy decorative tiles with melamine foam",
      "Polished stone with ordinary degreaser",
      "Burners, knobs and sockets",
    ],
    related: [
      "magic-eraser-vs-scrub-sponge",
      "how-to-clean-stainless-steel-sink",
      "how-to-clean-fridge",
      "how-to-clean-bathroom-tiles",
    ],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>Dry paper towels to lift fresh oil or loose grease</li>
          <li>Two soft cloths, a bowl of warm water and a separate cloth for drying</li>
          <li>Mild dish soap or a kitchen degreaser labelled for your tile and grout</li>
          <li>A small soft nylon brush for sound grout lines</li>
          <li>
            A small piece of the {magicSpongeLink} for a mark that remains after washing, if the tile passes a spot test
          </li>
        </ul>
        <p>
          A tadka can leave little oil dots behind the gas stove. Over time, the tiles under the chimney can feel sticky
          across a wider area. Start with a cloth and an approved cleaner for the greasy film. Check the tile
          maker&apos;s instructions first, including any advice on decorative bands, grout and sealers. For an example
          of manufacturer guidance, see{" "}
          <a href="https://www.marazziusa.com/style-and-design/articles/tile-and-grout-cleaning-tips">
            Marazzi&apos;s tile and grout cleaning tips
          </a>
          .
        </p>

        <h2>How to clean kitchen tiles and remove oil stains</h2>
        <ol>
          <li>
            <strong>Switch off the gas and let the area cool.</strong> Turn all stove knobs off and wait for the hob,
            nearby tiles and chimney surround to cool. Keep cleaners away from any open flame. Move the oil bottle,
            masala tins, dishes and food away so you can reach the wall without leaning over them. See{" "}
            <a href="https://producthelp.whirlpool.com/Cooking/Cooktops/Gas_Cooktop/Cleaning_and_Maintenance/Removable_Components/Cleaning_Burners_and_Burner_Ports_-_Gas_Cooktop">
              Whirlpool&apos;s gas cooktop cleaning precautions
            </a>{" "}
            and follow the manual for your appliance.
          </li>
          <li>
            <strong>Blot loose grease first.</strong> Pick up fresh drops with a dry paper towel. Fold it as you go and
            lift the oil with a clean side so it does not spread onto the next tile. Work from the top of the splash
            zone down. If the stain feels dry and stuck, leave it for the wet wipe.
          </li>
          <li>
            <strong>Loosen the sticky film.</strong> If your tile maker allows it, add a little dish soap to warm water
            and wring out a soft cloth. For an older layer, try a kitchen degreaser approved for both the tile and
            grout. Spot-test first. Let soapy water sit briefly, then wipe before it dries. For a degreaser, use the
            label&apos;s dilution, contact time and ventilation instructions.
          </li>
          <li>
            <strong>Wipe away the loosened oil and cleaner.</strong> Flip or rinse the cloth when it picks up grease.
            Work in smaller sections around the hob or under the chimney, where splashes can collect. Use a fresh cloth
            dampened with clean water to remove the cleaner. Keep drips off the burners, knobs and counter sockets.
            Apply cleaner to the cloth where the label permits and keep sprays away from electrical fittings.
          </li>
          <li>
            <strong>Check any marks that remain.</strong> On suitable glazed ceramic, dampen a small piece of melamine
            foam with clean water and squeeze it well. Rub a hidden area lightly, wipe and check once dry. If the tile
            passes, use the corner on the leftover mark. Skip glossy or decorative tiles if the foam could dull the
            finish. Stop if you see a difference in sheen, colour or texture.
          </li>
          <li>
            <strong>Brush the grout, rinse and dry.</strong> Run a small soft brush lightly along sound grout with a
            cleaner approved for it. Keep the bristles off delicate trim. Wipe the joints and tile faces with a clean
            damp cloth, then dry with a fresh one. Leave loose or crumbling grout alone until it can be repaired.
          </li>
        </ol>

        <h2>Cleaning around the stove, chimney and switches</h2>
        <p>
          Behind the stove, a well-wrung cloth helps control where the liquid goes. If you cannot reach the bottom row
          without letting the cleaner run into the hob, leave that patch until you can reach it safely. Keep kitchen
          tile cleaner off the stove knobs and burner openings. The chimney body and filters have their own cleaning
          instructions, so check the chimney manual before cleaning either part.
        </p>
        <p>
          Wipe the tiles beside a socket with a barely damp cloth only where you can keep the fitting dry. Leave the
          tile edge alone if the cloth might touch an opening. For greasy fingerprints on the fitting itself, follow our{" "}
          <Link href="/guides/how-to-clean-switch-board">guide to cleaning a switch board safely</Link>.
        </p>

        <h2>How the tile finish changes your approach</h2>
        <h3>Smooth glazed ceramic</h3>
        <p>
          Start with a soft cloth and the tile maker&apos;s recommended cleaner. Give the area a clean-water wipe and
          let it dry before judging the result. If the whole row still feels sticky, clean it again with a fresh cloth
          or switch to an approved degreaser. If the row feels clean and you can point to one isolated mark on a
          suitable matte glaze, that is where a spot-tested sponge corner is worth trying.
        </p>
        <h3>Textured tiles and recessed joints</h3>
        <p>
          On a textured tile, a flat cloth may miss little pockets of oil. Check whether the maker allows a soft brush
          on the tile face. Work on a small patch with the approved cleaner, then wipe with a clean damp cloth. Use a
          smaller brush along the grout line where needed. Give the low spots a second wipe with clean water if you can
          still see suds.
        </p>
        <h3>Glossy borders and printed designs</h3>
        <p>
          A single splash zone can include plain tiles, a patterned strip and a shiny metal edge. Use the gentlest
          suitable cloth and cleaner on each finish. Keep the melamine sponge and rough scourers off the shiny or
          printed parts. If the tile box or a spare tile is still around, check the label before using a new cleaner
          across the wall.
        </p>

        <h2>How to tell if you have removed the grease</h2>
        <p>
          Check after the tile has dried. Pass a clean cloth over the area. If it still picks up oily residue, check
          whether you have been using the same dirty face of the cloth. Replace the wash water if it has collected
          grease and use a separate cloth for the final rinse. Look along the lower edge of the backsplash where the
          wiping cloth may have missed a strip of tile.
        </p>

        <h2>When to stop cleaning or change methods</h2>
        <p>
          Skip the sponge on polished stone, glass tiles and glossy decorative or metallic trim. Use a cleaner approved
          for the exact finish, especially on marble or a surface with a sealer. If a mark keeps smearing as you wipe,
          try a fresh cloth and a compatible degreaser. If a clean, dry patch looks different after a spot test, stop
          using that tool or cleaner.
        </p>
        <p>
          A chalky ring near a kitchen tap may be a mineral deposit. If the mark stays after you remove the greasy film,
          see our <Link href="/guides/how-to-remove-hard-water-stains">hard water stains guide</Link> for
          surface-specific advice. For soap film around the shower or bucket, see{" "}
          <Link href="/guides/how-to-clean-bathroom-tiles">how to clean bathroom tiles and grout</Link>.
        </p>

        <h2>How to keep kitchen tiles from getting sticky</h2>
        <p>
          Once the stove and splash zone are cool, wipe fresh tadka or frying splashes before they dry. Give the tiles
          behind the hob and below the chimney a weekly wipe with a soft cloth and a cleaner the tile maker allows.
          Finish with a dry cloth and check the grout at the bottom row, where a wet wipe can leave a little residue.
        </p>
      </>
    ),
    faqs: [
      {
        q: "How do I remove oil stains from kitchen tiles?",
        a: "Once the stove and tiles are cool, blot any fresh oil. Wipe with a soft cloth and warm soapy water or a tile-safe degreaser. Follow the label, wipe with clean water and dry. Softly spot-clean leftover marks only if the tile finish allows it.",
      },
      {
        q: "Kitchen ki chipchipi tiles kaise saaf kare?",
        a: "Turn off the gas and let the tiles cool. Start with a soft cloth and warm water with a little dish soap if the tile maker allows it. For an older sticky layer, use a degreaser approved for the tiles. Wipe with plain water afterwards and dry.",
      },
      {
        q: "Can I use a magic eraser on glazed kitchen tiles?",
        a: "Try it only on a suitable, spot-tested glaze for a small leftover mark. Keep the foam off high-gloss or decorative finishes. Stop if a test spot dries with a change in colour or sheen.",
      },
      {
        q: "How do I clean greasy grout behind the gas stove?",
        a: "Use a small soft nylon brush with a cleaner allowed for the grout and tile. Brush gently along sound joints, wipe with clean water and dry. Leave loose or crumbling grout for repair.",
      },
      {
        q: "How often should I wipe the tiles behind my gas stove?",
        a: "Wipe new splashes once the stove and tiles have cooled. A weekly wipe with a soft cloth helps keep the sticky layer from building up behind the hob and below the chimney.",
      },
    ],
  },
  {
    slug: "is-magic-eraser-safe",
    title: "Is a Magic Eraser Safe? Where to Use It and What to Avoid",
    metaTitle: "Is a Magic Eraser Safe? Surfaces to Avoid",
    cardTitle: "Is a magic eraser safe?",
    cover: {
      src: "/images/uses/guide-magic-eraser-safety.webp",
      alt: "White melamine sponge and a cut piece beside green cleaning gloves on a stone ledge",
    },
    description:
      "Find out where melamine foam can scratch, how to spot-test walls and tiles, and how to use and store a magic eraser safely at home.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 6,
    answer:
      "Use a magic eraser gently on suitable hard, washable surfaces after a hidden spot test. Melamine foam can scratch or dull a finish, so keep it off glossy paint, polished surfaces, screens, spectacles and non-stick cookware. Never use it on your skin. Keep full sponges and cut pieces away from children and pets.",
    worksOn: ["Spot-tested matte plastic", "Spot-tested white rubber soles", "Spot-tested suitable matte ceramic"],
    avoidOn: [
      "Skin and face",
      "Glossy paint and car paint",
      "Polished finishes",
      "Screens and spectacles",
      "Non-stick cookware",
    ],
    related: [
      "what-is-a-magic-eraser",
      "how-to-clean-fridge",
      "how-to-clean-stainless-steel-sink",
      "magic-eraser-on-car",
      "magic-eraser-on-glass",
    ],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A small piece of the {melamineSpongeLink} and a bowl of clean water</li>
          <li>A soft cloth to wipe the test patch and pick up any loose foam</li>
          <li>A dry cloth to check the finish after wiping</li>
          <li>Household cleaning gloves if your skin is sensitive during longer cleaning sessions</li>
        </ul>
        <p>
          Check the care instructions for the thing you want to clean. The sponge can feel soft in your hand, but its
          fine structure rubs against the surface. A glossy cupboard door, for example, can show a dull patch where the
          rubbing took place. Try a soft cloth first. If you are unsure what the surface is made of, wait until you can
          check its care instructions.
        </p>

        <h2>Where can I use a magic eraser?</h2>
        <table className="my-5 w-full overflow-hidden rounded-2xl border border-line text-left text-sm">
          <thead className="bg-brand-soft">
            <tr>
              <th scope="col" className="w-1/3 p-3">
                Suitability
              </th>
              <th scope="col" className="p-3">
                Surfaces and what to do
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line [&_td]:p-3 [&_th]:p-3 [&_tr]:align-top">
            <tr>
              <th scope="row">Safe after a spot test</th>
              <td>
                Suitable matte plastic furniture, white rubber soles and suitable matte ceramic tiles. Use light
                pressure on small marks.
              </td>
            </tr>
            <tr>
              <th scope="row">Use with care</th>
              <td>
                Washable matte wall paint, satin-glazed ceramic and intact matte plastic switch plates. Check the
                maker&apos;s directions and let the test patch dry. Isolate power before cleaning switch boards and keep
                openings and gaps dry.
              </td>
            </tr>
            <tr>
              <th scope="row">Avoid</th>
              <td>
                Glossy paint and car paint, non-stick cookware, screens and spectacles, polished wood and lacquer,
                high-gloss steel and chrome, marble and polished stone, and suede or nubuck. Use the cleaner and cloth
                or brush specified by the maker.
              </td>
            </tr>
          </tbody>
        </table>
        <p>
          One item can have several finishes. On a white sneaker, a spot-tested plain rubber sole may take a wipe even
          when the suede trim needs a suede brush. Check the{" "}
          <Link href="/guides/how-to-clean-white-shoes">white shoes guide</Link> for care by material. For kitchen
          switch boards, read the <Link href="/guides/how-to-clean-switch-board">switch board cleaning guide</Link>{" "}
          before bringing a damp cloth or sponge near the fitting.
        </p>

        <h2>How to recognise a finish that can show scratches</h2>
        <p>
          Look at the surface from the side in daylight. If it reflects a sharp image or has a clear glossy coat, use
          the maker&apos;s recommended cloth and cleaner. The same applies to a printed design or metallic trim. On a
          painted door, the frame and the wall beside it may have different paint. A spot test on the wall gives you no
          information about the door.
        </p>
        <p>
          Stainless steel is a material name. Check the finish on the appliance or fitting separately. A shiny fridge
          handle or tap can show fine marks, and a brushed-looking appliance may have a coating with its own care
          instructions. For the body of the appliance, start with a soft cloth and whatever cleaner the manufacturer
          recommends for that model.
        </p>
        <p>
          Bathroom tiles present a similar mix. The tile face might be matte while the edge trim is polished or plated.
          Keep the foam away from the trim, and choose a small piece that fits the patch you plan to clean. If the mark
          crosses a joint into a finish you need to avoid, clean it with a cloth and a cleaner approved for both
          finishes.
        </p>

        <h2>How to spot-test a melamine sponge</h2>
        <ol>
          <li>
            <strong>Pick a hidden spot on the same finish.</strong> A patch behind a door can work for a washable matte
            wall. A different paint, coating or tile from the one you plan to clean gives you little to go on. Wipe away
            dust first with a soft cloth.
          </li>
          <li>
            <strong>Wet the foam and squeeze out extra water.</strong> Use clean water and press the sponge until it
            stops dripping. Hold the corner lightly, give the hidden spot a gentle wipe and remove any residue with your
            cloth.
          </li>
          <li>
            <strong>Check the surface when it dries.</strong> Look at it from the side in daylight if you can. Stop if
            the colour transfers, the sheen changes or the surface feels rough. If the test looks fine, try the same
            light touch on the mark and check as you go.
          </li>
          <li>
            <strong>Stop if the mark stays or the finish changes.</strong> Wipe away any loose foam. For paint that
            comes away, stop and check the paint maker&apos;s care instructions before doing more. Read our{" "}
            <Link href="/guides/how-to-remove-stains-from-walls">painted wall stains guide</Link> for other ways to
            handle scuffs and marks.
          </li>
        </ol>
        <p>
          If you are cleaning a scuff in a passage where the light is poor, bring a lamp or wait until you can see the
          dry patch clearly. Check from a couple of angles. A faint dull patch can show up when light falls across it.
          If you have already dulled an area, leave it alone and ask the maker or your painter about the finish before
          attempting a repair.
        </p>

        <h2>What to use on surfaces the sponge cannot clean</h2>
        <p>
          Keep the cloth that came with your spectacles for the lenses and follow the care directions from your
          optician. Use a soft cloth approved by the maker for a phone, laptop or TV screen. For greasy non-stick
          cookware, wash with a suitable soft dish sponge and follow the cookware instructions. Our{" "}
          <Link href="/guides/magic-eraser-vs-scrub-sponge">cleaning tool comparison</Link> can help you choose among a
          cloth, kitchen sponge and brush for other jobs.
        </p>

        <h2>Skin, children and pets</h2>
        <p>
          Keep melamine foam off your skin, face and teeth. The rubbing action can irritate skin. If your hands are
          sensitive, wear household gloves for longer cleaning sessions. Put sponges away out of reach when you pause,
          and pick up cut pieces before letting children or pets back into the area. The{" "}
          <a href="https://www.cleaninginstitute.org/cleaning-tips/clean-home/ask-aci/ask-aci-melamine-foam">
            American Cleaning Institute&apos;s melamine foam guidance
          </a>{" "}
          covers these precautions.
        </p>
        <p>
          Keep the foam out of mouths. If someone chews and swallows a piece, seek medical advice promptly. In India,
          the <a href="https://aiims.edu/index.php/en/npic_intro">AIIMS National Poisons Information Centre</a> provides
          guidance. Keep the packet handy so you can say what was swallowed. If a pet swallows foam, contact your vet.
        </p>

        <h2>Food-contact surfaces and cleaning chemicals</h2>
        <p>
          Wash plates, lunch boxes and cookware with a suitable dish sponge. For a washable surface that comes into
          contact with food, use melamine foam only if the surface maker and the sponge directions allow it. Rinse
          thoroughly with clean water to remove residue before putting food back. Keep a piece used on shoes or bathroom
          tiles away from food preparation areas.
        </p>
        <p>
          Clean water is usually enough to use a plain melamine sponge. Keep it away from strong cleaners. If you use a
          separate surface cleaner, follow its directions and remove the residue before trying the sponge. Never mix
          bleach with acids such as vinegar or descaler, or with any other cleaner. See the{" "}
          <a href="https://www.cdc.gov/hygiene/about/cleaning-and-disinfecting-with-bleach.html">
            CDC guidance on using bleach safely
          </a>
          .
        </p>

        <h2>What happens when the foam wears down?</h2>
        <p>
          Melamine foam can shed fine particles as you rub. The{" "}
          <a href="https://www.acs.org/pressroom/presspacs/2024/june/melamine-sponges-shed-microplastics-when-scrubbed.html">
            American Chemical Society summarises research on melamine sponge wear
          </a>
          . Use a small piece for a small mark. Pick up loose bits with a cloth and put worn pieces in dry waste
          according to your local collection rules.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Is a magic eraser safe on painted walls?",
        a: "Try it only on a suitable washable matte paint after testing a hidden spot and letting it dry. Use light pressure and stop if paint transfers or the sheen changes. Keep it off glossy paint, chalky distemper and peeling paint.",
      },
      {
        q: "Can a magic eraser hurt your skin?",
        a: "Yes. The fine abrasive foam can irritate skin if you rub it on your body. Never use it on your face, hands or teeth as a cleaning tool.",
      },
      {
        q: "Is it safe around kids?",
        a: "Keep the sponge and any cut pieces out of reach of children, including while you clean. Pick up loose bits after use. If a child swallows a piece, seek medical advice promptly.",
      },
      {
        q: "Can I use it on my car?",
        a: "Keep a magic eraser off car paint, including the clear coat. The foam may dull or scratch the finish. For a stain on the car exterior, use the tools and cleaner the car maker recommends.",
      },
      {
        q: "Does a magic eraser scratch stainless steel?",
        a: "It can leave visible marks or dull patches, especially on high-gloss steel and coated appliances. Use a soft cloth with the maker's recommended cleaner and follow its instructions for the finish.",
      },
      {
        q: "Is melamine foam toxic?",
        a: "Follow the pack directions for this cleaning material. Keep it off the body and away from mouths, children and pets. If someone swallows a piece, seek medical advice promptly.",
      },
    ],
  },
  {
    slug: "how-to-clean-stainless-steel-sink",
    title: "How to Clean a Stainless Steel Sink and Remove Stains",
    metaTitle: "How to Clean a Steel Sink and Remove Stains",
    cardTitle: "Clean a stainless steel sink",
    cover: {
      src: "/images/uses/guide-steel-sink.webp",
      alt: "Brushed steel kitchen sink with a white sponge and green cloth on the counter beside a dish rack",
    },
    description:
      "Learn how to clean a steel sink, remove white hard water spots and rust stains, and use a magic eraser carefully on suitable brushed steel.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 6,
    answer:
      "Wash a steel sink with mild dish soap and a soft sponge, then rinse and dry it with a cloth. A damp magic eraser may lift light water spots and grey marks on a suitable brushed or satin sink after a hidden spot test. Rub gently with the grain, and keep the foam off polished, mirror-finish and coated steel.",
    worksOn: ["Spot-tested brushed or satin steel", "Light water spots and grey surface marks"],
    avoidOn: ["Polished, mirror-finish or high-gloss steel", "Coated steel and appliance fronts"],
    related: [
      "how-to-remove-hard-water-stains",
      "how-to-clean-greasy-kitchen-tiles",
      "how-to-clean-fridge",
      "magic-eraser-vs-scrub-sponge",
      "is-magic-eraser-safe",
    ],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>Mild dish soap, clean water and a soft sponge</li>
          <li>A clean microfibre cloth for drying the sink and its rim</li>
          <li>A little diluted white vinegar if the sink maker allows it for limescale</li>
          <li>A small piece of the {magicSpongeLink} for an isolated mark on suitable brushed steel</li>
        </ul>

        <h2>How to clean a steel sink after washing up</h2>
        <ol>
          <li>
            <strong>Clear the sink and rinse away loose dirt.</strong> Lift out the strainer and any rack that sits in
            the basin. Pick out food scraps and rinse away grit, tea leaves and oil before wiping the steel. Check under
            the rack feet, where water and food can collect.
          </li>
          <li>
            <strong>Wash with dish soap and a soft sponge.</strong> Use the soft side of a clean sponge with a little
            mild dish soap and water. Wipe the walls, basin and rim, paying attention to the area around the drain. On
            brushed steel, follow the direction of the fine lines you see on the surface.
          </li>
          <li>
            <strong>Rinse off the soap and wipe dry.</strong> Use clean water and wipe the sink dry with a soft cloth.
            Dry the rim and around the tap base too. If your water leaves a white ring around every dried splash, this
            last wipe is especially handy. Wash the rack separately and dry its feet before putting it back.
          </li>
          <li>
            <strong>Check what is left once the sink is dry.</strong> Chalky rings and drip outlines often point to hard
            water. Grey streaks may be surface marks from utensils or a dish rack. Orange-brown dots need a closer look
            before you choose a cleaner.
          </li>
        </ol>
        <p>
          Check the care sheet for your sink, especially if it has a textured or coated finish. See{" "}
          <a href="https://www.blanco.com/int/sinks/advisor/cleaning-and-care-of-stainless-steel-sinks/">
            BLANCO&apos;s guidance on routine stainless steel care and limescale
          </a>
          .
        </p>

        <h2>How to remove white spots on a steel sink</h2>
        <p>
          Borewell or tap water can leave pale mineral deposits as splashes dry. Try the soap wash first to clear any
          grease or detergent film. If a chalky patch remains and the sink maker allows vinegar, dab it with a soft
          cloth dampened with diluted white vinegar. Give it brief contact, then rinse thoroughly and dry. Keep it from
          pooling around the drain and from running onto a marble counter or an adjoining fitting.
        </p>
        <p>
          For thicker build-up, use a descaler specifically approved for your sink finish and follow its label. See our{" "}
          <Link href="/guides/how-to-remove-hard-water-stains">guide to hard water stains</Link> to tell light film from
          limescale and choose a method for the tap and nearby tiles.
        </p>

        <h2>Can you use a magic eraser on stainless steel?</h2>
        <p>
          Brushed or satin steel has a softer sheen and usually shows fine lines running in one direction. Polished
          steel gives a much clearer reflection. Skip melamine foam on mirror or high-gloss steel and on coated
          finishes, even if they look matte. Use a soft cloth if you cannot tell what finish you have or the maker rules
          out abrasives.
        </p>
        <ol>
          <li>
            <strong>Test a hidden patch of the same finish.</strong> Wet a small piece of foam with clean water only and
            squeeze out the excess. Rub very lightly along the grain, then rinse and dry the test patch. Check it from
            the side in daylight for lines, dullness or a change in sheen.
          </li>
          <li>
            <strong>Work on the mark only.</strong> If the test patch matches the surrounding steel, try the damp corner
            on a light water spot or grey mark. Rub with the grain and check as you go. Rinse away any bits of foam with
            clean water and wipe dry. Stop if the mark stays or the finish starts to change.
          </li>
        </ol>

        <h2>What are the rust-coloured spots on my sink?</h2>
        <p>
          Brown discolouration from surface corrosion on stainless steel is called{" "}
          <a href="https://www.assda.asn.au/component/content/article?id=85%3Atea-staining">tea staining</a>. Orange
          spots can also come from traces of iron left by a wet iron tawa or steel wool. Remove the source, wash the
          surface and try a stainless steel cleaner rated for your sink finish if the stain remains. Follow the
          directions, rinse and dry. For recurring brown marks or pits, ask the sink maker for advice. See the{" "}
          <a href="https://www.elkayfiles.com/care-cleaning-install-warranty-sheets/74180688.pdf#page=3">
            Elkay satin steel care sheet
          </a>{" "}
          for examples of surface rust and pitting.
        </p>

        <h2>Where to skip the sponge and when to stop</h2>
        <p>
          Keep steel wool away from sinks whose makers prohibit it. Skip chlorine bleach on the steel: prolonged contact
          can pit the surface. Never mix bleach with vinegar, acidic descalers or other cleaners. See the{" "}
          <a href="https://www.cdc.gov/hygiene/about/cleaning-and-disinfecting-with-bleach.html">
            CDC bleach safety guidance
          </a>
          .
        </p>
        <p>
          A steel utensils rack or gas stove top may have a different finish from the basin. Consult the maker and start
          with a soft cloth. Let the stove cool before wiping it and keep moisture out of burners and controls. Use the
          recommended cleaner and cloth on steel fridge and chimney fronts, which may have coatings. For splashes on the
          wall, see <Link href="/guides/how-to-clean-greasy-kitchen-tiles">how to clean greasy kitchen tiles</Link>. For
          everyday washing up, see our{" "}
          <Link href="/guides/magic-eraser-vs-scrub-sponge">guide to magic erasers and scrub sponges</Link>.
        </p>
      </>
    ),
    faqs: [
      {
        q: "How do I clean a steel sink without scratching it?",
        a: "Use mild dish soap and a clean, soft sponge. Rinse loose grit away first, wipe with the grain on brushed steel, then rinse and dry the basin.",
      },
      {
        q: "Why does my steel sink turn white after drying?",
        a: "Hard water can leave white mineral spots as it dries. Wash away any soap film, then try a brief wipe with diluted white vinegar if your sink maker allows it. Rinse and dry.",
      },
      {
        q: "Will a magic eraser scratch brushed stainless steel?",
        a: "It can change the sheen. Check the sink maker's advice, test a hidden spot with damp foam and rub lightly with the grain. Skip it on polished or coated steel.",
      },
      {
        q: "How do I remove rust spots from a stainless steel sink?",
        a: "Remove any wet iron vessel or wire scrubber from the sink. Wash and dry the spot, then try a cleaner approved for your sink's finish if the stain remains.",
      },
      {
        q: "Can I use bleach to clean my kitchen sink?",
        a: "Avoid chlorine bleach on stainless steel. If left on the surface, it can cause pitting. Never mix it with vinegar, acidic cleaners or other cleaning products.",
      },
    ],
  },
  {
    slug: "magic-eraser-on-car",
    title: "Can You Use a Magic Eraser on a Car?",
    metaTitle: "Can You Use a Magic Eraser on a Car?",
    cardTitle: "Can you use a magic eraser on a car?",
    cover: {
      src: "/images/uses/guide-magic-eraser-car.webp",
      alt: "White melamine sponge and green cloth on a matte plastic sill by an open car door",
    },
    description:
      "Not on car paint, clear coat, headlights or screens. A damp magic eraser may help with a shoe scuff on matte interior plastic after a spot test.",
    published: "2026-12-12",
    updated: "2026-12-23",
    readMinutes: 6,
    answer:
      "Never use a magic eraser on car paint or clear coat. Keep it off glass coatings, headlights, glossy piano-black trim and touch screens, and use a maker-approved cleaner on leather. A damp sponge may help with a light shoe scuff on plain matte hard plastic at a door sill, if the maker allows it and a spot test goes well.",
    worksOn: [
      "Light shoe scuffs on spot-tested plain matte hard plastic",
      "Maker-approved plain white rubber after a spot test",
    ],
    avoidOn: ["Paint, clear coat and glass coatings", "Headlights and glossy trim", "Touch screens and leather seats"],
    related: ["is-magic-eraser-safe", "magic-eraser-on-glass", "how-to-clean-white-shoes"],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A soft vacuum brush or a clean microfibre cloth to pick up loose grit</li>
          <li>Clean water, two soft cloths and an interior cleaner approved for the plastic</li>
          <li>A small piece of the {productLink} if the mark remains and the trim can take it</li>
        </ul>
        <p>
          Park in the shade and open the door so you can see the whole sill. Start by checking your owner&apos;s manual.
          A single sill can have plain plastic beside painted metal, a glossy insert or a printed badge. If the maker
          calls for a non-abrasive cleaner, or you are unsure what the trim is made of, stick with the cloth and
          recommended cleaner.
        </p>

        <h2>How to clean shoe scuffs on matte car interior plastic</h2>
        <ol>
          <li>
            <strong>Lift loose dust and grit.</strong> After a dusty drive or a rainy school run, sand and dried mud can
            collect where shoes brush the door opening. Lift the loose bits with a soft vacuum attachment or cloth
            before rubbing the panel.
          </li>
          <li>
            <strong>Try a cloth first.</strong> Dampen a microfibre cloth with the cleaner recommended for the trim and
            wipe the mark. Put the cleaner on the cloth as directed and keep it away from nearby switches and speaker
            openings. Dry the patch so you can see what is left.
          </li>
          <li>
            <strong>Test a hidden spot on the same panel.</strong> Wet the foam with clean water only and squeeze it
            well. Gently rub a discreet bit of the same plastic away from seams and trim inserts. Wipe away any residue
            and let the patch dry. Check it from the side and stop if the colour, sheen or texture changes.
          </li>
          <li>
            <strong>Clean only the scuff.</strong> If the test looks even after drying, use the damp corner on the mark
            with light pressure. Wipe with a clean, damp cloth to pick up foam crumbs, then dry. If the mark stays or
            colour transfers to the sponge, stop.
          </li>
        </ol>
        <p>
          A shoe can leave a streak on top of the plastic or cut a groove into it. If you can see a cut or a raised edge
          after wiping, leave it alone. Rubbing the surrounding plastic may change the texture and make the scuff stand
          out more. A worn door sill or kick panel may need a trim repair.
        </p>

        <h2>What to use on car paint instead</h2>
        <p>
          Melamine foam is a fine abrasive. On paint or clear coat it can leave a dull patch or fine scratches, even if
          the mark itself fades. Rinse road grit away first, wash the cool paint with mild car shampoo and a clean
          microfibre wash mitt, then rinse and dry with a separate soft cloth. See the{" "}
          <a href="https://www.tesla.com/ownersmanual/model3/en_us/GUID-65384C1F-86F2-44E8-A8BC-8A12E7E00A40.html">
            Tesla owner&apos;s manual guidance on exterior cleaning
          </a>{" "}
          as an example and follow the instructions for your car.
        </p>
        <p>
          If a mark from parking or tree sap stays after a wash, let a detailer look at it. They can check whether it is
          material stuck on top of the paint, a shallow defect or a deeper scratch. They may use detailing clay for
          bonded residue or a suitable polish for a shallow defect, depending on the finish. See{" "}
          <a href="https://www.meguiars.com/faq">Meguiar&apos;s guidance on clay and paint care</a>.
        </p>

        <h2>Where to keep a magic eraser off your car</h2>
        <ul>
          <li>
            <strong>Headlights and coated glass.</strong> Use the maker&apos;s method for the headlight lenses and the
            recommended automotive glass cleaner on windows. Keep abrasives away from tint film and water-repellent
            coatings.
          </li>
          <li>
            <strong>Piano-black trim and touch screens.</strong> Use a clean, soft cloth and check the manual for which
            cleaners are allowed. Follow the dedicated screen instructions, including cleaning mode if your car provides
            one.
          </li>
          <li>
            <strong>Leather, soft-touch coatings and door seals.</strong> Choose the cleaner approved for that material.
            Wipe rubber weather seals as the manual directs and leave the sponge for suitable hard plastic or plain
            white rubber where the maker permits it.
          </li>
        </ul>
        <p>
          For tyres,{" "}
          <a href="https://www.michelinman.com/auto/assistance/michelin-faqs">Michelin suggests mild soap and water</a>.
          If you have whitewalls, check what your tyre maker allows before treating a scuff. For more about finishes
          that can scratch or dull, see{" "}
          <Link href="/guides/is-magic-eraser-safe">where a magic eraser is safe to use</Link>.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Can I use a magic eraser on car paint?",
        a: "No. It can scratch or dull the clear coat. Use car shampoo and a clean microfibre cloth or mitt. Ask a detailer about a mark that remains after washing.",
      },
      {
        q: "Can I use a magic eraser on my car interior?",
        a: "Try a cloth first. If the maker allows it, spot-test a damp magic eraser on plain matte hard plastic and use it lightly on a small scuff. Keep it off coated trim, glossy trim and screens.",
      },
      {
        q: "Can I clean headlights with a magic eraser?",
        a: "No. Keep the abrasive foam off the lenses and their finish. For road dirt, follow the owner's manual. If the lens stays cloudy after washing, ask about suitable restoration.",
      },
      {
        q: "Can I use a magic eraser on tyres or whitewalls?",
        a: "Start with mild soap and water. If the tyre maker allows it, spot-test the damp foam on plain white rubber and use a light touch on the scuff only. Keep it off raised lettering and the tread.",
      },
      {
        q: "Can I use a magic eraser on leather car seats?",
        a: "No. Use a leather cleaner approved for your seats and follow the car maker's instructions. For a persistent mark on coated or perforated leather, ask a detailer.",
      },
    ],
  },
  {
    slug: "magic-eraser-on-glass",
    title: "Can You Use a Magic Eraser on Glass?",
    metaTitle: "Can You Use a Magic Eraser on Glass?",
    cardTitle: "Can you use a magic eraser on glass?",
    cover: {
      src: "/images/uses/guide-magic-eraser-glass.webp",
      alt: "White melamine sponge, green microfibre cloth and squeegee beside a glass shower panel",
    },
    description:
      "Yes, on plain uncoated glass for a stubborn spot, after a test. Keep it off coated shower glass, tint film, mirror edges and screens. What to use instead.",
    published: "2026-12-12",
    updated: "2026-12-23",
    readMinutes: 6,
    answer:
      "Yes, on ordinary uncoated glass, for a stubborn spot that a glass cleaner leaves behind. Check the maker's advice and test a hidden area first, then use a damp magic eraser with light pressure. Keep the foam off coated shower glass, tint film, mirror edges, spectacles and screens.",
    worksOn: ["Spot-tested ordinary uncoated glass", "Small patches of stubborn surface residue"],
    avoidOn: ["Coated shower glass and tinted film", "Silvered mirror edges", "Spectacles and screens"],
    related: [
      "how-to-remove-hard-water-stains",
      "how-to-clean-bathroom-tiles",
      "is-magic-eraser-safe",
      "magic-eraser-on-car",
    ],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A non-abrasive glass cleaner suitable for the surface</li>
          <li>Two clean microfibre cloths, one for cleaning and one for drying</li>
          <li>Clean water and a clean rubber-bladed squeegee for shower glass or a large pane</li>
          <li>A small piece of the {melamineSpongeLink} for a stubborn spot on suitable uncoated glass</li>
        </ul>
        <p>
          Check the bill, care sheet or installer if you do not know what kind of glass you have. Clear shower glass can
          have a water-repellent treatment. A window can also have a film that is hard to see. When in doubt, use the
          gentle method approved by the glass maker and leave the foam aside. The{" "}
          <a href="https://www.glass.org/sites/default/files/2023-12/FB01-00_2023_Proper_Procedures_Cleaning_Architectural_Glass_Products.pdf#page=5">
            National Glass Association recommends non-abrasive cleaners for routine glass care
          </a>
          .
        </p>

        <h2>How to clean ordinary uncoated glass</h2>
        <ol>
          <li>
            <strong>Lift loose dirt before you rub.</strong> Dust from a balcony or an open window can leave grit on the
            pane and frame. Rinse where practical or lift it with a clean, damp cloth before working on a mark. Switch
            to a fresh cloth if it picks up grit.
          </li>
          <li>
            <strong>Wash the pane with glass cleaner and microfibre.</strong> Follow the cleaner label and work in small
            sections. Check the glass once it dries. Fingerprints and surface smears often come away with this first
            wipe.
          </li>
          <li>
            <strong>Spot-test the sponge if a small mark remains.</strong> Confirm the pane is uncoated and check the
            maker&apos;s care instructions. If the care instructions rule out abrasives, stop at the cloth. Otherwise,
            wet a small piece of foam with clean water, squeeze it and rub a discreet spot on the same pane very
            lightly. Wipe it clean, dry it and check for lines or haze from the side.
          </li>
          <li>
            <strong>Wipe the mark, rinse and dry.</strong> If the hidden patch looks clear, use the damp corner lightly
            on the mark. Rinse with clean water where practical, or wipe away the residue with a clean, damp cloth. On a
            large pane, use a clean squeegee and finish the edges with a dry microfibre cloth.
          </li>
        </ol>

        <h2>Magic eraser on shower glass and hard water spots</h2>
        <p>
          A cloudy film where soap splashes may come off with a shower-glass cleaner approved for your door. White spots
          that trace the shape of dried drops may be hard water deposits. If the spots turn chalky or feel rough, choose
          a descaler the glass maker approves and follow the directions. Our{" "}
          <Link href="/guides/how-to-remove-hard-water-stains">guide to removing hard water stains</Link> explains how
          to choose a cleaner for the glass and nearby fittings. Keep acidic cleaners off adjoining marble.
        </p>
        <p>
          For water-repellent shower glass, follow the coating maker&apos;s instructions.{" "}
          <a href="https://assist.kohler.com/en/shower-doors/Shower-Door-CleanCoat-Glass-Treatment">
            Kohler&apos;s CleanCoat care advice
          </a>{" "}
          says to avoid abrasives. Use a clean squeegee after showering to take water off the panel, and dry the bottom
          edge where droplets collect.
        </p>

        <h2>Bathroom mirrors, tinted film, spectacles and screens</h2>
        <p>
          For toothpaste splashes on a mirror, put a little maker-approved cleaner on a soft cloth and wipe the face.
          Keep the silvered edges and backing dry and keep the sponge away from them. Darkening along the edge can be
          damage to the mirror backing. If it stays after a gentle wipe, stop there. See the{" "}
          <a href="https://www.glass.org/sites/default/files/2021-08/FB22-09_2019_Proper_Procedures_for_Fabrication_of_Flat_Glass_Mirrors_0521.pdf#page=1">
            National Glass Association guidance on mirror edges
          </a>
          .
        </p>
        <p>
          For windows with tint film, use a soft cloth and the film maker&apos;s approved cleaner. Keep melamine foam
          off spectacle lenses, including anti-glare lenses, and off phone, TV and laptop screens. Use a lens cloth or
          follow the device maker&apos;s screen care instructions.
        </p>

        <h2>When to stop rubbing</h2>
        <p>
          If the glass looks hazy, wipe it once with a fresh cloth dampened with clean water and dry it. That can clear
          residue from the cleaner or foam. Check the dry pane in daylight. If you still see new haze, fine lines or a
          change in how water beads on the surface, stop. Ask the installer what is suitable for that pane before trying
          another cleaner.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Can you use a magic eraser on glass without scratching it?",
        a: "It may lift a small mark from ordinary uncoated glass without leaving visible scratches. Clean off grit first, check the maker's instructions and test a hidden patch with a damp piece and very light pressure.",
      },
      {
        q: "Can I use a magic eraser on shower glass?",
        a: "Keep it off coated shower glass. For known uncoated glass, start with a glass-safe cleaner and use damp foam only on a small spot if care instructions allow it and a hidden test goes well.",
      },
      {
        q: "Can I clean a bathroom mirror with a magic eraser?",
        a: "Use a soft microfibre cloth and a cleaner approved for the mirror. Put it on the cloth and wipe the face gently. Keep the foam and excess liquid away from the silvered edges.",
      },
      {
        q: "Will a magic eraser remove hard water spots on glass?",
        a: "It may lift light film from suitable spot-tested uncoated glass. For chalky build-up, use a descaler approved for your glass and any coating, then rinse as directed and squeegee dry.",
      },
      {
        q: "Can I use a magic eraser on spectacles or a phone screen?",
        a: "No. Keep it away from spectacle lenses and phone, laptop and TV screens. Follow the maker's instructions and use the recommended soft cloth.",
      },
    ],
  },
  {
    slug: "how-long-does-a-magic-eraser-last",
    title: "How Long Does a Magic Eraser Last?",
    metaTitle: "How Long Does a Magic Eraser Last? Reuse Tips",
    cardTitle: "Make a magic eraser last longer",
    cover: {
      src: "/images/uses/guide-magic-eraser-lifespan.webp",
      alt: "White melamine sponge and a smaller worn piece beside a green cloth on a kitchen counter",
    },
    description:
      "Yes, a magic eraser is reusable. It wears down like a pencil eraser: see what uses it up fastest, how to make it last longer and when to replace it.",
    published: "2026-12-12",
    updated: "2026-12-23",
    readMinutes: 6,
    answer:
      "A magic eraser lasts until the foam crumbles, leaves bits behind or gets too small to grip. It wears down like a pencil eraser, so its life depends on the surface, how hard you rub and how much you clean. Reuse a piece that still holds together: rinse it, squeeze it gently and let it air-dry.",
    worksOn: [
      "Small scuffs on spot-tested matte plastic",
      "Marks on spot-tested white rubber",
      "Small marks on washable matte paint after a test",
    ],
    avoidOn: ["Glossy or polished finishes", "Screens and non-stick coatings", "Skin and face"],
    related: [
      "how-to-use-magic-eraser-sponge",
      "what-is-a-magic-eraser",
      "is-magic-eraser-safe",
      "magic-eraser-vs-scrub-sponge",
    ],
    body: () => (
      <>
        <h2>Why does a magic eraser shrink or crumble?</h2>
        <p>
          A melamine sponge can start with square edges and end up with rounded corners or a groove where you held it
          against a mark. The fine strands of foam wear away as they rub the surface, much like a pencil eraser on
          paper. Some wear is expected even with a light touch. The{" "}
          <a href="https://www.acs.org/pressroom/presspacs/2024/june/melamine-sponges-shed-microplastics-when-scrubbed.html">
            American Chemical Society explains how melamine foam breaks down during use
          </a>
          .
        </p>
        <ul>
          <li>
            <strong>Surface texture.</strong> Rough grout and textured walls tend to wear the foam faster than a smooth,
            suitable surface. The raised parts catch on the foam. Use a soft nylon brush for routine cleaning of sound
            grout if the grout maker allows it.
          </li>
          <li>
            <strong>Pressure.</strong> A firm grip can squash the foam, and hard rubbing can wear it faster. Pressing
            harder can also dull a finish. If a mark stays after gentle passes, check whether the surface needs a
            different cleaner.
          </li>
          <li>
            <strong>Size of the job.</strong> A shoe scuff on a plastic chair leg needs only a corner. Rubbing a whole
            wall or working along every grout line uses more foam. Start with a cloth for broad areas and save the
            sponge for the marks left behind.
          </li>
          <li>
            <strong>How you put it away.</strong> Rinse out grit and let the piece dry before storing it. A dry piece
            can be checked for cracks or loose crumbs before you wet it again. Drying leaves any worn corners as they
            are.
          </li>
        </ul>

        <h2>What you need</h2>
        <ul>
          <li>A clean piece of the {productLink} that is big enough to grip</li>
          <li>Clean scissors if you are cutting a small piece from a fresh block</li>
          <li>Clean water and a soft cloth for wiping the surface</li>
          <li>A clean saucer or rack where the piece can air-dry out of reach of children and pets</li>
        </ul>

        <h2>How to make a magic eraser last longer</h2>
        <ol>
          <li>
            <strong>Cut only what you need.</strong> For a pencil mark on washable matte paint or a scuff on a white
            rubber shoe edge, cut off a piece with an edge you can hold comfortably. Leave the rest of the block dry for
            another job. Use separate pieces for shoes and household surfaces.
          </li>
          <li>
            <strong>Wet and squeeze.</strong> Dip the piece in clean water and press it gently between your fingers or
            palms until it stops dripping. Twisting or wringing can tear the foam. Use water alone with the sponge.
          </li>
          <li>
            <strong>Test, then use a corner.</strong> Wipe away dust or grit with a soft cloth. Test the damp foam on a
            hidden patch of the same finish and check the patch once it dries. If it looks and feels unchanged, use
            light pressure on the mark. Turn the piece to a fresh corner when the working edge rounds off.
          </li>
          <li>
            <strong>Wipe the mark and rinse the piece.</strong> Pick up loose bits from the surface with a damp cloth.
            Rinse the sponge with clean water to lift out the dirt and gently squeeze out the excess. If grit stays
            caught in the foam, use a clean piece next time to avoid dragging it across the surface.
          </li>
          <li>
            <strong>Air-dry and store.</strong> Leave the piece where air can reach it, away from sink splashes and wet
            dishcloths. Once dry, store it in a clean, dry spot out of reach of children and pets. Wet it again before
            your next spot-cleaning job.
          </li>
        </ol>

        <h2>When to stop and when to replace the sponge</h2>
        <p>
          Stop if the test patch looks dull, changes colour or feels rough once dry, or if paint comes off on the
          sponge. Keep melamine foam away from skin, car paint, glossy and polished finishes, screens, spectacles and
          non-stick cookware. Check our <Link href="/guides/is-magic-eraser-safe">magic eraser safety guide</Link> if
          you are unsure about a finish.
        </p>
        <p>
          Replace the piece if it crumbles as you hold it, keeps leaving bits behind or is too small to grip safely.
          Wipe up visible crumbs with a cloth and put them and the worn piece in dry waste, following your local
          collection rules.
        </p>
        <p>
          For everyday wiping, keep a soft cloth for dust and a washable sponge for routine cleaning. Save melamine for
          small, suitable marks. If you need a fresh block, check the current packs and prices for the {productLink}.
        </p>
      </>
    ),
    faqs: [
      {
        q: "How many times can you use a magic eraser?",
        a: "There is no fixed number. A small mark on smooth matte plastic uses less foam than a larger patch of rough grout. Use the piece again while it holds together and you can grip it comfortably.",
      },
      {
        q: "Can you reuse a magic eraser after it dries?",
        a: "Yes. Wet it with clean water and gently squeeze out the excess before using it again. Replace it if it falls apart when you squeeze it.",
      },
      {
        q: "Why does my magic eraser crumble so quickly?",
        a: "Rough surfaces, hard rubbing and wringing can wear or tear the foam. Try a gentler touch on a suitable spot-tested surface and squeeze the sponge without twisting it.",
      },
      {
        q: "Can I cut a magic eraser in half?",
        a: "Yes. Cut a dry block with clean scissors. Make the piece large enough to grip, and keep the unused half dry until you need it.",
      },
      {
        q: "Do I throw a used magic eraser in dry waste?",
        a: "Put worn foam and the visible crumbs you collect in dry waste, following your local collection rules.",
      },
    ],
  },
  {
    slug: "how-to-clean-fridge",
    title: "How to Clean a Fridge Inside and Out",
    metaTitle: "How to Clean a Fridge and Get Rid of Smells",
    cardTitle: "Clean a fridge inside and out",
    cover: {
      src: "/images/uses/guide-fridge.webp",
      alt: "Open white fridge with empty shelves and a white sponge and green cloth on the kitchen counter",
    },
    description:
      "Learn how to clean a fridge inside and out, wash glass shelves and door seals safely, and get rid of lingering fridge smells.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 6,
    answer:
      "Switch off and unplug the fridge, empty it and keep perishable food cold in another fridge or an insulated cooler with ice packs. Clean the inside with a soft cloth and warm water with mild dish soap, wipe again with clean water and dry. Use a soft cloth for the door, and save damp melamine foam for isolated scuffs on suitable matte white plastic outside after a hidden spot test.",
    worksOn: ["Mild dish soap for shelves and seals", "Spot-tested matte white exterior plastic for melamine foam"],
    avoidOn: [
      "Melamine foam inside the fridge",
      "Stainless steel, glossy, glass or printed doors with melamine foam",
      "Sharp tools on freezer ice",
    ],
    related: ["is-magic-eraser-safe", "how-to-clean-stainless-steel-sink", "how-to-clean-greasy-kitchen-tiles"],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>An insulated cooler with ice packs, or space in another fridge and freezer</li>
          <li>Warm water, mild dish soap and a soft sponge or microfibre cloth</li>
          <li>Clean water, a cloth for rinsing and a clean towel for drying</li>
          <li>Baking soda if you want a mild cleaning solution or need to deal with a lingering smell</li>
          <li>An optional small piece of the {magicSpongeLink} for a suitable exterior handle or panel</li>
        </ul>

        <h2>How to clean the inside of a fridge</h2>
        <ol>
          <li>
            <strong>Switch off, unplug and empty the fridge.</strong> With dry hands, switch it off and pull the plug
            from the wall socket. Keep milk, curd, cut fruit and leftovers in another fridge or a closed cooler with
            enough ice packs to keep them at 4°C or below. Move frozen food to a working freezer if you can. See{" "}
            <a href="https://www.foodsafety.gov/blog/keep-food-cool-summer-avoid-foodborne-illness">
              FoodSafety.gov&apos;s guide to keeping food cold in a cooler
            </a>
            .
          </li>
          <li>
            <strong>Let frost melt if your fridge needs manual defrosting.</strong> Follow the manual and lay down
            towels or place a tray where meltwater collects. Never chip away ice with a knife, screwdriver or other
            sharp tool. It can damage the cooling system. See{" "}
            <a href="https://products.geappliances.com/appliance/gea-support-search-content?contentId=19685">
              GE Appliances&apos; manual defrost guidance
            </a>
            .
          </li>
          <li>
            <strong>Wash removable shelves and drawers.</strong> Support glass shelves with both hands and set them on a
            towel. Let cold glass reach room temperature before washing it with warm water to avoid cracking from a
            sudden temperature change. Hand-wash the parts with mild dish soap, then rinse and dry. See{" "}
            <a href="https://www.lg.com/us/support/help-library/refrigerator-care-maintenance-tips-CT10000021-1341840848445">
              LG&apos;s refrigerator cleaning guide
            </a>
            .
          </li>
          <li>
            <strong>Wipe the liner, shelf runners and door pockets.</strong> Start at the top with a soft cloth and warm
            water with a little mild dish soap, if your manual allows it. For dried dal or chutney, hold the damp cloth
            on the spill to soften it before wiping. If your manual suggests baking soda for the liner, dissolve about
            one tablespoon in a litre of warm water. Wipe away any solution with a clean damp cloth and dry. Avoid
            spraying water into lights, controls or air vents. See{" "}
            <a href="https://products.geappliances.com/appliance/gea-support-search-content?contentId=16886">
              GE Appliances&apos; advice on cleaning the fridge interior
            </a>
            .
          </li>
          <li>
            <strong>Clean the door seal gently.</strong> Use a soft cloth with mild soapy water along the folds of the
            rubber seal, also called a gasket. Lift out crumbs without pulling or stretching the rubber. Wipe with clean
            water and dry the folds. If the seal is torn or the door still leaves a gap, check the manual or ask for
            service.
          </li>
          <li>
            <strong>Put the dry parts back and switch on.</strong> Check that shelves and drawers slide back into place
            and that nothing stops the door shutting. Plug the fridge back in and wait until it is cold enough before
            returning chilled food. Wipe sticky jars and dabbas before they go back in.
          </li>
        </ol>

        <h2>How to get rid of a fridge smell</h2>
        <p>
          Find the source first. Check for spilled milk beneath the vegetable drawer, a leaky container in a door pocket
          or old leftovers behind the milk packets. Clean and dry the area, and put strong-smelling foods in tightly
          closed containers. An open box of baking soda on a shelf can help with lingering smells. If your fridge has an
          air filter, check the manual for when to replace it. See{" "}
          <a href="https://www.geappliances.com/ge/service-and-support/faq-refrigerators.htm">
            GE Appliances&apos; fridge odour advice
          </a>
          .
        </p>

        <h2>How to clean the fridge door and handles</h2>
        <p>
          Start with a soft cloth and the cleaner your fridge maker recommends. If a grey hand mark stays on matte white
          plastic, check that the maker allows mild abrasion. Test a small hidden area with a well-squeezed piece of
          damp melamine foam. Once the test patch dries, check it in daylight. If the finish looks the same, rub only
          the mark very lightly, then wipe with a damp cloth and dry.
        </p>
        <p>
          Stop if plastic becomes dull, changes colour or feels rough. Keep melamine foam off stainless steel, glossy,
          glass or printed fridge doors and displays. Our{" "}
          <Link href="/guides/how-to-clean-stainless-steel-sink">steel sink care guide</Link> explains how steel
          finishes differ. Follow the fridge manual for the door finish and for any vents or coils it says you can
          clean. Leave covers and panels in place unless the manual gives removal instructions.
        </p>
        <p>
          Use a soft cloth for the fridge interior, especially food-contact surfaces such as drawers, shelves and ice
          trays. For other kitchen surfaces that touch food, see our{" "}
          <Link href="/guides/is-magic-eraser-safe">magic eraser safety guide</Link> for when foam is suitable and how
          to rinse away residue.
        </p>
      </>
    ),
    faqs: [
      {
        q: "Should I switch off my fridge before cleaning it?",
        a: "Yes. Switch it off and unplug it before a full clean. Keep perishables cold in another fridge or a closed cooler with ice packs while you work.",
      },
      {
        q: "What can I use to clean the inside of my fridge?",
        a: "Use a soft cloth with warm water and mild dish soap, or a dissolved baking soda solution if your manual recommends it. Wipe again with clean water and dry.",
      },
      {
        q: "How do I remove a bad smell from my fridge?",
        a: "Remove old food and clean spills, including under the drawers and in the door pockets. Dry the area. An open box of baking soda can help with lingering smells.",
      },
      {
        q: "Can I wash fridge glass shelves with warm water?",
        a: "Yes, once they reach room temperature. Putting cold glass straight into warm or hot water can crack it. Wash gently by hand, rinse and dry before refitting.",
      },
      {
        q: "Can I use a magic eraser on my fridge door?",
        a: "Try it only on an isolated mark on matte white plastic if the maker allows mild abrasion and a hidden test goes well. Keep it off stainless steel, glass, glossy and printed doors.",
      },
      {
        q: "How do I clean the rubber seal on a fridge door?",
        a: "Wipe the folds gently with a soft cloth and warm water with a little mild dish soap. Wipe again with clean water and dry the folds without stretching the seal.",
      },
    ],
  },
  {
    slug: "best-magic-eraser-india",
    title: "Best Magic Eraser in India: How to Choose the Right One",
    metaTitle: "Best Magic Eraser in India: How to Choose",
    cardTitle: "Best magic eraser in India: how to choose",
    cover: {
      src: "/images/uses/guide-best-magic-eraser.webp",
      alt: "Four white melamine sponges of different sizes and types beside a measuring tape on a marble counter",
    },
    description:
      "How to choose a magic eraser sponge in India: compare price per sponge, size, thickness and type, and spot when a cheap pack costs more. An honest guide.",
    published: "2026-12-23",
    updated: "2026-12-23",
    readMinutes: 6,
    answer:
      "For most home jobs, a plain white melamine foam sponge that works with just water is enough. Compare listings by price per sponge and size, not pack price, and check the thickness. Choose a scrub-backed sponge or thin sheets only for specific jobs, and buy from a seller that states the size and replaces damaged packs.",
    related: ["what-is-a-magic-eraser", "how-long-does-a-magic-eraser-last", "magic-eraser-vs-scrub-sponge"],
    body: () => (
      <>
        <p>
          Hello Tidy sells magic eraser sponges, so we have an interest here. This guide explains how to compare any
          brand, including ours, using what the listing tells you.
        </p>

        <h2>What to compare on a listing</h2>
        <div
          className="my-5 overflow-x-auto rounded-2xl border border-line"
          role="region"
          aria-label="What to compare on a magic eraser listing"
          tabIndex={0}
        >
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead className="bg-brand-soft [&_th]:p-3">
              <tr>
                <th scope="col">Check</th>
                <th scope="col">Why it matters</th>
                <th scope="col">What to look for</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line [&_td]:p-3 [&_th]:p-3 [&_tr]:align-top">
              <tr>
                <th scope="row">Price per sponge</th>
                <td>The pack price hides the real cost</td>
                <td>Divide the total, including delivery, by the number of sponges</td>
              </tr>
              <tr>
                <th scope="row">Size in cm</th>
                <td>A bigger block gives you more foam to cut and use</td>
                <td>Length, width and height stated in cm. About 10 × 6 × 2 cm is a common size</td>
              </tr>
              <tr>
                <th scope="row">Thickness</th>
                <td>The foam wears down as it works, so thin pieces run out sooner</td>
                <td>A block you can grip and cut, not only thin sheets</td>
              </tr>
              <tr>
                <th scope="row">Type</th>
                <td>Plain, scrub-backed and thin sheets suit different jobs</td>
                <td>Plain white foam for walls, shoes and switch boards</td>
              </tr>
              <tr>
                <th scope="row">Delivery and returns</th>
                <td>Small packs often carry a delivery charge</td>
                <td>Free or low delivery, and a replacement if the pack arrives damaged</td>
              </tr>
              <tr>
                <th scope="row">Photos in reviews</th>
                <td>They show results on real surfaces</td>
                <td>Before and after photos on the surface you want to clean</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>Work out the price per sponge</h2>
        <p>
          Add the delivery charge to the pack price, then divide by the number of sponges. For example, a pack of 4 at
          ₹240 with ₹40 delivery costs ₹280, or ₹70 a sponge. A pack of 30 at ₹600 with free delivery is ₹20 a sponge.
          The second pack costs more up front but much less per sponge.
        </p>
        <p>
          Compare sizes too. Two sponges at the same price are not equal value if one is half the size. If a listing
          gives no size in cm, ask the seller or pick another listing.
        </p>

        <h2>Which type do you need?</h2>
        <h3>Plain melamine block</h3>
        <p>
          A plain white block is the all-rounder: crayon and pencil on washable walls, scuffs on white rubber soles,
          finger marks on matte switch plates and small spots on suitable tiles. Use it damp with clean water, and cut
          it into smaller pieces for corners. Read{" "}
          <Link href="/guides/what-is-a-magic-eraser">what a magic eraser is and how it works</Link> if you are new to
          it.
        </p>
        <h3>Scrub-backed sponges</h3>
        <p>
          Some sponges join melamine foam to a scourer layer. The scourer is rougher than the foam, so check that the
          surface can take it before you use that side. For washing utensils, a regular kitchen sponge suited to the
          cookware is the better tool. Our{" "}
          <Link href="/guides/magic-eraser-vs-scrub-sponge">magic eraser vs scrub sponge guide</Link> covers which to
          use where.
        </p>
        <h3>Thin sheets and small cubes</h3>
        <p>
          Thin sheets and pre-cut cubes fit into tight spots, but they have less foam, so they wear through sooner. A
          standard block that you cut yourself usually gives you more pieces for the money.
        </p>

        <h2>How many sponges do you need?</h2>
        <p>
          A sponge wears down like a pencil eraser, so how long it lasts depends on the surface and how hard you rub.
          Small marks use very little foam, while a whole wall or rough tiles use more. If you have not used one before,
          start with a small pack. Once you know where it works in your home, a bigger pack brings the price per sponge
          down. See <Link href="/guides/how-long-does-a-magic-eraser-last">how long a magic eraser lasts</Link>.
        </p>

        <h2>Where to buy a magic eraser in India</h2>
        <ul>
          <li>
            <strong>Online marketplaces</strong> such as Amazon and Flipkart list many brands. Check the seller, the
            number of pieces, the size in cm and the return terms.
          </li>
          <li>
            <strong>Quick-commerce apps</strong> are handy when you need one today. Packs are usually small, so compare
            the price per sponge.
          </li>
          <li>
            <strong>Brand websites</strong> often show the full pack range and their own delivery and replacement
            policy.
          </li>
        </ul>

        <h2>Claims to be careful with</h2>
        <p>
          Melamine foam cleans by fine abrasion. Be wary of any listing that says it removes every stain or is safe on
          every surface. It is not right for skin, car paint, glossy or polished finishes, non-stick pans or screens. A
          good listing tells you where not to use it.
        </p>

        <h2>Hello Tidy packs and prices</h2>
        <p>
          These are our current packs, with the price per sponge worked out for you. Each sponge is plain white melamine
          foam, about 10 × 6 × 2 cm, and delivery is free across India.
        </p>
        <LivePackTable />
        <p>See the {productLink} page for photos, specs and where not to use it.</p>
      </>
    ),
    faqs: [
      {
        q: "How do I compare magic eraser prices?",
        a: "Divide the pack price, plus any delivery charge, by the number of sponges to get the price per sponge. Then compare the size in cm, because a bigger block gives you more foam for the same price.",
      },
      {
        q: "Are cheap magic erasers any good?",
        a: "A low pack price is not the same as good value. Check the size, the thickness and the price per sponge. Small or very thin pieces wear through faster, so a cheaper pack can cost more per clean.",
      },
      {
        q: "Is a magic sponge the same as a magic eraser?",
        a: "Yes. Magic eraser, magic sponge and melamine sponge are names for the same thing: a block of melamine foam that lifts marks with water and light pressure.",
      },
      {
        q: "Can I buy a magic eraser on Amazon or Flipkart?",
        a: "Yes. Many brands sell melamine sponges on Amazon, Flipkart and quick-commerce apps. Check the number of pieces, the size in cm, the delivery charge and the return terms before you order.",
      },
      {
        q: "Which magic eraser is best for walls?",
        a: "A plain white melamine block, used damp with clean water. Test a hidden spot first and use light pressure. Keep it off glossy enamel and chalky distemper.",
      },
    ],
  },
  {
    slug: "how-to-remove-holi-colour",
    title: "How to Remove Holi Colour from Walls, Floors and Tiles",
    metaTitle: "How to Remove Holi Colour from Walls and Floors",
    cardTitle: "Remove Holi colour from walls and floors",
    cover: {
      src: "/images/uses/guide-holi-colour.webp",
      alt: "Pink, green and yellow Holi powder on floor tiles and a painted wall, with a white sponge, brush and bucket",
    },
    description:
      "Get gulal and wet Holi colour off floor tiles, marble, painted walls and furniture. Brush off dry powder first, then clean surface by surface.",
    published: "2026-12-23",
    updated: "2026-12-23",
    readMinutes: 7,
    answer:
      "Sweep or vacuum dry gulal before using any water, because water spreads the dye. Then wipe tiles with a mild detergent solution, rinse and dry. On washable painted walls, try a barely damp cloth and then a spot-tested damp magic eraser for leftover marks. Keep acids off marble and never use melamine foam on skin.",
    worksOn: [
      "Glazed ceramic and vitrified tiles",
      "Spot-tested washable wall paint",
      "Plastic chairs and matte switch plates",
    ],
    avoidOn: ["Skin and hair", "Polished marble and granite", "Polished wood and glossy furniture"],
    related: ["how-to-remove-stains-from-walls", "how-to-clean-bathroom-tiles", "how-to-clean-switch-board"],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A soft broom or a vacuum cleaner for dry powder</li>
          <li>A bucket of water with a little mild dish soap or your usual floor cleaner</li>
          <li>Two soft cloths or a mop, one for washing and one for drying</li>
          <li>Rubber gloves, because some colours stain hands</li>
          <li>A small piece of the {magicSpongeLink} for leftover marks on suitable surfaces</li>
        </ul>
        <p>
          Clean the same day if you can. Fresh colour usually comes off more easily than colour that has dried in the
          sun or been walked into the floor.
        </p>

        <h2>Step 1: remove dry gulal before using water</h2>
        <p>
          Dry gulal is a powder, and water turns it into a dye that spreads into grout, paint and fabric. Sweep it up
          gently with a soft broom, or vacuum it. On walls and furniture, brush it off with a dry cloth or a soft brush.
          Shake doormats and cushion covers outside. Only start wet cleaning once the loose powder is gone.
        </p>

        <h2>Floor tiles</h2>
        <ol>
          <li>Mop with water and a little mild dish soap or floor cleaner, working in small sections.</li>
          <li>Change the water as soon as it looks coloured, so you don&apos;t spread the dye around.</li>
          <li>Rinse with clean water and dry the floor with a cloth.</li>
          <li>
            For a faint tint left on glazed ceramic or vitrified tiles, test a damp magic eraser on a hidden tile first.
            If the finish looks the same, use light pressure on the mark and rinse.
          </li>
        </ol>
        <p>
          Colour often settles in grout lines. Use a soft brush with your mild cleaner. Avoid wire brushes, which wear
          grout away. Our <Link href="/guides/how-to-clean-bathroom-tiles">tile and grout guide</Link> has more on
          grout.
        </p>

        <h2>Marble and natural stone floors</h2>
        <p>
          Marble, granite and kota stone need extra care. Keep vinegar, lemon and other acidic cleaners off them,
          because acids can etch the surface. Sweep the dry powder first, then wipe with clean water and a cleaner made
          for stone, and dry. Skip the magic eraser on polished stone, as it can dull the shine. If a deep stain stays
          on light marble, ask a stone polishing professional rather than scrubbing harder.
        </p>

        <h2>Painted walls</h2>
        <p>
          Brush off dry colour with a soft dry cloth first. Then check what paint you have. On washable emulsion, wipe
          with a barely damp cloth. For marks that remain, test a damp magic eraser in a hidden spot, let it dry and
          compare. If the paint looks unchanged, use the corner of the sponge with light pressure.
        </p>
        <p>
          On chalky distemper, stick to dry brushing. Water can lift this paint along with the colour, so a touch-up may
          be the better fix. Read our{" "}
          <Link href="/guides/how-to-remove-stains-from-walls">guide to removing stains from painted walls</Link> for
          each paint type. For exterior walls, follow the paint maker&apos;s cleaning advice.
        </p>

        <h2>Doors, switch boards and furniture</h2>
        <ul>
          <li>
            <strong>Switch boards:</strong> switch off the circuit at the MCB, brush off the powder and use a barely
            damp sponge on the plastic only, away from socket holes. See{" "}
            <Link href="/guides/how-to-clean-switch-board">how to clean a switch board safely</Link>.
          </li>
          <li>
            <strong>Plastic chairs and tables:</strong> wash with soapy water, rinse and dry. Try a damp magic eraser on
            leftover tint on matte plastic after a test.
          </li>
          <li>
            <strong>Polished wood and laminate:</strong> wipe with a soft, barely damp cloth and dry straight away. Keep
            melamine foam off polished and glossy finishes.
          </li>
          <li>
            <strong>Painted doors:</strong> treat them like walls. Check the finish, test first and use light pressure.
          </li>
        </ul>

        <h2>Clothes and fabric</h2>
        <p>
          Shake off dry colour outside first. Rinse the stained area from the back with cold water, then wash the item
          on its own, following the care label. Hot water can set some dyes, so start cold. Check the stain before
          drying, because heat from the sun or a dryer can make it harder to remove.
        </p>

        <h2>Skin and hair: no magic eraser</h2>
        <p>
          Never use a magic eraser or any melamine foam on skin. It is an abrasive and can hurt it. Wash with a mild
          soap and lukewarm water, and don&apos;t scrub hard. Oiling skin and hair before you play helps colour wash off
          later. If your skin or eyes feel irritated, rinse with clean water and see a doctor.
        </p>

        <h2>Before next Holi: make the clean-up easier</h2>
        <ul>
          <li>Play outdoors where you can, and keep a doormat and a bucket of water at the door.</li>
          <li>Cover sofas and chairs near the entrance with old sheets.</li>
          <li>Put masking tape over switch boards near the play area.</li>
          <li>Keep a dry broom handy so powder gets swept before anyone mops.</li>
        </ul>
      </>
    ),
    faqs: [
      {
        q: "How do I remove Holi colour from floor tiles?",
        a: "Sweep or vacuum the dry powder first. Then mop with water and a little mild detergent, changing the water often, rinse and dry. For a faint tint on glazed tiles, try a damp magic eraser after a hidden test.",
      },
      {
        q: "How do I get Holi colour off a wall without damaging the paint?",
        a: "Brush off dry colour with a soft cloth first. On washable paint, wipe with a barely damp cloth, then test a damp magic eraser in a hidden spot for marks that remain. On chalky distemper, dry brushing and a touch-up are safer.",
      },
      {
        q: "Can I use a magic eraser to remove Holi colour from skin?",
        a: "No. Melamine foam is abrasive and must never be used on skin. Wash with mild soap and lukewarm water instead, and see a doctor if your skin feels irritated.",
      },
      {
        q: "Will vinegar or lemon remove Holi colour from marble?",
        a: "Don't use them on marble. Acids like vinegar and lemon can etch marble and other natural stone. Use clean water and a cleaner made for stone, and ask a professional about a deep stain.",
      },
      {
        q: "How do I remove dried Holi colour?",
        a: "Brush off whatever is loose, then clean with mild soapy water. Dried colour may need a few gentle passes. Stop if the surface starts to change, and consider a touch-up on walls.",
      },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
