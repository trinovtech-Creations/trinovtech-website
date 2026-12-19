// The words of the fufu page (/fufu). The product's name, partner, status and
// contact come from ourProducts.js (comingProduct), so they are written once.
//
// What is said here about the product follows the partner's own description
// and what the device shows on its screen. The three rounds of the "try it"
// game are made for this page: they show how a lesson feels, they are not
// lessons taken from the device.

export const facts = ['For Grades 1 to 5', 'Up to four children on one console', 'Works without internet']

// The band of words that runs under the first screen.
export const band = ['Touch', 'Listen', 'See', 'Speak', 'Phonics', 'Maths', 'Science']

export const subjects = [
  {
    id: 'phonics',
    name: 'Phonics',
    line: 'Letters, their sounds and first words.',
    text: 'Children hear a sound, say it aloud and build words one cube at a time.',
  },
  {
    id: 'maths',
    name: 'Maths',
    line: 'Numbers you can pick up.',
    text: 'Counting and numbers become things to hold, order and put together.',
  },
  {
    id: 'science',
    name: 'Science',
    line: 'First questions about the world.',
    text: 'Curious questions about everyday things, answered by hand with picture cubes.',
  },
]

export const steps = [
  { name: 'Pick a cube', text: 'Every cube carries a letter, a number or a picture.' },
  { name: 'Drop it in a slot', text: 'The slot reads the cube and tells the console.' },
  { name: 'Listen, look and answer', text: 'The console shows the lesson and plays the sound. Children answer with cubes, the keypad or their own voice.' },
]

// The rounds of the game. `cubes`: what stands on each cube (`icon` names a
// drawing in FufuPage.jsx); `answer`: the cube that is right.
export const rounds = [
  {
    id: 'phonics', subject: 'Phonics', ask: 'Complete the word',
    cubes: [{ v: 'U' }, { v: 'A' }, { v: 'I' }], answer: 'A',
    hint: 'Which letter is missing?',
  },
  {
    id: 'maths', subject: 'Maths', ask: 'How many in all?',
    cubes: [{ v: '4' }, { v: '5' }, { v: '6' }], answer: '5',
    hint: 'Count the apples.',
  },
  {
    id: 'science', subject: 'Science', ask: 'What helps a seed grow?',
    cubes: [{ v: 'Stone', icon: 'stone' }, { v: 'Fire', icon: 'fire' }, { v: 'Water', icon: 'water' }], answer: 'Water',
    hint: 'Pick the picture cube.',
  },
]

export const parts = [
  { id: 'console', name: 'Console', text: 'A 7 inch screen that shows the lesson and plays its sound. It has no touch, on purpose, and runs twelve hours or more on its battery.' },
  { id: 'keypad', name: 'Keypad joystick', text: 'Arrow keys to move through the lesson and four answer buttons marked with dots. The earphones for all four children plug in here.' },
  { id: 'slots', name: 'Slots', text: 'A row of slots that slide together into a chain, as long as the lesson needs. Each one reads the cube placed in it.' },
  { id: 'cubes', name: 'Cubes', text: 'Letters, numbers, words and pictures on cubes that small hands can hold. One cube carries up to 18 letters.' },
]

export const features = [
  { id: 'four', name: 'Four learners, one fufu', text: 'Up to four children share a console, each with their own headphones.' },
  { id: 'offline', name: 'Works without internet', text: 'No internet and no computer lab needed. The whole course is inside.' },
  { id: 'language', name: 'Starts in the child’s language', text: 'The first thing fufu asks is which language to learn in.' },
  { id: 'teacher', name: 'Teachers see progress', text: 'The teacher’s laptop shows the class, each learner and how they are doing.' },
  { id: 'grades', name: 'Built for Grades 1 to 5', text: 'One device carries the course for five years. New lessons arrive on a memory card.' },
  { id: 'senses', name: 'Touch, listen, see, speak', text: 'Children use their hands, ears, eyes and voice in every lesson.' },
]

/* ---------- the longer story of the page ----------
   What follows is taken from the partner's own material: their overview film
   ("What is fufu?"), the film of the latest build, and their description of
   the product. Where something is still being built, it says so. */

