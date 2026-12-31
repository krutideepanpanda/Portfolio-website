import { moreNames } from "./people";
import { extraQuestions } from "./trivia";
export const movies = [
  "Sholay|Pakeezah|Deewaar|Anand|Mughal-E-Azam|Mother India|Don|Gol Maal|Amar Akbar Anthony|Chupke Chupke",
  "Mr India|Tezaab|Maine Pyar Kiya|Masoom|Sadma|Qayamat Se Qayamat Tak|Karz|Jaane Bhi Do Yaaro",
  "Dilwale Dulhania Le Jayenge|Kuch Kuch Hota Hai|Baazigar|Rangeela|Border|Satya|Bombay|Roja|Andaz Apna Apna",
  "Lagaan|3 Idiots|Ghajini|Swades|Dil Chahta Hai|Koi Mil Gaya|Chak De India|Om Shanti Om|Hera Pheri",
  "Dangal|Queen|Barfi|Kahaani|Drishyam|Andhadhun|Gully Boy|Baahubali|Chennai Express|Zindagi Na Milegi Dobara",
  "RRR|Jawan|Pathaan|Kantara|Pushpa|Animal|Laapataa Ladies|Jailer|Vikram|12th Fail",
].map((s) => s.split("|"));
[
  "Awara|Shree 420|Pyaasa|Kaagaz Ke Phool|Guide|Aradhana|Bobby|Zanjeer|Sangam|Mera Naam Joker|Chalti Ka Naam Gaadi|Madhumati|Do Bigha Zamin|Padosan|Gumnaam|Ankur|Seeta Aur Geeta|Yaadon Ki Baaraat|Hare Rama Hare Krishna|Kati Patang|Victoria No 203|Chitchor|Abhimaan|Satyam Shivam Sundaram|Pather Panchali",
  "Shaan|Kranti|Naseeb|Coolie|Hero|Himmatwala|Disco Dancer|Nagina|Chandni|Ram Lakhan|ChaalBaaz|Parinda|Tridev|Qurbani|Arth|Ek Duuje Ke Liye|Umrao Jaan|Silsila|Ardh Satya|Meri Jung|Chameli Ki Shaadi|Pushpaka Vimana|Nayakan|Moondram Pirai",
  "Hum Aapke Hain Koun|Dil To Pagal Hai|Dil Se|Jo Jeeta Wohi Sikandar|Raja Hindustani|Aashiqui|Darr|Gupt|Ghayal|Karan Arjun|Mohra|Khalnayak|Saajan|Pardes|Hum Dil De Chuke Sanam|Sarfarosh|Judwaa|Coolie No 1|Baadshah|Haseena Maan Jaayegi|Indian|Muthu|Baashha|Iruvar",
  "Kabhi Khushi Kabhie Gham|Kal Ho Naa Ho|Mohabbatein|Rang De Basanti|Taare Zameen Par|Black|Devdas|Munna Bhai MBBS|Lage Raho Munna Bhai|Lakshya|Jab We Met|Dhoom|Dhoom 2|Krrish|Don The Chase Begins Again|Welcome|Bhool Bhulaiyaa|Phir Hera Pheri|Garam Masala|Main Hoon Na|Veer Zaara|Kaminey|Omkara|Maqbool|Sivaji",
  "PK|Sanju|Bajrangi Bhaijaan|Raazi|Padmaavat|Bajirao Mastani|War|Sultan|Dabangg|Singham|Bodyguard|Kick|Rockstar|Tamasha|Yeh Jawaani Hai Deewani|Dear Zindagi|Piku|Pink|Tumbbad|Stree|Super Deluxe|Kumbalangi Nights|Premam|Eega",
  "Kalki 2898 AD|Salaar|KGF Chapter 2|Pushpa 2 The Rule|Master|Leo|Ponniyin Selvan I|Ponniyin Selvan II|Maharaja|Manjummel Boys|Aavesham|Minnal Murali|The Great Indian Kitchen|Sita Ramam|Hi Nanna|Hanu Man|Brahmastra|Gadar 2|Stree 2|Bhool Bhulaiyaa 2|Dunki|Gangubai Kathiawadi|Shershaah|Ludo",
].forEach((titles, era) => movies[era].push(...titles.split("|")));
export const people =
  `Ashoka|Chanakya|Akbar|Aurangzeb|Kabir|Shivaji|Rani Lakshmibai|Mahatma Gandhi|Jawaharlal Nehru|Bhagat Singh|Subhas Chandra Bose|B R Ambedkar|Sardar Patel|Sarojini Naidu|Rabindranath Tagore|Indira Gandhi|Narendra Modi|Atal Bihari Vajpayee|Manmohan Singh|Pranab Mukherjee|Rajiv Gandhi|Mother Teresa|Dalai Lama|Swami Vivekananda|A P J Abdul Kalam|Kalpana Chawla|Sunita Williams|Vikram Sarabhai|C V Raman|Srinivasa Ramanujan|Homi Bhabha|Ratan Tata|Mukesh Ambani|Dhirubhai Ambani|Narayana Murthy|Sudha Murty|Sundar Pichai|Satya Nadella|Sachin Tendulkar|Virat Kohli|MS Dhoni|Kapil Dev|Rahul Dravid|Sourav Ganguly|Rohit Sharma|Mithali Raj|Smriti Mandhana|Jasprit Bumrah|Neeraj Chopra|P V Sindhu|Saina Nehwal|Mary Kom|Viswanathan Anand|D Gukesh|Milkha Singh|P T Usha|Sunil Chhetri|Dhyan Chand|Amitabh Bachchan|Shah Rukh Khan|Aamir Khan|Salman Khan|Deepika Padukone|Priyanka Chopra|Alia Bhatt|Madhuri Dixit|Sridevi|Rekha|Rajinikanth|Kamal Haasan|Allu Arjun|Prabhas|Mohanlal|Mammootty|Yash|Sunny Leone|Dilip Kumar|Raj Kapoor|Dev Anand|Irrfan Khan|Satyajit Ray|A R Rahman|Lata Mangeshkar|Asha Bhosle|Kishore Kumar|Mohammed Rafi|Arijit Singh|Shreya Ghoshal|Zakir Hussain|Ravi Shankar|Gulzar|Premchand|R K Narayan|Ruskin Bond|Arundhati Roy|Salman Rushdie|M F Husain|Charlie Chaplin|Michael Jackson|Elvis Presley|Taylor Swift|Lionel Messi|Cristiano Ronaldo|Usain Bolt|Serena Williams|Roger Federer|Muhammad Ali|Barack Obama|Donald Trump|Nelson Mandela|Adolf Hitler|Joseph Stalin|Mao Zedong|Winston Churchill|Queen Elizabeth II|Princess Diana|Malala Yousafzai|Albert Einstein|Stephen Hawking|Marie Curie|Neil Armstrong|Bill Gates|Steve Jobs|Elon Musk|Jackie Chan|Bruce Lee|Tom Cruise|Leonardo DiCaprio|Marilyn Monroe|Mrinal Sen`.split(
    "|",
  );
