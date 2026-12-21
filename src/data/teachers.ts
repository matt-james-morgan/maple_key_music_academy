import JohnKervinHeadshot from "../assets/johnKervinHeadshot.jpg";
import BeverleyRockwellHeadshot from "../assets/beverleyRockwellHeadshot.jpg";
import AndrewMcCarthyHeadshot from "../assets/andrewMcCarthyHeadshot.jpg";
import SamHarrisonHeadshot from "../assets/samHarrisonHeadshot.jpeg";
import JakobDurstHeadshot from "../assets/jakobDurstHeadshot.jpeg";
import JakobDurstPerformance from "../assets/jakobDurstPerformance.jpeg";
import SimonPequegnatHeadshot from "../assets/simonPequegnatHeadshot.jpeg";
import LilaWrightHeadshot from "../assets/lilaWrightHeadshot.jpg";
import SimonDawesHeadshot from "../assets/simonDawesHeadshot.jpg";
import YikiHeadshot from "../assets/yikiHeadshot.jpg";
import BillKervinHeadshot from "../assets/billKervinHeadshot.jpg";
import KarstenStrykerHeadshot from "../assets/karstenStrykerHeadshot.jpg";
import BlayneStoneHeadshot from "../assets/blayneStoneHeadshot.jpeg";
import BlayneStonePiano from "../assets/blayneStonePiano.jpeg";
import BlayneStoneGuitar from "../assets/blayneStoneGuitar.jpeg";
import BlayneStoneAcoustic from "../assets/blayneStoneAcoustic.jpeg";
import BlayneStoneLive from "../assets/blayneStoneLive.jpeg";
import BlayneStoneLive2 from "../assets/blayneStoneLive2.jpeg";
import AlexWagstaffHeadshot from "../assets/alexWagstaffHeadshot.jpg";
import BrookeMitchellHeadshot from "../assets/brookeMitchellHeadshot.jpg";
import RavenDickinsonHeadshot from "../assets/ravenDickinsonHeadshot.jpg";

export interface Project {
  name: string;
  url?: string;
}

export interface Teacher {
  slug: string;
  name: string;
  firstName: string;
  specialty: string;
  image: string;
  extraImages?: string[];
  education: string;
  location: string;
  teachingDays: string;
  bio: string;
  quote?: string;
  quoteAuthor?: string;
  projects?: Project[];
}

