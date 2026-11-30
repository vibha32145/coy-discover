// 32 mock profiles.
// `likesMe: true` means this person has ALREADY liked the logged-in user.
// That flag is server-side only: it is stripped from every API response
// (see store.js -> toPublic) so the client can never learn who liked them.

const raw = [
  // name, age, place, bio, interests, likesMe
  ["Aanya Sharma", 21, "Delhi University", "Chai over coffee, always. Will judge your playlist.", ["Indie music", "Poetry", "Street food"], true],
  ["Rohan Mehta", 23, "IIT Bombay", "Builds side projects at 2am. Surprisingly good at cooking.", ["Coding", "Cricket", "Cooking"], false],
  ["Isha Kapoor", 22, "Mumbai", "Sunday morning runner, Sunday night binge-watcher.", ["Running", "Netflix", "Travel"], true],
  ["Kabir Singh", 24, "Chandigarh", "Guitar in one hand, momos in the other.", ["Guitar", "Momos", "Road trips"], false],
  ["Meera Nair", 20, "Christ University, Bengaluru", "Bookstore wanderer. Ask me about my TBR pile.", ["Reading", "Journaling", "Cafes"], true],
  ["Arjun Reddy", 25, "Hyderabad", "Biryani loyalist. Weekend trekker.", ["Trekking", "Biryani", "Photography"], false],
  ["Simran Kaur", 22, "Amritsar", "Dance is my therapy. Bhangra beats only.", ["Dance", "Fitness", "Music"], true],
  ["Vihaan Joshi", 23, "Pune", "Startup nerd who still believes in handwritten letters.", ["Startups", "Chess", "Letters"], false],
  ["Diya Banerjee", 21, "Presidency University, Kolkata", "Adda enthusiast. Rainy day ranking: 1) chai 2) rain.", ["Films", "Adda", "Photography"], true],
  ["Aditya Verma", 24, "Lucknow", "Standup comedy fan, terrible at open mics.", ["Comedy", "Football", "Podcasts"], false],
  ["Tanvi Desai", 22, "Ahmedabad", "Garba queen. Can out-eat you at any thali.", ["Garba", "Food", "Art"], false],
  ["Neil D'Souza", 23, "Goa", "Surf, sunsets, and slow mornings.", ["Surfing", "Beaches", "Music"], true],
  ["Priya Iyer", 21, "Chennai", "Filter coffee and Carnatic ragas. Yes, together.", ["Carnatic music", "Coffee", "Yoga"], false],
  ["Karan Malhotra", 26, "Gurugram", "Gym, gaming and the occasional existential crisis.", ["Gym", "Gaming", "Movies"], false],
  ["Ananya Rao", 20, "Mysuru", "Sketchbook in my bag at all times.", ["Sketching", "Anime", "Baking"], true],
  ["Yash Patel", 22, "Surat", "Diamond city kid. Cricket is a religion.", ["Cricket", "Cars", "Travel"], false],
  ["Riya Choudhary", 23, "Jaipur", "Heritage walks and Rajasthani folk music.", ["History", "Folk music", "Crafts"], false],
  ["Sahil Khan", 24, "Bhopal", "Poetry nights and late-night chai runs.", ["Poetry", "Chai", "Theatre"], true],
  ["Naina Gupta", 21, "Delhi", "Overthinker, over-packer, over-caffeinated.", ["Travel", "Coffee", "Podcasts"], false],
  ["Dev Sharma", 25, "Dehradun", "Mountains over malls. Always.", ["Trekking", "Camping", "Photography"], false],
  ["Kavya Menon", 22, "Kochi", "Marine biology student. Ask me about octopuses.", ["Diving", "Science", "Cooking"], true],
  ["Ishaan Bhatt", 23, "Indore", "Poha, sev and an unreasonable love for cricket stats.", ["Cricket", "Food", "Data"], false],
  ["Mira Pillai", 20, "Thiruvananthapuram", "Classical dancer who also loves hip-hop.", ["Bharatanatyam", "Hip-hop", "Reading"], false],
  ["Rudra Saxena", 24, "Kanpur", "IIT grad turned part-time poet.", ["Poetry", "Coding", "Cycling"], true],
  ["Zoya Ansari", 22, "Hyderabad", "Photographer chasing golden hour.", ["Photography", "Cafes", "Travel"], false],
  ["Aarav Jain", 21, "Udaipur", "Lakeside evenings and sketch comedy.", ["Comedy", "Sketching", "Boating"], false],
  ["Pooja Hegde", 23, "Mangaluru", "Seafood obsessed. Beach bonfires forever.", ["Seafood", "Beaches", "Music"], true],
  ["Manav Arora", 25, "Ludhiana", "Punjabi rap, protein shakes, and long drives.", ["Gym", "Music", "Road trips"], false],
  ["Sara Fernandes", 22, "Panaji", "Baker with a soft spot for old Hindi songs.", ["Baking", "Old Bollywood", "Cats"], false],
  ["Harsh Vyas", 23, "Nagpur", "Quiz club captain. I know too many useless facts.", ["Quizzing", "Chess", "Football"], true],
  ["Tara Bose", 21, "Shillong", "Indie gigs, rain, and a ukulele.", ["Ukulele", "Gigs", "Rain"], false],
  ["Veer Chauhan", 24, "Jodhpur", "Blue city boy. Vintage bikes and desert camping.", ["Biking", "Camping", "Vintage"], true],
];

export const profiles = raw.map(([name, age, place, bio, interests, likesMe], i) => ({
  id: `p${i + 1}`,
  name,
  age,
  place,
  bio,
  interests,
  photo: `https://picsum.photos/seed/coy-${i + 1}/600/800`,
  likesMe,
}));
