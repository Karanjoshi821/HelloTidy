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
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 7,
    answer:
      "For crayon, pencil or pen marks on washable painted walls, try a damp magic eraser and a light touch. Test a hidden spot first, then use the corner of the sponge on the mark and wipe with a soft cloth. Stop if paint colour comes off on the sponge or the finish changes.",
    worksOn: ["Washable matte emulsion after a spot test", "Crayon, pencil and light pen marks"],
    avoidOn: ["Glossy enamel", "Chalky distemper", "Delicate wallpaper"],
    related: ["how-to-remove-stains-from-walls", "how-to-use-magic-eraser-sponge"],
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
          <Link href="/guides/how-to-remove-stains-from-walls">guide to cleaning stains on painted walls</Link>.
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
      "how-to-clean-switch-board",
      "how-to-clean-bathroom-tiles",
      "how-to-clean-white-shoes",
    ],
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
    metaTitle: "How to Clean a Switch Board Safely at Home",
    cardTitle: "Clean a switch board safely",
    cover: {
      src: "/images/uses/guide-switch-board.webp",
      alt: "White modular switch board on a sage wall with a white sponge on the shelf below",
    },
    description:
      "Learn how to clean a switch board safely, lift black finger marks from plastic and tell surface dirt from yellowing that may stay.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 6,
    answer:
      "Switch off the circuit at the MCB before cleaning a switch board, or use the mains switch if you cannot identify the right breaker. Start with a dry cloth and use a well-squeezed, barely damp sponge only on suitable exterior plastic, away from socket holes and gaps. Wipe the board dry and wait until it is fully dry before switching the power back on.",
    worksOn: ["Intact matte plastic faceplates", "Grey or black finger marks"],
    avoidOn: ["Sockets and openings", "Glossy or printed finishes", "Loose or damaged fittings"],
    related: ["how-to-use-magic-eraser-sponge", "how-to-remove-stains-from-walls"],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A soft, dry microfibre cloth for dust</li>
          <li>A second clean, dry cloth to wipe the plastic afterwards</li>
          <li>Clean water in a small bowl kept away from the board</li>
          <li>A small piece of melamine foam, such as the {productLink}, for marks on suitable plastic</li>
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
    metaTitle: "How to Clean Bathroom Tiles and Grout",
    cardTitle: "Clean bathroom tiles and grout",
    cover: {
      src: "/images/uses/guide-bathroom-tiles.webp",
      alt: "Light ceramic bathroom tiles beside a basin with a white sponge on the counter",
    },
    description:
      "Learn how to clean bathroom tiles and grout, lift soap scum and light hard water marks, and choose a suitable cleaner for stubborn limescale.",
    published: "2026-12-12",
    updated: "2026-12-12",
    readMinutes: 7,
    answer:
      "For weekly bathroom tile cleaning, use a soft cloth or mop and a cleaner suitable for your tiles, then rinse and dry. A damp magic eraser can help with a small patch of soap scum or light hard water film on a suitable spot-tested finish. For thick limescale, choose a descaler approved for the tile and grout, and keep acidic cleaners off marble and other natural stone.",
    worksOn: [
      "Spot-tested matte ceramic or vitrified tiles",
      "Small patches of soap scum",
      "Sound grout after a spot test",
    ],
    avoidOn: ["Glossy or polished tiles", "Marble and polished stone", "Loose or crumbling grout"],
    related: ["how-to-remove-hard-water-stains", "how-to-use-magic-eraser-sponge"],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A soft cloth for wall tiles and a mop for the floor</li>
          <li>A second cloth, floor wiper or squeegee for drying</li>
          <li>Clean water, a bucket and a cleaner that suits your tile and grout</li>
          <li>A soft nylon brush for sound grout</li>
          <li>Gloves, plus a cut piece of the {productLink} if a stubborn spot passes the test</li>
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
    related: ["how-to-remove-crayon-from-walls", "how-to-clean-switch-board", "what-is-a-magic-eraser"],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>Two soft microfibre cloths, one for cleaning and one for drying</li>
          <li>A bowl of clean water and, if the paint maker allows it, a mild cleaner</li>
          <li>A small piece of the {productLink} for marks on suitable matte paint</li>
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
          <Link href="/guides/how-to-clean-bathroom-tiles#kitchen-tiles">steps for greasy kitchen tiles</Link>.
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
    related: ["what-is-a-magic-eraser", "how-to-use-magic-eraser-sponge", "how-to-remove-stains-from-walls"],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>A soft shoe brush and two clean, light-coloured cloths</li>
          <li>A bowl of cold water and a little mild soap for washable fabric and laces</li>
          <li>A small piece of the {productLink} for scuffed white rubber</li>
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
    related: ["how-to-clean-bathroom-tiles", "what-is-a-magic-eraser", "how-to-use-magic-eraser-sponge"],
    body: () => (
      <>
        <h2>What you need</h2>
        <ul>
          <li>Soft microfibre cloths and clean water for wiping, rinsing and drying</li>
          <li>A small piece of the {productLink} for a light film on a suitable surface</li>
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
    related: ["how-to-use-magic-eraser-sponge", "how-to-remove-stains-from-walls", "how-to-clean-white-shoes"],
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
                <Link href="/guides/how-to-remove-hard-water-stains">hard water stains</Link> and care for{" "}
                <Link href="/guides/how-to-clean-bathroom-tiles#kitchen-tiles">greasy kitchen tiles</Link>.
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
                <Link href="/guides/how-to-use-magic-eraser-sponge">guide to using a magic eraser sponge</Link>.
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
];

export function getGuide(slug: string): Guide | undefined {
  return guides.find((g) => g.slug === slug);
}
