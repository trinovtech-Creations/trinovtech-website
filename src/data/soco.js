// The words of the SoCo page (/soco). Taken from the partner's concept film
// ("SoCo, Solid Coding") and their description of the product. No prices,
// plans or dates: those stay with the partner.

export const facts = ['For ages 10 and up', 'Teams of 2 to 4', 'No computer or internet needed']

export const band = ['Hold', 'Connect', 'Run', 'Change', 'Coding', 'Maths', 'Robotics']

export const videos = [
  {
    id: 'concept', title: 'SoCo, Solid Coding', length: '4:57',
    src: '/media/soco/concept.mp4', poster: '/media/soco/concept.jpg',
    text: 'Why SoCo exists, how one line of code becomes one block, and how children write their first program in their own language.',
    chapters: [
      [0, 'More of this in every classroom'], [37, 'What coding really is'], [66, 'Where does code go?'],
      [93, 'One line, one block'], [102, 'The first blinking light'], [131, 'Faster, slower'],
      [169, 'Coding in any language'], [235, 'Why SoCo'],
    ],
  },
]

// The idea, in three steps.
export const idea = [
  { name: 'Code is a real thing', text: 'Press save, and a program takes up space on a memory chip. It already has a place in the world.' },
  { name: 'So give it a shape', text: 'In SoCo, one line of code is one block. Children hold it, connect it and change it.' },
  { name: 'Start with the logic', text: 'No typing and no rules of a computer language first. Children begin with the thinking itself.' },
]

// A first project, as the film shows it.
export const journey = [
  { name: 'Open the book', text: 'A team of two to four opens the project book. It guides them step by step.' },
  { name: 'Connect the blocks', text: 'START, WHILE, SET, WAIT: each block is one line of the program.' },
  { name: 'Turn it on', text: 'The controller reads the blocks and runs them, one line after another.' },
  { name: 'The light comes alive', text: 'On, then off a few seconds later, then on again. A machine is doing what they told it to.' },
  { name: 'Change a number', text: 'Smaller waits, faster blinking. Bigger waits, slower. They are exploring numbers.' },
  { name: 'Make it their own', text: 'From one blinking light to the things they imagine, one block at a time.' },
]

export const subjects = [
  { id: 'code', name: 'Coding and logic', text: 'Steps, loops, conditions and order. The ideas behind every programming language.' },
  { id: 'maths', name: 'Mathematics', text: 'Numbers that do something: time, speed, counting and comparing.' },
  { id: 'robot', name: 'Electronics and robotics', text: 'Programs that switch lights and move things in the real world.' },
  { id: 'think', name: 'Ways of thinking', text: 'Reasoning, solving problems, a little creativity and a lot of trying things out.' },
]

// The languages of the IF block in the film. The logic stays the same.
export const tongues = [
  { id: 'en', name: 'English', word: 'IF' },
  { id: 'kn', name: 'ಕನ್ನಡ', label: 'Kannada', word: 'ಒಂದು ವೇಳೆ' },
  { id: 'sa', name: 'संस्कृतम्', label: 'Sanskrit', word: 'यदि' },
]

export const parts = [
  { id: 'blocks', name: 'Code blocks', text: 'One block for each line of code. They connect into a program, and their labels can be in the children’s language.' },
  { id: 'controller', name: 'Controller', text: 'Reads the blocks and runs the program. Its screen shows what is happening, like P3 = 1.' },
  { id: 'build', name: 'Things to control', text: 'What the program switches and moves: a light to begin with, then electronics and robotics projects.' },
  { id: 'book', name: 'Project book', text: 'Guided projects, step by step. The whole course is in the kit and the book.' },
]

export const features = [
  { id: 'team', name: 'Teams of 2 to 4', text: 'Children build, code, test and improve a project together, and learn from each other.' },
  { id: 'offline', name: 'No computer, no internet', text: 'No computer lab and no connection needed. The program lives in the blocks.' },
  { id: 'language', name: 'Any language', text: 'Children code in a language they already understand. The logic does not change.' },
  { id: 'feedback', name: 'It works, or it doesn’t', text: 'Children see at once whether their program works, then find out why and fix it.' },
  { id: 'teacher', name: 'No specialist needed', text: 'Made so a regular teacher can guide coding and robotics lessons.' },
  { id: 'packs', name: 'New projects every year', text: 'New project packs keep the same kit useful year after year.' },
]

export const numbers = [
  { n: '1', unit: 'block', text: 'is one line of code' },
  { n: '2–4', unit: 'children', text: 'build together on one kit' },
  { n: '10+', unit: 'years', text: 'the age to start' },
  { n: '0', unit: 'computers', text: 'and no internet needed' },
]

export const glance = [
  ['Made for', 'Children aged 10 and up, in schools and learning centres'],
  ['Teaches', 'Coding and logic, mathematics, electronics and robotics'],
  ['The kit', 'Code blocks, a controller, things to control and a book of guided projects'],
  ['Code', 'Physical blocks, one line of code each, connected into a program'],
  ['Team', 'Two to four children on one kit'],
  ['Languages', 'Any language the children understand. The film shows English, Kannada and Sanskrit'],
  ['Computer', 'Not needed'],
  ['Internet', 'Not needed'],
  ['Teacher', 'No specialist needed'],
  ['New content', 'New project packs'],
  ['Where it stands', 'Coming soon to market'],
]

export const faq = [
  { q: 'What is SoCo?', a: 'SoCo stands for Solid Coding: a coding and robotics kit where every line of code is a physical block. Children connect blocks into a program, a controller runs it, and lights and machines do what they told them to.' },
  { q: 'Who is it for?', a: 'Children aged 10 and up, working in teams of two to four, in schools and learning centres.' },
  { q: 'Does it need a computer or the internet?', a: 'No. The program is made of blocks and runs on the controller. No computer lab and no connection are needed.' },
  { q: 'Do children need to know English to code?', a: 'No. The words on the blocks can be in a language the children understand. IF in English is ಒಂದು ವೇಳೆ in Kannada and यदि in Sanskrit: different words, the same logic.' },
  { q: 'What do children learn?', a: 'The logic of coding (steps, loops, conditions), mathematics through numbers that do something, and electronics and robotics, along with reasoning and problem solving.' },
  { q: 'What is the first project?', a: 'A blinking light. Children connect a few blocks, turn the controller on and watch the light go on and off. Then they change the numbers and make it blink faster or slower.' },
  { q: 'Does the teacher need to be a coder?', a: 'No. Projects come step by step in the book, so a regular teacher can guide the lessons.' },
  { q: 'Can we buy it now?', a: 'Not yet. SoCo is on its way to market. Call us to talk about your school, learning centre or programme.' },
]