// The films. `chapters`: [second, what is shown from there].
export const videos = [
  {
    id: 'overview', title: 'What is fufu?', length: '6:24',
    src: '/media/fufu/overview.mp4', poster: '/media/fufu/overview.jpg',
    text: 'The whole idea in six minutes: the device, how it fits into a classroom and what a lesson looks like.',
    chapters: [
      [0, 'What fufu is for'], [17, 'The screen'], [74, 'The navigation block'], [96, 'Earphones for four'],
      [117, 'Slots and cubes'], [142, 'One cube, several languages'], [168, 'Switching on'], [207, 'Choosing a lesson'],
      [239, 'A lesson with pictures and sound'], [258, 'Questions and hints'], [295, 'One laptop for the class'],
      [335, 'Speaking practice'], [356, 'The teacher’s view'],
    ],
  },
  {
    id: 'walkthrough', title: 'The full set, step by step', length: '7:50',
    src: '/media/fufu/walkthrough.mp4', poster: '/media/fufu/walkthrough.jpg',
    text: 'The latest build on the table: console, keypad joystick, slots and cubes, working together with the teacher’s laptop.',
    chapters: [
      [0, 'The complete set'], [11, 'Adding more slots'], [28, 'Starting up'], [52, 'Language, learners, earphones'],
      [91, 'Joining the teacher’s laptop'], [166, 'Choosing what to learn'], [220, 'A lesson and its questions'],
      [260, 'A story'], [303, 'Recording a spoken answer'], [378, 'Cubes in the slots'],
    ],
  },
  {
    id: 'prototype', title: 'The first working prototype', length: '2:44',
    src: '/media/fufu/prototype.mp4', poster: '/media/fufu/prototype.jpg',
    text: 'An earlier build, with its electronics still in the open, playing a story lesson.',
    chapters: [[0, 'Setting up with the keypad'], [40, 'A story with pictures and sound'], [140, 'A question to answer']],
  },
]

// What every course is made of, and how fufu teaches.
export const kinds = ['Alphabet', 'Rhymes', 'Stories', 'Words', 'Numbers', 'Tests']
export const ways = [
  { id: 'own', name: 'Own language first', text: 'Children learn the basics in a language they already understand.' },
  { id: 'senses', name: 'Hands, ears, eyes and voice', text: 'Every lesson asks children to touch, listen, look and speak.' },
  { id: 'together', name: 'Learning together', text: 'Small groups of up to four share a lesson and learn from each other.' },
  { id: 'recall', name: 'Practice that stays', text: 'Lessons come back to what was learned and ask children to recall it.' },
]

// A lesson from switch-on to the answer. `screen`: what the console shows
// (title, rows, which row is chosen), drawn small beside the step.
export const journey = [
  { name: 'Choose your language', text: 'fufu first asks which language the children will learn in.', screen: { title: 'Your language', rows: ['English', 'ಕನ್ನಡ', 'हिन्दी'], on: 0 } },
  { name: 'Count the learners', text: 'One to four children can share the lesson.', screen: { title: 'How many today?', rows: ['1', '2', '3', '4'], on: 3, wide: true } },
  { name: 'Check the earphones', text: 'Each child hears a test sound and says that it is fine.', screen: { title: 'Can you hear it?', rows: ['All good', 'Test again'], on: 0, sound: true } },
  { name: 'Pick what to learn', text: 'Phonics, words or maths. Then an alphabet lesson, a rhyme, a story or a test, and the day to go on from.', screen: { title: 'What will you learn today?', rows: ['Phonics', 'Maths', 'Words'], on: 0 } },
  { name: 'Listen and look', text: 'The lesson plays with pictures on the screen and sound in the earphones.', screen: { title: 'Story', picture: true } },
  { name: 'Answer by hand or by voice', text: 'Press an answer button, build the word with cubes in the slots, or say the sound aloud.', screen: { title: 'Complete the answer', word: 'C_T' } },
  { name: 'A hint, then on', text: 'A wrong answer brings a hint, not a scolding. The right one takes the lesson to its next step.', screen: { title: 'Well done!', word: 'CAT', good: true } },
]

// The set in numbers, and its facts in a table.
export const numbers = [
  { n: '4', unit: 'learners', text: 'share one fufu, each with their own earphones' },
  { n: '12', unit: 'hours +', text: 'of lessons on one battery charge' },
  { n: '5', unit: 'years', text: 'of course in one device: Grades 1 to 5' },
  { n: '18', unit: 'letters', text: 'or 12 words fit on a single cube' },
]
export const glance = [
  ['Made for', 'Grades 1 to 5, in schools, learning centres and evening schools'],
  ['Teaches', 'Phonics and reading, words, maths and science, with listening and speaking in every lesson'],
  ['Learners', 'Up to four at a time on one fufu'],
  ['Screen', '7 inch, without touch. Designed around a paper-like ink display that gives off no blue light'],
  ['Controls', 'A keypad joystick with arrow keys and four answer buttons'],
  ['Cubes and slots', 'Cubes carry letters, numbers, words and pictures. Slots slide together into a chain and read the cubes'],
  ['Sound', 'Earphones for each child. Children can record spoken answers'],
  ['Battery', '12 hours or more of continuous use'],
  ['Internet', 'Not needed. The course is inside the device'],
  ['For the teacher', 'One laptop for the whole class, linked to every fufu over a local network'],
  ['Languages', 'English, Hindi and Kannada to begin with. A new language needs new lessons and labels, not a new device'],
  ['New lessons', 'Arrive on a memory card'],
  ['Where it stands', 'A working prototype today. Coming soon to market'],
]

