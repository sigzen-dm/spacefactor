/** Stand-in photos for the service pages (project photos under a navy wash) until each service has its own. */
export const SERVICE_IMG = [
  { src: "/images/projects/le-parque.jpg", pos: "50% 50%" },
  { src: "/images/projects/elenza-greenwood.jpg", pos: "50% 40%" },
  { src: "/images/projects/sun-footprints.jpg", pos: "30% 50%" },
  { src: "/images/projects/gamara-hills.jpg", pos: "50% 30%" },
  { src: "/images/projects/elenza-greenwood.jpg", pos: "50% 80%" },
  { src: "/images/projects/sun-footprints.jpg", pos: "80% 60%" },
];

export const serviceImg = (i: number) => SERVICE_IMG[((i % SERVICE_IMG.length) + SERVICE_IMG.length) % SERVICE_IMG.length];