const teachers: Teacher[] = [
  {
    slug: "beverley-rockwell",
    name: "Beverley Rockwell",
    firstName: "Beverley",
    specialty: "Voice, Piano, Musical Theatre, Acting, Ukulele",
    image: BeverleyRockwellHeadshot,
    education: "BFA, University of Alberta",
    location: "Toronto",
    teachingDays: "Tuesday, Friday, Sunday",
    bio: "Beverley has been a performer from a very young age. It all started when she crashed her mother's voice studio recital singing The Little Mermaid at 3 years old. After 10 years of piano lessons culminating into her Grade 9 RCM in piano, 12+ years of dance classes, choir, and voice lessons, they pursued a Bachelor of Fine Arts in Acting from the University of Alberta, and graduated with distinction. Throughout her life, Beverley has had the opportunity to teach students in musical theatre, dance, acting, voice, piano, guitar, and ukulele, in both group and one-on-one sessions. They also are an avid songwriter, and are currently teaching themselves how to play the accordion.",
    quote:
      "Bev is an absolutely incredible singing teacher. She helped my daughter get into a very challenging and competitive theatre group. She truly is a ray of sunshine, and we feel so lucky to have her!",
    quoteAuthor: "Lauren, parent of student",
  },
  {
    slug: "blayne-stone",
    name: "Blayne Stone",
    firstName: "Blayne",
    specialty: "Guitar, Bass, Ukulele, Trumpet, Piano",
    image: BlayneStoneHeadshot,
    extraImages: [BlayneStonePiano, BlayneStoneGuitar, BlayneStoneAcoustic, BlayneStoneLive, BlayneStoneLive2],
    education: "OCT-Certified Educator",
    location: "Toronto",
    teachingDays: "TBD",
    bio: "Blayne Stone has had a passion for music and education for as long as they can remember. An OCT-certified educator with an up-to-date VSC check, Blayne is currently a TDSB music teacher (K–5) with extensive experience teaching children with exceptionalities.\n\nSpecializing in guitar, bass, ukulele, trumpet, and piano, Blayne centers their teaching on a student-first philosophy grounded in adaptive and differentiated learning. They believe that no two students learn the same way, and they tailor every lesson to meet each child's unique needs, interests, and learning style. Whether a student is touching an instrument for the first time or developing new skills, Blayne fosters a warm, inclusive, and supportive environment where every young musician can build confidence and thrive.",
  },
  {
    slug: "john-kervin",
    name: "John Kervin",
    firstName: "John",
    specialty: "Piano, Banjo, Guitar, Ukulele",
    image: JohnKervinHeadshot,
    education: "BMus, University of Toronto",
    location: "Toronto",
    teachingDays: "Monday, Wednesday, Saturday",
    bio: "John is a versatile musician with a deep passion for both classical and folk traditions. With over 15 years of teaching experience, he brings warmth and patience to every lesson. John holds a Bachelor of Music from the University of Toronto and has performed extensively across Ontario. He believes in building a strong foundation while keeping lessons fun and engaging for students of all ages.",
    quote:
      "John has been an incredible teacher for my son. His patience and the way he makes even scales feel like a game — we couldn't ask for more.",
    quoteAuthor: "Parent of student",
    projects: [
      { name: "Duke Street Turnaround", url: "https://dukestreetturnaround.ca/" },
      { name: "Duke Street Turnaround on Spotify", url: "https://open.spotify.com/artist/3jspX5rU9NSctWPEphgDBN" },
    ],
  },
  {
    slug: "brooke-mitchell",
    name: "Brooke Mitchell",
    firstName: "Brooke",
    specialty: "Voice, Musical Theatre, Piano, Guitar, Ukulele",
    image: BrookeMitchellHeadshot,
    education: "Bachelor's in Music Theatre, Sheridan College",
    location: "Toronto",
    teachingDays: "TBD",
    bio: "Brooke Mitchell is a professional singer, musician, and actor who specializes in teaching voice, piano, guitar and ukulele. Brooke holds a bachelor’s degree in Music Theatre from Sheridan College and has trained at other institutions such as the Lunenburg Academy of Music Performance, Stratford Summer Music, and No Strings Theatre. She has completed multiple artist residencies with Bel Canto Boot Camp, an organization co-founded by world-renowned operatic vocal coaches Rachelle Jonck and Derrick Goff. Brooke is a versatile singer of pop/contemporary music, music theatre, and opera and has performed in multiple works of theatre and opera across the GTA. Brooke also performs with Smile Theatre, where she connects with adults living with dementia, mental health struggles and disabilities through the power of music. Brooke is driven by the student’s curiosity and making lessons and practice fun! She hopes that above all else she can foster a love and appreciation of music through her teaching.",
  },
  {
    slug: "raven-dickinson",
    name: "Raven Dickinson",
    firstName: "Raven",
    specialty: "Piano, Voice, Ukulele, Guitar",
    image: RavenDickinsonHeadshot,
    education: "Musical Theatre, Randolph College",
    location: "Toronto",
    teachingDays: "TBD",
    bio: "Raven Dickinson is a professional actor and singer who has been working with kids for over ten years. Raven is a graduate from Randolph College’s rigorous musical theatre conservatory program. During her education, she honed her skills in acting through song and developed a strong music theory foundation. Since graduating, she has been singing throughout the city. She has worked with Smile Theatre’s serenading program, visiting CAMH, long-term care homes, and various hospitals to bring music and joy to people in isolated areas. More recently, she has been spicing it up, touring throughout Canada and the States as Posh Spice with the Spice Girls tribute band, Wannabe: SGT. Raven has also performed in a variety of theatre productions, including leading roles in The Little Mermaid and Seussical the Musical (T.Y.T.).\n\nSpecializing in piano, voice, ukulele and guitar, Raven believes that music lessons should be fun! Raven encourages her students to follow their interests and tailors her teaching approach to help them meet their goals.",
  },
  {
    slug: "jakob-durst",
    name: "Jakob Durst",
    firstName: "Jakob",
    specialty: "Piano, Saxophone",
    image: JakobDurstHeadshot,
    extraImages: [JakobDurstPerformance],
    education: "HBSc Human Biology, University of Toronto",
    location: "Toronto",
    teachingDays: "Monday, Wednesday, Friday",
    bio: "Jakob believes that music is a wonderful source of fun, community, and self-improvement. He brings a comfortable and engaging presence to his lessons that make for an enjoyable experience across all ages and musical disciplines. As a freelance musician in Toronto, Jakob regularly leads his own bands at venues across the city and throughout Ontario. He has held multiple residencies at The Rex Jazz and Blues Bar (Toronto), The Jazz Bistro (Toronto), Manhattans Music Club (Guelph), and The Jazz Room (Waterloo). Festival appearances and sideman work around town also frequent Jakob's musical calendar, and he has performed with many of the finest Jazz musicians that Canada has to offer, including Terry Clarke, Neil Swainson, Reg Schwager, and many others. Jakob is also a recent graduate of the University of Toronto's Human Biology undergraduate program, bringing an analytical curiosity and love of learning to everything he does.",
    quote:
      "Jakob has such a natural ability to connect with students. His calm, encouraging style makes every lesson feel fun and productive — my son genuinely looks forward to it every week.",
    quoteAuthor: "Parent of student",
  },
  {
    slug: "lila-wright",
    name: "Lila Wright",
    firstName: "Lila",
    specialty: "Voice, Guitar, Ukulele, Piano, Theory",
    image: LilaWrightHeadshot,
    education: "Degree in Early Childhood Education",
    location: "Toronto",
    teachingDays: "TBD",
    bio: "Lila Wright is a musician and passionate music instructor based in Toronto. She is the lead singer of indie-pop band Meteor Heist, and holds a degree in Early Childhood Education. Lila specializes in vocal technique and vocal health and loves to share her passion with students of all ages. She teaches Voice, Guitar, Ukulele, Piano, and Theory.",
    quote: "Lila's passion for music and deep knowledge of vocal health make her lessons both inspiring and transformative.",
    quoteAuthor: "Student",
    projects: [
      { name: "Meteor Heist", url: "https://meteorheist.bandzoogle.com/" },
      { name: "Meteor Heist on Spotify", url: "https://open.spotify.com/artist/4zbFY2OtTRQAMrwXyKA0Xx" },
    ],
  },
  {
    slug: "simon-dawes",
    name: "Simon Dawes",
    firstName: "Simon",
    specialty: "Guitar",
    image: SimonDawesHeadshot,
    education: "University of Toronto (Jazz Guitar)",
    location: "Toronto",
    teachingDays: "TBD",
    bio: "Simon is a passionate and dedicated musician, currently attending the University of Toronto for jazz guitar and making his living playing and teaching. He's played folk, jazz, country, and indie rock on stages all over Ontario, including Niagara Jazz Festival, the Summerfolk Music Festival mainstage, and the Horseshoe Tavern. His teaching style finds the most engaging and personalized avenues to connect every student with music and helps students get the most out of their musical pursuits.",
  },
  {
    slug: "yiki-wang",
    name: "Yiki Wang",
    firstName: "Yiki",
    specialty: "Guitar",
    image: YikiHeadshot,
    education: "BMus, York University",
    location: "Toronto",
    teachingDays: "TBD",
    bio: "Yiki is a dedicated guitarist with a background in folk, pop, and jazz styles, holding a Bachelor's degree in Music from York University. With several years of teaching experience, his performance-oriented style prioritizes the songs students actually want to play, while also emphasizing solid technique and efficient practice habits. He is passionate about connecting with young students and keeping them engaged by creating a relaxed, welcoming environment for lessons. As a performer himself, helping students set performance goals and build a repertoire they truly enjoy has always been at the heart of his teaching philosophy.",
  },
  {
    slug: "bill-kervin",
    name: "Bill Kervin",
    firstName: "Bill",
    specialty: "Drums, Guitar, Mandolin",
    image: BillKervinHeadshot,
    education: "BMus (Honours), Humber College",
    location: "Toronto",
    teachingDays: "TBD",
    bio: "Bill Kervin is a Toronto-based multi-instrumentalist with a rich background spanning jazz, folk, pop, rock, country, and bluegrass. A Humber College Bachelor of Music (Honours) graduate, Bill performs regularly across the local music scene and has toured Canada with bluegrass outfit Duke Street Turnaround. Primarily a drummer and mandolinist, he teaches beginner and intermediate drums, guitar, and mandolin. As co-founder of Maple Key Music Academy, Bill is dedicated to inspiring the next generation of musicians.",
    projects: [
      { name: "Duke Street Turnaround", url: "https://dukestreetturnaround.ca/" },
      { name: "Callahan", url: "https://open.spotify.com/artist/0Ynu0fc1tQsB1VO6vsfZJ4" },
    ],
  },
  {
    slug: "karsten-stryker",
    name: "Karsten Stryker",
    firstName: "Karsten",
    specialty: "Guitar",
    image: KarstenStrykerHeadshot,
    education: "BMus Performance, University of Toronto",
    location: "Toronto",
    teachingDays: "TBD",
    bio: "Karsten Stryker started playing guitar at age 11, growing up in a musical family. Since then, he has completed a Bachelor of Music Performance at the University of Toronto and been involved in many musical activities and groups including musicals, jazz combos, bluegrass bands and more. With experience teaching students of all ages and levels, Karsten's approach as an educator is student-centered, with an emphasis on curiosity and exploration.",
  },
  {
    slug: "andrew-mccarthy",
    name: "Andrew McCarthy",
    firstName: "Andrew",
    specialty: "Drums",
    image: AndrewMcCarthyHeadshot,
    education: "Humber College Music Program",
    location: "Toronto",
    teachingDays: "Wednesday, Friday, Sunday",
    bio: "Andrew is a dynamic drummer and percussionist who has been playing since the age of 8. A graduate of Humber College's renowned music program, Andrew has toured across Canada and the United States with various bands spanning rock, jazz, and funk genres. His teaching approach focuses on groove, timing, and musicality, helping students develop their own unique style while building solid technical foundations.",
    quote:
      "Andrew makes drumming so much fun! He's patient, encouraging, and always pushes me to be better. I actually look forward to practising now.",
    quoteAuthor: "Student",
  },
  {
    slug: "alex-wagstaff",
    name: "Alex Wagstaff",
    firstName: "Alex",
    specialty: "Guitar",
    image: AlexWagstaffHeadshot,
    education: "",
    location: "Toronto",
    teachingDays: "TBD",
    bio: "Alex Wagstaff is an intuitive and adaptable multi-instrumentalist with an eclectic background playing rock, metal, country, and bluegrass. As a child, he was enamored with toy guitars and keyboards, and has always kept a sense of play and exploration when it comes to music. Alex started out on guitar playing rock music as a young teen, but rapidly branched out to other instruments and styles. He has a flexible, perceptive teaching style built around students' interests and needs.",
  },
  {
    slug: "sam-harrison",
    name: "Sam Harrison",
    firstName: "Sam",
    specialty: "Cello, Piano",
    image: SamHarrisonHeadshot,
    education: "MMus, Royal Conservatory of Music",
    location: "Toronto",
    teachingDays: "Monday, Thursday, Saturday",
    bio: "Sam is a classically trained cellist and pianist with a Master of Music from the Royal Conservatory. With a deep love for chamber music and orchestral performance, Sam brings a wealth of experience to every lesson. They have performed with several orchestras across Canada and are dedicated to helping students discover the beauty of string instruments. Sam's teaching style emphasizes musicality, technique, and the joy of making music.",
    quote:
      "Sam's passion for music is contagious. My daughter looks forward to every lesson and has grown so much — both in technique and in confidence.",
    quoteAuthor: "Parent of student",
  },
  {
    slug: "simon-pequegnat",
    name: "Simon Pequegnat",
    firstName: "Simon",
    specialty: "Music, Composition",
    image: SimonPequegnatHeadshot,
    education: "BSc Physics & Music, University of Guelph",
    location: "Guelph",
    teachingDays: "TBD",
    bio: "Simon maintains an active performance career, recently playing at Guelph's Hillside Festival among other local shows. He's also been a musician in numerous RCMPI musicals, most recently Legally Blonde and School of Rock. Combining his formal music training at the University of Guelph, ongoing teaching experience in music, math and physics, and his stage and composition experience, Simon approaches teaching with a practical, performer-centred mindset.",
    quote: "Simon's performer-centred approach makes every lesson feel real and relevant.",
    quoteAuthor: "Student",
    projects: [
      { name: "Excuse Me", url: "https://open.spotify.com/artist/4dM5ORquq4Wp41hQaqZLy5" },
    ],
  },
];

export default teachers;
