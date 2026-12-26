/** The large photo of each tour: homepage cards below 900px and the top of the
 *  tour page, so the photo a guest taps is the one that opens. `width`
 *  over 100% crops the right edge away. `ratio` = width / height of the original. */
export const TOUR_PHOTOS: Record<string, { src: string; pos: string; ratio: number; width?: string }> = {
  castle: { src: '/images/prague-castle-best.jpg', pos: '46% 50%', ratio: 1.5 },
  oldtown: { src: '/images/old-town-square-horse-carriage-dusk.jpg', pos: '40% 22%', ratio: 1.5, width: '114%' },
  custom: {
    src: '/images/couple-watching-vltava-prague-castle-cloudy-pixabay-original-name__tomasha73-bench-7227972_1920.jpg',
    pos: '40% 60%',
    ratio: 1.5,
  },
  hidden: { src: '/images/blog-night-prague-min.jpg', pos: '50% 58%', ratio: 0.75 },
  german: { src: '/images/prague-thousands-towers-sunset.jpg', pos: '42% 60%', ratio: 1.5 },
  havel: { src: '/images/havel-tour.jpg', pos: '62% 40%', ratio: 1.09 },
};
