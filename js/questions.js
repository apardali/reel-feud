/* Reel Feud survey bank.
   Each answer is "Answer|points|alias1,alias2". Aliases are other ways players might say it.
   Points are simulated survey results written for this game. Keep 5–8 answers per question. */
window.ROUNDS = {
  "Movies": [
    ["Name a movie franchise with more than five films", "Star Wars|28|starwars;Fast & Furious|20|fast and furious,fast furious,fast;Harry Potter|16|potter;James Bond|12|bond,007;Avengers / Marvel|10|marvel,avengers,mcu;Star Trek|6|trek;Halloween|5;Saw|3"],
    ["Name a movie snack besides popcorn", "Candy|30|sweets;Nachos|22;Hot dog|14|hotdog,hot dogs;Soda|12|pop,coke,drink;Licorice|9|twizzlers,red vines;Pretzel|7|pretzels;M&M's|6|mms,m and ms"],
    ["Name a famous movie villain", "Darth Vader|30|vader;The Joker|22|joker;Voldemort|14;Hannibal Lecter|11|hannibal,lecter;Thanos|9;Freddy Krueger|6|freddy,krueger;Michael Myers|5|myers"],
    ["Name a movie that's famous for its twist ending", "The Sixth Sense|32|sixth sense;Fight Club|18;The Usual Suspects|14|usual suspects;Shutter Island|12;Psycho|10;Gone Girl|8;Planet of the Apes|6|apes"]
  ],
  "TV": [
    ["Name a sitcom set at a workplace", "The Office|40|office;Parks and Rec|18|parks and recreation,parks;Brooklyn Nine-Nine|14|brooklyn 99,b99,brooklyn;Superstore|9;Abbott Elementary|8|abbott;Scrubs|6;30 Rock|5|thirty rock"],
    ["Name a TV show set in a hospital", "Grey's Anatomy|38|greys;House|16|house md;ER|13;The Pitt|10|pitt;Scrubs|9;Chicago Med|8|chicago;The Good Doctor|6|good doctor"],
    ["Name a TV family everyone knows", "The Simpsons|34|simpsons,simpson;The Brady Bunch|15|brady,bradys;The Griffins|12|family guy,griffin;The Bundys|9|married with children,bundy;The Dunphys|9|modern family,dunphy,pritchett;The Sopranos|8|sopranos,soprano;The Bluths|6|arrested development,bluth"],
    ["Name a TV show with a famous theme song", "Friends|30;The Fresh Prince|20|fresh prince;Cheers|14;The Addams Family|12|addams;Gilligan's Island|10|gilligan;Game of Thrones|8|thrones;The Golden Girls|6|golden girls"]
  ],
  "Music": [
    ["Name a singer known by just one name", "Beyoncé|26|beyonce;Madonna|20;Adele|16;Rihanna|12;Prince|10;Cher|8;Drake|5"],
    ["Name a song everyone sings at karaoke", "Bohemian Rhapsody|24|bohemian,queen;Don't Stop Believin'|22|dont stop believing,journey;Sweet Caroline|16|caroline;Livin' on a Prayer|12|living on a prayer,bon jovi;I Will Survive|10|survive;Wonderwall|7|oasis;Total Eclipse of the Heart|5|total eclipse"],
    ["Name a band that broke up", "The Beatles|38|beatles;One Direction|16|1d;*NSYNC|12|nsync,n sync;Spice Girls|10|spice;Destiny's Child|9|destinys child;Fleetwood Mac|6|fleetwood;Oasis|5"],
    ["Name a famous halftime show performer", "Beyoncé|24|beyonce;Michael Jackson|20|mj,jackson;Prince|16;Rihanna|14;Shakira|10;Usher|8;Katy Perry|6|katy"]
  ],
  "Streaming": [
    ["Name a show people binged in one weekend", "Stranger Things|30|stranger;Squid Game|18|squid;Breaking Bad|14|breaking;Game of Thrones|12|got,thrones;Bridgerton|9;Wednesday|8;The Bear|5|bear"],
    ["Name something you do while bingeing a show", "Eat snacks|34|eat,snack,snacks,eating,food;Fall asleep|18|sleep,nap;Scroll my phone|16|phone,scroll,scrolling,social media;Skip the intro|12|skip;Fold laundry|8|laundry;Drink wine|6|wine,drink;Text friends|4|text,texting"],
    ["Name a streaming service", "Netflix|44;Disney+|18|disney,disney plus;Prime Video|14|amazon,prime;Hulu|10;Max|8|hbo,hbo max;Apple TV+|6|apple"]
  ],
  "Animated": [
    ["Name an animated movie that made you cry", "Up|32;Toy Story 3|20|toy story;Coco|14;The Lion King|13|lion king;Inside Out|9;Bambi|6;Finding Nemo|4|nemo"],
    ["Name a cartoon dog", "Scooby-Doo|34|scooby;Snoopy|24;Pluto|12;Bluey|10;Goofy|8;Brian|6|brian griffin;Clifford|4"],
    ["Name an animated movie with a princess", "Frozen|28|elsa,anna;Cinderella|18;The Little Mermaid|14|little mermaid,ariel;Moana|12;Beauty and the Beast|10|belle;Tangled|8|rapunzel;Shrek|5|fiona"]
  ],
  "Reality TV": [
    ["Name a reality show where someone gets eliminated", "Survivor|30;The Bachelor|20|bachelor,bachelorette;American Idol|14|idol;Big Brother|12;The Amazing Race|8|amazing race;Dancing with the Stars|7|dancing;Top Chef|5"],
    ["Name something that always happens on a dating show", "Someone cries|30|cry,crying,tears;Rose ceremony|20|rose,roses;Drama|15|fight,fighting,argument;Hot tub|12|hottub,jacuzzi;A proposal|9|propose,engagement;Dramatic exit|8|leave,quit,walk off,exit"]
  ],
  "Holiday": [
    ["Name a Christmas movie you watch every year", "Home Alone|30;Elf|22;A Christmas Story|14|christmas story;The Grinch|12|grinch;Die Hard|9;Christmas Vacation|8|national lampoon,vacation;It's a Wonderful Life|5|wonderful life"],
    ["Name something every cozy holiday TV movie has", "Small town|30|town;Big-city career woman|20|city,career,businesswoman,lawyer;Snow|16;Baking cookies|12|cookies,bake,baking;A kiss at the end|10|kiss;Christmas festival|7|festival,tree lighting"]
  ],
  "80s & 90s": [
    ["Name a 90s TV show everyone watched", "Friends|34;Seinfeld|20;Fresh Prince|15|fresh prince of bel air;Full House|10;Saved by the Bell|8;Frasier|6;The X-Files|5|x files,xfiles"],
    ["Name a toy that was huge in the 80s or 90s", "Tamagotchi|22;Furby|20;Game Boy|16|gameboy;Cabbage Patch Kids|12|cabbage patch;Rubik's Cube|10|rubiks,cube;Pogs|8;Beanie Babies|7|beanie"],
    ["Name a movie line everyone quotes", "\"I'll be back\"|24|ill be back;\"May the Force be with you\"|20|may the force,force be with you;\"Here's Johnny\"|13|heres johnny;\"Show me the money\"|12|show me the money;\"You can't handle the truth\"|10|cant handle the truth;\"I'm the king of the world\"|8|king of the world;\"Houston, we have a problem\"|6|houston"]
  ],
  "Superheroes": [
    ["Name a superhero with no real superpowers", "Batman|46;Iron Man|22|tony stark,ironman;Black Widow|10|widow;Hawkeye|8;Green Arrow|6|arrow;Punisher|4"],
    ["Name a superhero's secret identity", "Clark Kent|30|clark;Peter Parker|26|peter;Bruce Wayne|22|bruce;Diana Prince|8|diana;Tony Stark|6|stark;Barry Allen|4|barry"]
  ],
  "Internet": [
    ["Name an app people spend too much time on", "TikTok|40|tik tok;Instagram|26|insta,ig;Facebook|12|fb;YouTube|10|you tube;X / Twitter|7|twitter,x;Snapchat|5|snap"],
    ["Name something people film for social media", "Their food|30|food,meal,dinner;Pets|22|pet,dog,cat;Dance trends|16|dance,dancing;Vacation|12|travel,trip,beach;Workouts|10|gym,workout;Pranks|6|prank"]
  ]
};

