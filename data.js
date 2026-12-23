/* =====================================================================
   FAMILY TREE DATA — the ONLY file you need to touch to keep the tree
   up to date. Edit it, save, commit, and push to GitHub — the live site
   updates automatically (if you used GitHub Pages).

   HOW TO ADD A PERSON
   --------------------
   Copy one of the objects below inside the `people` array and fill it in.
   Only `id` and `name` are required — leave anything else out or blank.

     id          REQUIRED. A short unique code, e.g. "p17". Never reuse
                 an id, and never change an existing id (other people
                 refer to each other by id).
     name        REQUIRED. Full name shown on the card.
     birthYear   e.g. 1954
     deathYear   omit entirely if the person is living
     occupation  short text shown under the name, e.g. "Teacher"
     bio         a sentence or two shown in the pop-up when clicked
     photo       a URL to a photo. Leave as "" to show initials instead
     parentIds   array of parent ids, e.g. ["p1","p2"]. Leave as []
                 for the eldest generation you want to show
     spouseId    id of husband / wife / partner. Leave as "" if none

   HOW TO REMOVE A PERSON
   -----------------------
   Delete their object. Then remove their id from any parentIds/spouseId
   fields that still reference them.
===================================================================== */

const FAMILY_DATA = {
  familyName: "The Rivera Family",

  people: [
    // ---------- Generation 1 (founders) ----------
    {
      id: "p1",
      name: "Carlos Rivera",
      birthYear: 1938,
      deathYear: 2014,
      occupation: "Carpenter",
      bio: "Emigrated from Guadalajara in 1962 and built the family home with his own hands. Known for his dominoes nights and terrible jokes.",
      photo: "",
      parentIds: [],
      spouseId: "p2",
    },
    {
      id: "p2",
      name: "Elena Rivera",
      birthYear: 1941,
      deathYear: 2019,
      occupation: "Seamstress",
      bio: "Ran a small tailoring shop for 30 years. Famous in the family for her tamales at Christmas.",
      photo: "",
      parentIds: [],
      spouseId: "p1",
    },

    // ---------- Generation 2 ----------
    {
      id: "p3",
      name: "Miguel Rivera",
      birthYear: 1963,
      occupation: "Civil Engineer",
      bio: "Eldest son. Moved to Austin in 1990 and designed bridges across Texas for 25 years.",
      photo: "",
      parentIds: ["p1", "p2"],
      spouseId: "p4",
    },
    {
      id: "p4",
      name: "Sofia Alvarez",
      birthYear: 1965,
      occupation: "Nurse",
      bio: "Married into the family in 1988. Worked in pediatric care; loves gardening roses.",
      photo: "",
      parentIds: [],
      spouseId: "p3",
    },
    {
      id: "p5",
      name: "Ana Rivera",
      birthYear: 1967,
      occupation: "School Principal",
      bio: "Second child. Known for being the family peacemaker and organizing every reunion.",
      photo: "",
      parentIds: ["p1", "p2"],
      spouseId: "p6",
    },
    {
      id: "p6",
      name: "David Chen",
      birthYear: 1964,
      occupation: "Architect",
      bio: "Met Ana in college. Designed the extension on the family home in 2001.",
      photo: "",
      parentIds: [],
      spouseId: "p5",
    },
    {
      id: "p7",
      name: "Luis Rivera",
      birthYear: 1970,
      occupation: "Chef",
      bio: "Youngest son, runs a restaurant downtown. Still single and proud of it.",
      photo: "",
      parentIds: ["p1", "p2"],
      spouseId: "",
    },

    // ---------- Generation 3 ----------
    {
      id: "p8",
      name: "Camila Rivera",
      birthYear: 1990,
      occupation: "Product Designer",
      bio: "Miguel and Sofia's daughter. Designs apps for a living and the family website for fun.",
      photo: "",
      parentIds: ["p3", "p4"],
      spouseId: "p9",
    },
    {
      id: "p9",
      name: "James Park",
      birthYear: 1989,
      occupation: "Software Engineer",
      bio: "Married Camila in 2016. Met her at a hackathon.",
      photo: "",
      parentIds: [],
      spouseId: "p8",
    },
    {
      id: "p10",
      name: "Mateo Rivera",
      birthYear: 1993,
      occupation: "Musician",
      bio: "Miguel and Sofia's son. Plays bass in a touring band.",
      photo: "",
      parentIds: ["p3", "p4"],
      spouseId: "",
    },
    {
      id: "p11",
      name: "Isabella Chen",
      birthYear: 1995,
      occupation: "Doctor",
      bio: "Ana and David's only child. Followed her mother into public service, but in medicine.",
      photo: "",
      parentIds: ["p5", "p6"],
      spouseId: "",
    },

    // ---------- Generation 4 ----------
    {
      id: "p12",
      name: "Noah Park",
      birthYear: 2018,
      occupation: "",
      bio: "Camila and James's son. Loves dinosaurs.",
      photo: "",
      parentIds: ["p8", "p9"],
      spouseId: "",
    },
    {
      id: "p13",
      name: "Mia Park",
      birthYear: 2021,
      occupation: "",
      bio: "Camila and James's daughter. The youngest Rivera so far.",
      photo: "",
      parentIds: ["p8", "p9"],
      spouseId: "",
    },
  ],
};
