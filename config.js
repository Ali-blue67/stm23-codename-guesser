/* =========================================================================
   STM23 WISHLIST CODENAME — settings you can edit
   ========================================================================= */
window.STM23_CONFIG = {
  /* 1) Paste your Google Apps Script "Web app" URL here (see README.md).
        Leave it empty to run in demo mode (nothing gets saved). */
  appsScriptUrl: "https://script.google.com/macros/s/AKfycbwRMKgG7azC50ccPuWUwS1XhDdj12UApp8E5XZ0dXX5JXezjP5PaeVx6yh_VQXw1mVFSw/exec",

  /* 2) Folder where the face images live. Name each file after the person,
        e.g. "faces/fritz-joaquin-abas.png" (full list in faces/README.md). */
  facesFolder: "faces/",

  /* File types the site will look for, in this order. */
  imageExtensions: ["png", "webp", "svg", "jpg", "jpeg"],

  /* Bump this number after replacing a photo so phones don't show the old one. */
  imageVersion: 1,

  /* Adds a thin white outline around real face photos automatically.
     Set to false if your PNGs already have a white outline. */
  autoWhiteOutline: true,

  /* QR code shown on the Results tab. Save a square image at this path.
     Until the file exists, a placeholder box is shown instead. */
  qrImage: "assets/qr-code.png",

  /* Optional: your site's address, printed under the QR code. */
  siteUrl: "https://ali-blue67.github.io/stm23-codename-guesser/",

  /* Set to false to hide the Results tab content until the big reveal. */
  showResults: true,

  /* How often the Results tab refreshes itself while open (seconds). */
  resultsRefreshSeconds: 60,

  codenames: [
    "Pritong talong",
    "Mayor ng Sitio Malamig",
    "KFC a walang manok",
    "Taga-hawak ng extension chord",
    "Anak ni Mang Inasal",
    "Nosi nosi balasi",
    "Pangalawang asawa ng electric fan",
    "Walang ambag",
    "Secretary ng samahan ng Marites",
    "Siomai Rice na walang toyo",
    "Candido Tirona Hall",
    "Certified Tambay sa 7-11",
    "Ali",
    "Nawawalang Tupperware ni Mama",
    "Puyat-maxxing ng bayan",
    "Manong na may dalang Monoblock",
    "May crush saakin",
    "Taga-patay ng ilaw sa classroom",
    "Prinsipe ng ginisang Monggo",
    "Piso wifi",
    "Kabit ni Hiraya",
    "Amir",
    "Huling Piraso ng bigas",
    "Asong may utang sa G-cash",
    "Reyna ng CR",
    "Hindi kasali sa ambagan",
    "Kenner keme keme kenner keme",
    "Most wanted Criminal",
    "Siomai na may trust issues",
    "Anak ng kapitbahay na maingay",
    "Taga bantay ng videoke",
    "Piso print"
  ],

  people: [
    "Fritz Joaquin Abas",
    "Geniel Angelo Baloja",
    "Cassandra Ysabelle Blancaflor",
    "Drake Loubert Calbayar",
    "Sarrah Thea Camiloza",
    "Jeriah Cody Capin",
    "Josiah Catabay",
    "Gabriel John Anthony Dela Cruz",
    "Alianne Francine Dimaala",
    "Nathaniel Domingo",
    "Lana Laurent Fajayo",
    "Eliezer Florentino",
    "Adrian Luis Gayamo",
    "Raeanne Margret Gonzales",
    "Mary Amanda Nathalie Guarin",
    "Evan Rhupert Gutierrez",
    "Seth Emmanuel Juaneza",
    "Sandy Agatha Laroza",
    "Haley Rose Ling",
    "Axel Carmel Masungsong",
    "Andrea Ellise Matabang",
    "Ivan Oprenario",
    "Ryanne Denise Purificacion",
    "Mary Sheriann Rose Quintanilla",
    "John Dansel Raypan",
    "Alioth Gabriel Rubite",
    "Thristan Jacob Santos",
    "Eliana Kane Samson",
    "Katsumi Shibata",
    "Roesia Mikayla Tugaon",
    "Amir Ali Zabihi",
    "Sir PJ"
  ]
};