// Small decisions in the design, and the reason for each.
export const choices = [
  { id: 'touch', name: 'No touch screen, on purpose', text: 'Children steer with the keypad and answer with cubes. Their hands stay busy with real things.' },
  { id: 'ink', name: 'A screen like paper', text: 'fufu is designed around an ink display, which gives off no blue light.' },
  { id: 'dots', name: 'Dots, not letters', text: 'The answer buttons carry one to four dots, so the same keypad works in every language.' },
  { id: 'ears', name: 'Earphones, not speakers', text: 'Several groups can learn in one room without disturbing each other.' },
  { id: 'cube', name: 'One cube, many languages', text: 'A face of a cube carries a letter in three languages, or a word in two.' },
  { id: 'chain', name: 'Slots that grow', text: 'Slide on more slots for longer words and whole sentences.' },
  { id: 'pencil', name: 'A pencil for a stand', text: 'An ordinary pencil props up the screen. Nothing special to lose or replace.' },
  { id: 'power', name: 'A full day on one charge', text: 'Twelve hours or more of continuous use, for classrooms where power is not a given.' },
]

// One laptop for the whole class. `soon`: still being built.
export const hub = [
  { name: 'One laptop, whole class', text: 'Every fufu in the room joins the teacher’s laptop over a local network. No internet is needed.' },
  { name: 'Progress is kept', text: 'The laptop saves how each child and each group is doing, and sends the reports on when it next finds internet.' },
  { name: 'Voices reach the teacher', text: 'A spoken answer recorded on fufu arrives on the laptop, where the teacher can play it back.' },
  { name: 'Works alone too', text: 'No laptop today? fufu still runs its lessons. Only the reports are not saved.' },
  { name: 'A view of who needs help', text: 'The teacher’s view will show how each group and each child is doing, and point out who needs help.', soon: true },
  { name: 'Speech checked on the spot', text: 'The laptop will check spoken answers by itself, offline, so children can practise speaking inside the lesson.', soon: true },
]

export const faq = [
  { q: 'What is fufu?', a: 'A learning console for young children. It has a screen, a keypad joystick, a row of slots and a set of cubes. Children listen to a lesson, look at the screen and answer by pressing a button, placing cubes or speaking.' },
  { q: 'Who is it for?', a: 'Children in Grades 1 to 5, in schools, learning centres and evening schools. It supports the first steps of reading and maths, and learning a language.' },
  { q: 'Does it need the internet?', a: 'No. The lessons are inside the device, and the teacher’s laptop talks to the fufu sets over a local network. No computer lab is needed either.' },
  { q: 'How many children can use one fufu?', a: 'Up to four at a time, each with their own earphones. Because the sound stays in the earphones, several groups can learn in the same room.' },
  { q: 'Why is there no touch screen?', a: 'By design. Children move through a lesson with the keypad and answer with cubes they can hold, not by tapping on glass.' },
  { q: 'Which languages does it teach in?', a: 'It starts in the child’s own language: English, Hindi and Kannada to begin with. The device stays the same for a new language; only the lessons and the labels on the cubes change.' },
  { q: 'What does the teacher need?', a: 'One laptop for the classroom. Lessons, activities and teaching instructions come ready-made, so a teacher does not have to be a subject expert to run a session.' },
  { q: 'Can fufu be used without the laptop?', a: 'Yes. It runs its lessons by itself. Without the laptop the progress reports are not saved.' },
  { q: 'How do new lessons reach the device?', a: 'On a memory card. One fufu carries the course for Grades 1 to 5.' },
  { q: 'Can children speak to it?', a: 'They can record spoken answers, which reach the teacher’s laptop. Checking those answers automatically is being built and will be shown in a later update.' },
  { q: 'Can we buy it now?', a: 'Not yet. The films on this page show working prototypes, and fufu is on its way to market. Call us to talk about your school, learning centre or programme.' },
]
