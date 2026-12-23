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

   PENDING NAMES (left out for now — add them whenever ready)
   -------------------------------------------------------------
     - Easso Chacko's wife (generation 0)
     - MC Varghese's wife
     - Sajeev Varghese's wife
     - MC Varghese's 4th child (a daughter) and her husband
     - MC Thomas's wife
     - Shibi's husband
     - Easso Chacko's 4th and 5th children (not yet named at all)
   To add any of these: give them a new id, set their parentIds/spouseId
   to link them in, and (for a spouse) set the existing person's spouseId
   to point back at the new id.
===================================================================== */

const FAMILY_DATA = {
  familyName: "Easso Chacko Family",

  people: [
    // ---------- Generation 0 ----------
    { id: "p1", name: "Easso Chacko", parentIds: [], spouseId: "" },
    // Easso Chacko's wife — name pending

    // ---------- Generation 1 (children of Easso Chacko) ----------
    { id: "p3", name: "MC Varghese", parentIds: ["p1"], spouseId: "" },
    // MC Varghese's wife — name pending

    { id: "p9", name: "MC Thomas", parentIds: ["p1"], spouseId: "" },
    // MC Thomas's wife — name pending

    { id: "p16", name: "MC Mathew", parentIds: ["p1"], spouseId: "p33" },
    { id: "p33", name: "Eliyamma", parentIds: [], spouseId: "p16" },

    // (4th and 5th children of Easso Chacko — names pending)

    { id: "p23", name: "Baby MC", parentIds: ["p1"], spouseId: "p24" },
    { id: "p24", name: "Saly Baby", parentIds: [], spouseId: "p23" },

    { id: "p27", name: "Moly Elias", parentIds: ["p1"], spouseId: "p28" },
    { id: "p28", name: "TK Elias", parentIds: [], spouseId: "p27" },

    // ---------- Generation 2: MC Varghese's children ----------
    { id: "p4", name: "Georgekutty", parentIds: ["p3"], spouseId: "p5" },
    { id: "p5", name: "Alice", parentIds: [], spouseId: "p4" },

    { id: "p6", name: "Sunny", parentIds: ["p3"], spouseId: "p7" },
    { id: "p7", name: "Jessy", parentIds: [], spouseId: "p6" },

    { id: "p8", name: "Sajeev Varghese", parentIds: ["p3"], spouseId: "" },
    // Sajeev Varghese's wife — name pending

    // (MC Varghese's 4th child, a daughter, and her husband — names pending)

    // ---------- Generation 2: MC Thomas's children ----------
    { id: "p10", name: "Shibu", parentIds: ["p9"], spouseId: "p11" },
    { id: "p11", name: "Nisha", parentIds: [], spouseId: "p10" },

    { id: "p12", name: "Shinoj", parentIds: ["p9"], spouseId: "p13" },
    { id: "p13", name: "Mini", parentIds: [], spouseId: "p12" },

    { id: "p14", name: "Shiju", parentIds: ["p9"], spouseId: "" },
    // not yet married

    { id: "p15", name: "Shibi", parentIds: ["p9"], spouseId: "" },
    // Shibi's husband — name pending

    // ---------- Generation 2: MC Mathew's children ----------
    { id: "p17", name: "Babu Mathew", parentIds: ["p16"], spouseId: "p18" },
    { id: "p18", name: "Jolly Babu", parentIds: [], spouseId: "p17" },

    { id: "p19", name: "Jiji Mathew", parentIds: ["p16"], spouseId: "p20" },
    { id: "p20", name: "Litty Jiji", parentIds: [], spouseId: "p19" },

    { id: "p21", name: "Biju Mathew", parentIds: ["p16"], spouseId: "p22" },
    { id: "p22", name: "Shani Biju", parentIds: [], spouseId: "p21" },

    // ---------- Generation 2: Baby MC & Saly Baby's children ----------
    { id: "p25", name: "Sebi", parentIds: ["p23", "p24"], spouseId: "p26" },
    { id: "p26", name: "Sarga", parentIds: [], spouseId: "p25" },

    // ---------- Generation 2: Moly Elias & TK Elias's children ----------
    { id: "p29", name: "Biju", parentIds: ["p27", "p28"], spouseId: "p30" },
    { id: "p30", name: "Anju", parentIds: [], spouseId: "p29" },

    { id: "p31", name: "Sicy Thomas", parentIds: ["p27", "p28"], spouseId: "p32" },
    { id: "p32", name: "Jijo Thomas", parentIds: [], spouseId: "p31" },

    // ---------- Generation 3: Babu Mathew & Jolly Babu's children ----------
    { id: "p34", name: "Jency Babu", parentIds: ["p17", "p18"], spouseId: "p35" },
    { id: "p35", name: "Aiwin Enassu", parentIds: [], spouseId: "p34" },

    { id: "p36", name: "Jesny Babu", parentIds: ["p17", "p18"], spouseId: "p37" },
    { id: "p37", name: "Basil Babu", parentIds: [], spouseId: "p36" },

    // ---------- Generation 3: Jiji Mathew & Litty Jiji's children ----------
    { id: "p38", name: "Basil Jiji", parentIds: ["p19", "p20"], spouseId: "p39" },
    { id: "p39", name: "Shilu James", parentIds: [], spouseId: "p38" },

    { id: "p40", name: "Alphy Jiji", parentIds: ["p19", "p20"], spouseId: "" },
    // not yet married

    // ---------- Generation 3: Biju Mathew & Shani Biju's children ----------
    { id: "p41", name: "Basil Biju", parentIds: ["p21", "p22"], spouseId: "" },
    { id: "p42", name: "Biyona Biju", parentIds: ["p21", "p22"], spouseId: "" },
  ],
};
