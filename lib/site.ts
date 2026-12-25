// Shared by server and client components, so it stays out of any "use client" file.
export const navLinks = [
  { href: "/plan", text: "The plan" },
  { href: "/ideas", text: "Ideas" },
  { href: "/access", text: "Access" },
  { href: "/explore", text: "Explore in 3D" },
  { href: "/people", text: "People" },
];

export const DISPLAY_KEY = "kakilima-display";

// Runs before first paint (see layout) so the saved size and contrast apply without a flash.
export const displayInitScript = `try{var s=JSON.parse(localStorage.getItem("${DISPLAY_KEY}")||"{}");var d=document.documentElement;if(s.size)d.dataset.textSize=s.size;if(s.contrast)d.dataset.contrast="high";}catch(e){}`;