people.push(...moreNames);
export const bank = {
  Bollywood: [
    "Who plays Rancho in 3 Idiots?|Aamir Khan",
    "Which film features the village of Champaner and a cricket wager?|Lagaan",
    "Who directed the 1957 film Pyaasa?|Guru Dutt",
  ],
  "Indian sports": [
    "Who captained India to the 2011 men’s ODI World Cup title?|MS Dhoni",
    "Which sport brought India its first individual Olympic gold?|Shooting",
    "Who took the first Test hat trick for India?|Harbhajan Singh",
  ],
  "Guess the song": [
    "Who sings the Hindi film version of Tum Hi Ho?|Arijit Singh",
    "Which film features Chaiyya Chaiyya?|Dil Se",
    "Who composed the music for the 1964 film Woh Kaun Thi?|Madan Mohan",
  ],
  "Harry Potter": [
    "Which school does Harry attend?|Hogwarts",
    "What is the name of Hagrid’s three-headed dog?|Fluffy",
    "What is Nearly Headless Nick’s first name?|Nicholas",
  ],
  Marvel: [
    "Which hero uses the hammer Mjolnir?|Thor",
    "What is the name of the metal in Wolverine’s skeleton?|Adamantium",
    "What is the name of the planet where the Soul Stone is found in Infinity War?|Vormir",
  ],
  "India fun facts": [
    "Which city is home to the Taj Mahal?|Agra",
    "Which Indian state surrounds Loktak Lake?|Manipur",
    "Which state is home to the archaeological site of Dholavira?|Gujarat",
  ],
};
Object.values(bank).forEach((pack, i) => pack.push(...extraQuestions[i]));
export const games = [
  [
    "Folded portraits",
    "Paper and pens",
    "Fold each sheet into thirds. Draw a head and extend two neck lines across the fold. Hide the drawing and pass left. Repeat with a torso, then legs. Unfold and vote for the funniest creature.",
  ],
  [
    "Paper telephone",
    "Paper and pens",
    "Write a short scene. Pass left to illustrate it. Fold away the words and pass again for a caption. Alternate until the sheet returns. Read every version aloud.",
  ],
  [
    "Categories",
    "Paper and pens",
    "Pick five categories and a letter. Write one answer per category starting with that letter in 60 seconds. Score two for a unique answer, one for a match. Highest total after five letters wins.",
  ],
  [
    "Dots and boxes",
    "Paper and pens",
    "Draw a grid of six by six dots. Take turns connecting adjacent dots horizontally or vertically. Complete a square to claim it and play again. Most squares wins.",
  ],
  [
    "Cup pyramid",
    "12 cups per pair",
    "Each player stacks six cups in rows of three, two and one, then nests them again. First to finish three cycles wins. Rebuild any fallen rows.",
  ],
  [
    "Bounce bingo",
    "Nine cups and ping-pong balls",
    "Arrange cups in a square. Alternate single-bounce shots. Mark each cup hit with your initials and remove the ball. Claimed cups are closed. First line of three wins.",
  ],
  [
    "Cup flip relay",
    "One cup per player",
    "Make two equal lines. Balance an empty cup upright at the table edge and flick its base to land upside down. Retry until successful, then tag the next teammate. First team through wins.",
  ],
  [
    "Rolling goalie",
    "Two cups and one ping-pong ball",
    "Place two cups a handspan apart as goalposts. Each player rolls five shots from the opposite edge. Count clean passes between the posts. Break ties with one shot each.",
  ],
];
