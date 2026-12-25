// Shared by server and client components, so it stays out of any "use client" file.
export const navLinks = [
  { href: "/jalan-kita", text: "Jalan Kita" },
  { href: "/oku-safety", text: "OKU safety" },
  { href: "/clean-energy", text: "Clean energy" },
];

export const footerLinks = [
  { href: "/ideas", text: "Map of ideas" },
  { href: "/courtyard-flats", text: "Courtyard flats" },
  { href: "/worth-it", text: "Is it worth the money?" },
  { href: "/nuclear-101", text: "Nuclear crash course" },
  { href: "/people", text: "People" },
  { href: "/explore", text: "Explore in 3D" },
  { href: "/early-days", text: "Early days" },
  { href: "/about", text: "About" },
];

export const DISPLAY_KEY = "kakilima-display";

// Runs before first paint (see layout) so the saved size and contrast apply without a flash.
export const displayInitScript = `try{var s=JSON.parse(localStorage.getItem("${DISPLAY_KEY}")||"{}");var d=document.documentElement;if(s.size)d.dataset.textSize=s.size;if(s.contrast)d.dataset.contrast="high";}catch(e){}`;
