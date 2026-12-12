import { buildUseLandingMetadata, UseLandingPage } from "@/components/product/use-landing-page";
import { useCaseLandings } from "@/config/products";

const landing = {
  ...useCaseLandings.walls,
  heading: "Magic Eraser for Walls",
  imageAlt: "A white magic eraser sponge held against crayon marks on a painted wall",
  intro:
    "A magic eraser can lift crayon, pencil, pen, scuff and hand marks from suitable washable painted walls with just water. Spot-test it on a hidden patch first and let the paint dry before you clean the mark.",
  marks: {
    title: "What it removes from walls",
    items: [
      {
        title: "Crayon",
        text: "Start with one end of the scribble and use the corner of the sponge to lift the wax. Rinse the sponge when colour builds up on it.",
      },
      {
        title: "Pencil and colour pencil",
        text: "Follow the line with a narrow edge of the sponge. If the pencil has left a groove, the surface mark may fade while the groove remains.",
      },
      {
        title: "Pen",
        text: "Try a short, light pass first. A fresh mark may lift, while ink that has soaked into the paint can leave a faint line behind.",
      },
      {
        title: "Scuffs",
        text: "Try it on small grey scuffs from shoes or furniture. Check whether the mark is sitting on the surface or whether the paint has been scraped.",
      },
      {
        title: "Hand marks",
        text: "For smudges around doorways and other spots hands touch often, start with a soft cloth. Try the sponge on small marks that remain after wiping.",
      },
    ],
  },
  surfaces: {
    title: "Which wall paints are safe",
    items: [
      {
        title: "Washable matte emulsion",
        text: "Check the paint maker's care instructions and test a small hidden spot on the same wall. Wait for the patch to dry and look at it from the side as well as straight on. Even matte paint can change sheen.",
      },
      {
        title: "Distemper",
        text: "Start with gentle dry dusting. If the surface feels chalky or leaves colour on the cloth, leave it alone. Consider a damp spot test only if you know the distemper is washable and the cloth picks up no paint.",
      },
      {
        title: "Glossy enamel",
        text: "Avoid using the sponge on glossy enamel. The foam can dull the shine, leaving a patch that catches the light. Follow the paint maker's instructions for wiping the finish with a soft cloth.",
      },
      {
        title: "Wallpaper",
        text: "Check the wallpaper maker's care instructions first. Use only the methods they recommend, especially on uncoated paper, textured finishes or around seams where moisture can get in.",
      },
    ],
  },
  steps: {
    title: "How to use it on a wall",
    items: [
      {
        title: "Dust the area.",
        text: "Use a soft, dry cloth to pick up loose dust around the mark. For an ordinary smudge on washable paint, see if a barely damp cloth lifts it first.",
      },
      {
        title: "Wet and squeeze the sponge.",
        text: "Dip it in clean water and squeeze out the excess without twisting. It should be damp enough to wipe with no drips running down the wall.",
      },
      {
        title: "Spot-test on the same wall.",
        text: "Try a light stroke behind a door or piece of furniture. Let the spot dry fully, then check for a change in colour, shine or texture.",
      },
      {
        title: "Rub the mark gently.",
        text: "Use the sponge corner for a small mark and start with a few light strokes. Wipe the spot with a soft cloth and check it before rubbing again.",
      },
      {
        title: "Let it dry and check.",
        text: "Look at the wall in ordinary daylight. If the mark has faded and the paint looks the same, you can try another light pass on the remaining spot.",
      },
    ],
  },
  stop: "Stop if paint colour transfers to the sponge or a dull, shiny or lighter patch appears. Let the area dry and leave it alone if the finish has changed. For routine wall cleaning, use the method the paint maker recommends.",
  guideSlugs: ["how-to-remove-crayon-from-walls", "how-to-use-magic-eraser-sponge", "how-to-remove-stains-from-walls"],
  faqs: [
    {
      q: "Is a magic eraser safe on painted walls?",
      a: "Before you use a magic eraser on walls, check that the paint is a washable matte finish. Test a hidden patch and check it once dry. If the colour or sheen has changed, use the paint maker's recommended cleaning method.",
    },
    {
      q: "Will a magic eraser remove paint?",
      a: "It can lift paint or change the finish because melamine foam is a fine abrasive. A light touch on a small mark limits how much paint you rub. Stop as soon as the sponge picks up the wall colour.",
    },
    {
      q: "Does it work on distemper?",
      a: "It depends on the paint. Chalky or older distemper can rub off easily, so start with a dry cloth. If you can confirm the finish is washable and the cloth stays clean, test a hidden patch before doing any more.",
    },
    {
      q: "Can it remove wall stains from oil?",
      a: "For oil, start with the wall stain remover or grease-cleaning method the paint maker recommends. A magic eraser is better suited to small surface marks. If oil has soaked into the paint, repeated rubbing can damage the finish while the stain stays visible.",
    },
    {
      q: "How many walls can one sponge clean?",
      a: "It depends on the size and number of the marks and how quickly the foam wears. Use a corner for small marks, rinse it as it picks up grime, and reuse it while the foam holds together. Think in spots when deciding how much sponge you need.",
    },
  ],
};

export function generateMetadata() {
  return buildUseLandingMetadata(
    landing,
    "Magic Eraser for Walls: Remove Marks with Water",
    "Lift crayon, pencil, pen and scuff marks from washable painted walls with water. Spot-test first.",
  );
}

export default function WallsPage() {
  return <UseLandingPage landing={landing} />;
}