window.FAST = [
  ["Name a movie with a number in the title", "101 Dalmatians|28|dalmatians,101;Ocean's Eleven|20|oceans eleven,oceans 11,oceans;Se7en|14|seven;300|12;21 Jump Street|10|jump street;10 Things I Hate About You|8|10 things"],
  ["Name a famous talking animal in movies", "Donkey|30;Babe|20;Stuart Little|14|stuart;Garfield|12;Puss in Boots|10|puss;Remy|8|ratatouille"],
  ["Name a TV show set in New York", "Friends|32;Seinfeld|24;Sex and the City|16|satc;Law & Order|12|law and order;How I Met Your Mother|8|himym;Gossip Girl|6"],
  ["Name a reason you'd walk out of a movie", "Boring|40|bored;Too scary|20|scary;Phone call|14|phone,call;Bathroom|12|restroom,washroom,pee;Loud people|8|loud,talking;Crying baby|6|baby,kids"],
  ["Name something you see at a red carpet event", "Photographers|34|cameras,camera,paparazzi,photos;Celebrities|24|stars,celebs,actors;Fancy gowns|18|dress,dresses,gown,gowns;Interviews|12|interview,reporter,reporters;Security|6|guards;Fans|6|fan"],
  ["Name a famous movie or TV car", "DeLorean|34|back to the future;Batmobile|24;General Lee|12|dukes;KITT|10|knight rider;Herbie|10|love bug;Ecto-1|6|ecto,ghostbusters"],
  ["Name a TV game show", "Jeopardy!|32|jeopardy;Wheel of Fortune|26|wheel;Family Feud|18|feud;The Price Is Right|14|price is right;Who Wants to Be a Millionaire|10|millionaire"],
  ["Name a famous wizard or witch", "Harry Potter|36|harry,potter;Gandalf|24;Hermione|14;Merlin|10;Sabrina|8;Dumbledore|8"],
  ["Name a movie set in space", "Star Wars|30;Interstellar|20;Gravity|14;Alien|12;Apollo 13|10|apollo;The Martian|8|martian"],
  ["Name a show you'd watch with your grandparents", "Wheel of Fortune|30|wheel;Jeopardy!|24|jeopardy;The Golden Girls|16|golden girls;Murder, She Wrote|12|murder she wrote;M*A*S*H|10|mash;Matlock|8"]
];
