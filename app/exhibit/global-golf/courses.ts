/*
 * Global Golf: courses. Each course is MoMath (tee and final hole) plus eight
 * stops: nine holes. Visitor-facing words live here, apart from the game logic.
 * Ported from the Global Golf v4 prototype (old-prototype/js/golf-courses.js).
 */

export type Stop = {
  id: string;
  short: string;
  title: string;
  place: string;
  lat: number;
  lon: number;
  idea: string;
  text: string;
};

export type Course = { id: string; name: string; tagline: string; stops: Stop[] };

export const HOME: Stop = {
  "id": "momath",
  "short": "MoMath NYC",
  "title": "National Museum of Mathematics",
  "place": "New York City, USA",
  "lat": 40.7403,
  "lon": -73.995,
  "text": "The home of Global Golf, at 635 Sixth Avenue in Manhattan, where MoMath opened its new galleries in 2026. Every course on this page tees off here and plays its way home.",
  "idea": "Where every course begins and ends"
};

export const COURSES: Course[] = [
  {
    "id": "architecture",
    "name": "Mathematics in architecture",
    "tagline": "Eight buildings, each with an idea built in.",
    "stops": [
      {
        "id": "beijing",
        "short": "Beijing",
        "title": "Temple of Heaven",
        "place": "Beijing, China · 1420",
        "lat": 39.8822,
        "lon": 116.4066,
        "idea": "Circles, squares, and counting in nines",
        "text": "Ming builders gave heaven a circle and earth a square, then counted in nines. On the Circular Mound Altar, rings of 9, 18, 27 … 81 stones surround a single centre stone: an arithmetic sequence you can walk across. Here emperors prayed at the winter solstice for the coming harvest."
      },
      {
        "id": "agra",
        "short": "Agra",
        "title": "Taj Mahal",
        "place": "Agra, India · 1632–1653",
        "lat": 27.1751,
        "lon": 78.0421,
        "idea": "Mirror symmetry and proportion",
        "text": "Fold the Taj Mahal along its central axis and the two halves match: mirror symmetry, repeated in the four quarters of its garden and the eight-sided rooms inside. Its builders worked from a modular grid, so heights and widths keep simple ratios. Shah Jahan raised it as a tomb for Mumtaz Mahal."
      },
      {
        "id": "istanbul",
        "short": "Istanbul",
        "title": "Hagia Sophia",
        "place": "Istanbul, Türkiye · 537",
        "lat": 41.0086,
        "lon": 28.9802,
        "idea": "Triangles drawn on a sphere",
        "text": "How do you rest a round dome on a square room? The geometers Anthemius of Tralles and Isidore of Miletus used pendentives: four curved triangles cut from a larger sphere. Triangles on a sphere are the geometry of this game, too. For nine centuries this was the great church of Byzantium."
      },
      {
        "id": "giza",
        "short": "Giza",
        "title": "Great Pyramid",
        "place": "Giza, Egypt · about 2560 BCE",
        "lat": 29.9792,
        "lon": 31.1342,
        "idea": "A slope set by a ratio",
        "text": "Egyptian builders fixed a slope with a recipe called the seked: 5½ palms across for every 7 palms up. Held over some 2.3 million blocks, that one ratio makes the base perimeter almost exactly 2π times the height. The sides face true north to within a small fraction of a degree. It was the tomb of the pharaoh Khufu."
      },
      {
        "id": "granada",
        "short": "Granada",
        "title": "The Alhambra",
        "place": "Granada, Spain · 13th–14th century",
        "lat": 37.1761,
        "lon": -3.5881,
        "idea": "Seventeen ways to repeat a pattern",
        "text": "Nasrid craftsmen covered these palace walls with tilings that repeat by sliding, turning, and reflecting. Mathematicians later proved there are exactly 17 such symmetry types; most of them, and by some counts all, appear here. M.C. Escher sketched the tiles in 1936, and tilings filled his art from then on."
      },
      {
        "id": "sydney",
        "short": "Sydney",
        "title": "Sydney Opera House",
        "place": "Sydney, Australia · 1973",
        "lat": -33.8568,
        "lon": 151.2153,
        "idea": "Every shell cut from one sphere",
        "text": "Jørn Utzon’s roof could not be built until he saw that every shell could be cut from the surface of a single sphere, about 75 metres in radius. The same curvature everywhere meant the ribs could be cast from repeating moulds. The edges of those shells are arcs of circles on a sphere, close cousins of your ball’s path."
      },
      {
        "id": "chichen",
        "short": "Chichén Itzá",
        "title": "El Castillo",
        "place": "Chichén Itzá, Mexico · 9th–12th century",
        "lat": 20.6843,
        "lon": -88.5678,
        "idea": "A calendar you can climb",
        "text": "Four stairways of 91 steps, plus the platform on top, make 365: one for each day of the year. The Maya counted in twenties and wrote a symbol for zero. They set this pyramid so that near the equinoxes its stepped corners cast a rippling shadow, like a serpent, down the northern stair."
      },
      {
        "id": "montreal",
        "short": "Montréal",
        "title": "The Biosphère",
        "place": "Montréal, Canada · 1967",
        "lat": 45.5142,
        "lon": -73.5316,
        "idea": "A dome made of shortest paths",
        "text": "Buckminster Fuller’s dome for Expo 67 is a sphere 76 metres across, drawn in straight steel struts. Its triangles follow geodesics, the shortest paths on a sphere, which is exactly what a great circle is. Triangles keep the frame rigid, and a sphere encloses the most space for the least surface."
      }
    ]
  },
  {
    "id": "women",
    "name": "Women of mathematics",
    "tagline": "Eight mathematicians, and where their ideas took shape. The long course.",
    "stops": [
      {
        "id": "alexandria",
        "short": "Alexandria",
        "title": "Hypatia",
        "place": "Alexandria, Egypt · about 355–415",
        "lat": 31.2001,
        "lon": 29.9187,
        "idea": "Slices of a cone",
        "text": "Hypatia taught mathematics and astronomy to students from across the Mediterranean. She wrote commentaries on Apollonius’s Conics, the study of the circles, ellipses, parabolas, and hyperbolas cut from a cone, and on the Arithmetica of Diophantus. She is the earliest woman mathematician whose life is reasonably well recorded."
      },
      {
        "id": "hampton",
        "short": "Hampton, Virginia",
        "title": "Katherine Johnson",
        "place": "Hampton, Virginia, USA · 1918–2020",
        "lat": 37.0862,
        "lon": -76.3809,
        "idea": "Checking the orbit by hand",
        "text": "At NASA’s Langley Research Center, Katherine Johnson calculated trajectories and launch windows for the first American spaceflights. Before he orbited the Earth in 1962, John Glenn asked that she check the computer’s numbers herself."
      },
      {
        "id": "stockholm",
        "short": "Stockholm",
        "title": "Sofya Kovalevskaya",
        "place": "Stockholm, Sweden · 1850–1891",
        "lat": 59.3293,
        "lon": 18.0686,
        "idea": "The mathematics of a spinning top",
        "text": "Sofya Kovalevskaya found a new case in which the equations of a spinning top can be solved exactly, and won the Paris Academy’s Prix Bordin for it in 1888. A year later Stockholm University made her a full professor, the first woman to hold such a post in northern Europe."
      },
      {
        "id": "canberra",
        "short": "Canberra",
        "title": "Hanna Neumann",
        "place": "Canberra, Australia · 1914–1971",
        "lat": -35.2777,
        "lon": 149.1185,
        "idea": "Sorting groups by the laws they obey",
        "text": "A group is the mathematics of symmetry: a set of moves that can be combined and undone. Hanna Neumann sorted groups by the laws they obey, such as ab = ba, in her 1967 book Varieties of Groups. She left Germany in 1938, and in 1964 became Australia’s first woman professor of mathematics."
      },
      {
        "id": "gottingen",
        "short": "Göttingen",
        "title": "Emmy Noether",
        "place": "Göttingen, Germany · 1882–1935",
        "lat": 51.5413,
        "lon": 9.9158,
        "idea": "Symmetry means something is conserved",
        "text": "At Göttingen, Emmy Noether proved that every continuous symmetry of a physical system comes with a quantity that never changes. Symmetry in time gives conservation of energy; symmetry under rotation gives angular momentum. She also rebuilt algebra around rings and ideals. For years she lectured unpaid, under a colleague’s name."
      },
      {
        "id": "tehran",
        "short": "Tehran",
        "title": "Maryam Mirzakhani",
        "place": "Tehran, Iran · 1977–2017",
        "lat": 35.7036,
        "lon": 51.3516,
        "idea": "Counting the straightest loops",
        "text": "Born in Tehran, Maryam Mirzakhani studied closed geodesics: loops that are as straight as a curved surface allows. She found how the number of such loops that never cross themselves grows with their length, and in 2014 became the first woman to win the Fields Medal. The great circles in this game are the geodesics of a sphere."
      },
      {
        "id": "paris",
        "short": "Paris",
        "title": "Sophie Germain",
        "place": "Paris, France · 1776–1831",
        "lat": 48.8566,
        "lon": 2.3522,
        "idea": "Patterns on a vibrating plate",
        "text": "Barred from the École Polytechnique, Sophie Germain studied its lecture notes under a man’s name and wrote to Gauss about number theory. In 1816 the Paris Academy awarded her its prize for a theory of how elastic plates vibrate: the mathematics behind the sand patterns on a ringing plate. Primes p for which 2p + 1 is also prime carry her name."
      },
      {
        "id": "nanjing",
        "short": "Nanjing",
        "title": "Wang Zhenyi",
        "place": "Nanjing, China · 1768–1797",
        "lat": 32.0603,
        "lon": 118.7969,
        "idea": "A lamp, a table, and a mirror",
        "text": "Wang Zhenyi modelled a lunar eclipse at home: a lamp for the Sun, a round table for the Earth, a mirror for the Moon. She wrote about why the Earth is a sphere and why people on the far side do not fall off, and rewrote arithmetic texts so that beginners could follow them. She died at twenty-nine."
      }
    ]
  }
];

/** MoMath, the eight stops, MoMath. Hole h runs from locations[h] to locations[h + 1]. */
export function locations(course: Course): Stop[] {
  return [HOME, ...course.stops, HOME];
}
