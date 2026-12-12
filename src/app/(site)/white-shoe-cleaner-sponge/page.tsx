import { buildUseLandingMetadata, UseLandingPage } from "@/components/product/use-landing-page";
import { useCaseLandings } from "@/config/products";

const landing = {
  ...useCaseLandings.shoes,
  heading: "White Shoe Cleaner Sponge",
  imageAlt: "A white magic eraser sponge being used on a white sneaker",
  intro:
    "Use a damp magic eraser to lift scuffs and surface dirt from white rubber soles and midsole edges. It can also help on smooth synthetic or leather-look uppers after a spot test. Use light pressure and keep it away from suede and nubuck.",
  marks: {
    title: "What it cleans on white shoes",
    items: [
      {
        title: "Dark scuffs on sole edges",
        text: "Use the corner of the sponge to follow a narrow black or grey scuff. Work on a small stretch of rubber at a time so you can see how it responds.",
      },
      {
        title: "Dust and grime on midsoles",
        text: "Brush away loose dirt before wiping the white band between the upper and the tread. A damp sponge can help lift the grey film that remains on suitable smooth rubber.",
      },
      {
        title: "Marks on smooth uppers",
        text: "On a suitable synthetic or leather-look upper, try a light pass over a small scuff after spot-testing. Keep the sponge away from printed logos and glossy panels.",
      },
      {
        title: "Yellowing and worn patches",
        text: "Surface dirt can make a white sole look darker. If the rubber itself has yellowed, or the surface has worn away, more rubbing can wear the area further.",
      },
    ],
  },
  surfaces: {
    title: "Which shoe materials can you clean?",
    items: [
      {
        title: "Rubber soles and midsole edges",
        text: "Start here, especially on a smooth white rubber edge. If the midsole has a painted or glossy finish, check the shoe maker's care instructions. Test a hidden spot and wait for it to dry before moving to the visible edge.",
      },
      {
        title: "Smooth synthetic or leather-look uppers",
        text: "If the shoe maker allows damp cleaning, try a small spot with very light pressure. Check the colour and sheen after it dries. For genuine leather, follow the maker's care instructions, especially if the surface is coated or polished.",
      },
      {
        title: "Canvas and mesh",
        text: "Use a soft cloth first. If you try the sponge, test it in a hidden spot and use a very light touch. It may only lighten the mark, and rubbing can rough up the fibres or make the fabric look fuzzy.",
      },
      {
        title: "Suede and nubuck",
        text: "Keep the sponge off both materials, including small trims around the heel or toe. Follow the shoe maker's instructions and use a brush made for the material if recommended.",
      },
    ],
  },
  steps: {
    title: "How to clean white shoe soles",
    items: [
      {
        title: "Knock off loose dirt.",
        text: "Tap the soles together outdoors, then use a soft brush or dry cloth to clear grit from the edge. Let wet mud dry before brushing.",
      },
      {
        title: "Wet and squeeze the sponge.",
        text: "Dip it in clean water and squeeze out the excess without twisting. Use a damp corner so you can work close to the seam without soaking the upper.",
      },
      {
        title: "Test, then rub the sole edge lightly.",
        text: "Check a small hidden part of the rubber edge and let the test patch dry. If the finish looks the same, work on the scuff in short strokes.",
      },
      {
        title: "Wipe the sole with a soft cloth.",
        text: "Lift away the loosened dirt and any bits of foam. Rinse the sponge if it gets dirty and squeeze it again before moving around the sole.",
      },
      {
        title: "Let the shoes air-dry.",
        text: "Leave the pair in a ventilated spot away from direct heat. Once the shoes are dry, you can see whether any marks need a second light pass.",
      },
    ],
  },
  stop: "Stop if the shoe's colour comes off onto the sponge, the finish goes dull or the fabric starts to look fuzzy. Check the area once it dries. If the mark is still there and the surface has changed, leave it alone.",
  guideSlugs: ["how-to-use-magic-eraser-sponge", "how-to-clean-white-shoes"],
  faqs: [
    {
      q: "Can I use a magic eraser on white sneakers?",
      a: "Yes, start with white rubber soles and midsole edges. Test a hidden patch first, then use light pressure. Check what the upper and trims are made from before you use the sponge anywhere else.",
    },
    {
      q: "Does it work on canvas shoes?",
      a: "It may lighten a surface mark, but canvas can turn fuzzy if rubbed. Try a soft cloth first, and if you use the sponge, do a hidden spot test and stop if the weave starts to look rough.",
    },
    {
      q: "Will it damage leather?",
      a: "Melamine foam can dull or wear some finishes. Follow the maker's instructions for genuine leather. On a smooth synthetic leather-look surface that allows damp cleaning, check a hidden spot for colour transfer or a change in sheen.",
    },
    {
      q: "Can I use it on suede?",
      a: "No. Keep it away from suede and nubuck. Follow the shoe maker's cleaning instructions for those materials, even if they only make up a small trim on the shoe.",
    },
    {
      q: "How do I keep white soles clean?",
      a: "Brush off dry dirt when you get home and wipe the rubber edges with a damp cloth when they need it. Save the sponge for stubborn surface scuffs after a spot test, and let the shoes dry before storing them.",
    },
  ],
};

export function generateMetadata() {
  return buildUseLandingMetadata(
    landing,
    "White Shoe Cleaner Sponge for Scuffed Soles",
    "Clean scuffs off white rubber soles and midsole edges with a damp magic eraser sponge. Spot-test first.",
  );
}

export default function ShoesPage() {
  return <UseLandingPage landing={landing} />;
}
