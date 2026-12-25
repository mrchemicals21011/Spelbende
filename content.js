// Alle vragen en opdrachten van Spelbende. Pas gerust aan of vul aan.
var LB = window.LB = {};

// Kinderfilter: exacte tekst van vragen en kaarten die alleen voor volwassenen zijn. Voeg er gerust regels aan toe.
LB.volw = [
  "seks in een tent",
  "naakt zwemmen in de sloot",
  "een open relatie",
  "een stuk of zes Jägerbommen",
  "stiekem rondjes lopen in mijn ondergoed",
  "Na vijf biertjes begon ik opeens ___.",
  "Ik heb nog nooit een SMS gestuurd terwijl ik dronken was en er spijt van had."
];

// Weetjesrace: [vraag, [antwoorden], index van het goede antwoord]
LB.quiz = [
  ["Wat is de hoofdstad van Australië?", ["Sydney", "Melbourne", "Canberra", "Perth"], 2],
  ["Hoeveel poten heeft een insect?", ["4", "6", "8", "10"], 1],
  ["Welke planeet staat het dichtst bij de zon?", ["Venus", "Mars", "Mercurius", "Aarde"], 2],
  ["Wat is het grootste zoogdier ter wereld?", ["Olifant", "Blauwe vinvis", "Giraffe", "Potvis"], 1],
  ["In welk land staat de scheve toren van Pisa?", ["Spanje", "Griekenland", "Italië", "Frankrijk"], 2],
  ["Hoeveel provincies heeft Nederland?", ["10", "11", "12", "13"], 2],
  ["Welke kleur krijg je als je blauw en geel mengt?", ["Groen", "Paars", "Oranje", "Bruin"], 0],
  ["Wie schilderde de Nachtwacht?", ["Van Gogh", "Rembrandt", "Vermeer", "Mondriaan"], 1],
  ["Wat is het hoogste punt van Nederland (Europees deel)?", ["Vaalserberg", "Amerongse Berg", "Posbank", "Holterberg"], 0],
  ["Hoeveel minuten zitten er in een uur en een kwartier?", ["65", "70", "75", "80"], 2],
  ["Welk dier legt de grootste eieren?", ["Struisvogel", "Emoe", "Kip", "Krokodil"], 0],
  ["Wat drinkt een koala bijna nooit?", ["Water", "Melk", "Sap", "Thee"], 0],
  ["In welk jaar zette de eerste mens voet op de maan?", ["1965", "1969", "1972", "1959"], 1],
  ["Welke oceaan is het grootst?", ["Atlantische", "Indische", "Stille", "Noordelijke IJszee"], 2],
  ["Hoe heet de munt van Japan?", ["Yuan", "Won", "Yen", "Roepie"], 2],
  ["Welk getal is een priemgetal?", ["21", "27", "29", "33"], 2],
  ["Wat is de chemische afkorting van goud?", ["Go", "Gd", "Au", "Ag"], 2],
  ["Welke rivier stroomt door Nijmegen?", ["Maas", "Waal", "IJssel", "Rijn"], 1],
  ["Hoeveel spelers staan er per team op het veld bij voetbal?", ["9", "10", "11", "12"], 2],
  ["Wat is de langste rivier van Europa?", ["Donau", "Rijn", "Wolga", "Seine"], 2],
  ["Welk instrument heeft 88 toetsen?", ["Orgel", "Piano", "Accordeon", "Klavecimbel"], 1],
  ["Uit welk land komt de pizza margherita?", ["Spanje", "Italië", "Griekenland", "Portugal"], 1],
  ["Welk dier is het symbool van het WNF?", ["Tijger", "Panda", "IJsbeer", "Olifant"], 1],
  ["Wat is de grootste woestijn ter wereld (inclusief koude woestijnen)?", ["Sahara", "Gobi", "Antarctica", "Kalahari"], 2],
  ["Hoeveel kleuren heeft een regenboog meestal?", ["5", "6", "7", "8"], 2],
  ["Welke stad heet ook wel 'de Lichtstad'?", ["Rome", "Parijs", "Londen", "Wenen"], 1],
  ["Hoe heet het jong van een kangoeroe?", ["Joey", "Kalf", "Pup", "Welp"], 0],
  ["Welke Nederlandse koning(in) regeerde vóór Willem-Alexander?", ["Juliana", "Beatrix", "Wilhelmina", "Emma"], 1],
  ["Hoeveel graden is een rechte hoek?", ["45", "90", "180", "360"], 1],
  ["Welk gas nemen planten vooral op voor fotosynthese?", ["Zuurstof", "Stikstof", "Koolstofdioxide", "Helium"], 2],
  ["Wat is de hoofdstad van Canada?", ["Toronto", "Ottawa", "Vancouver", "Montreal"], 1],
  ["Welke vogel kan achteruit vliegen?", ["Kolibrie", "Mus", "Meeuw", "Uil"], 0],
  ["Hoeveel seconden heeft een minuut?", ["50", "60", "100", "30"], 1],
  ["Welk land heeft de vorm van een laars?", ["Italië", "Griekenland", "Chili", "Noorwegen"], 0],
  ["Waar staat het Atomium?", ["Parijs", "Brussel", "Amsterdam", "Luxemburg"], 1],
  ["Welk orgaan pompt bloed door je lichaam?", ["Longen", "Lever", "Hart", "Nieren"], 2],
  ["Wat is bevroren water?", ["Stoom", "IJs", "Dauw", "Mist"], 1],
  ["Hoeveel dagen heeft februari in een schrikkeljaar?", ["28", "29", "30", "31"], 1],
  ["Welk dier heeft de langste nek?", ["Kameel", "Giraffe", "Struisvogel", "Lama"], 1],
  ["Welke kleur heeft een smaragd?", ["Rood", "Blauw", "Groen", "Paars"], 2],
  ["Hoe heet de beroemde klok in Londen?", ["Big Ben", "Tower Bell", "Old Tom", "Great Clock"], 0],
  ["Welke sport speelt men op Wimbledon?", ["Golf", "Cricket", "Tennis", "Polo"], 2],
  ["Wat eet een panda vooral?", ["Bamboe", "Vis", "Bessen", "Gras"], 0],
  ["Welk werelddeel is het grootst?", ["Afrika", "Azië", "Europa", "Amerika"], 1],
  ["Hoeveel benen heeft een spin?", ["6", "8", "10", "12"], 1],
  ["Wat is de hoofdstad van Spanje?", ["Barcelona", "Sevilla", "Madrid", "Valencia"], 2],
  ["Welke kaas komt oorspronkelijk uit Nederland?", ["Brie", "Gouda", "Cheddar", "Feta"], 1],
  ["Welke planeet heeft de opvallendste ringen?", ["Jupiter", "Saturnus", "Neptunus", "Mars"], 1],
  ["Waarmee meet je temperatuur?", ["Barometer", "Thermometer", "Kompas", "Liniaal"], 1],
  ["Hoeveel is 7 x 8?", ["54", "56", "58", "64"], 1],
  ["Welk dier slaapt ondersteboven?", ["Vleermuis", "Egel", "Eekhoorn", "Uil"], 0],
  ["In welke stad staat het Rijksmuseum?", ["Den Haag", "Rotterdam", "Amsterdam", "Utrecht"], 2]
];

// Krabbelkoning: woorden om te tekenen
LB.words = ["kerstboom","sneeuwpop","fiets","olifant","pannenkoek","giraffe","vuurtoren","molen","klomp","tulp","raket","piraat","zeemeermin","draak","kasteel","regenboog","paraplu","bril","tandenborstel","banaan","aardbei","ijsje","pizza","taart","kaars","cadeau","slee","rendier","pinguïn","ijsbeer","schaap","koe","kip","varken","hond","kat","konijn","vis","haai","walvis","octopus","krab","slak","vlinder","bij","spin","uil","papegaai","schildpad","krokodil","slang","aap","leeuw","zebra","kameel","trein","vliegtuig","boot","auto","tractor","brandweerauto","helikopter","onderzeeër","fietsbel","gitaar","trommel","piano","trompet","voetbal","tennis","zwembad","strand","zon","maan","ster","wolk","bliksem","sneeuwvlok","vulkaan","berg","eiland","boom","bloem","cactus","paddenstoel","huis","brug","toilet","bad","bed","stoel","lamp","klok","telefoon","televisie","computer","robot","spook","heks","tovenaar","koning","kroon","zwaard","schatkist","sleutel","hamer","schaar","ladder","emmer","schoen","sok","muts","sjaal","handschoen","jas","broek","snor","baard","oog","neus","tand","hart","skelet","dansen","slapen","zwemmen","schaatsen","koken","snurken","niezen","vissen","fotograferen"];

// Bluf: [vraag met ___, echte antwoord]
LB.bluff = [
  ["Een octopus heeft ___ harten.", "drie"],
  ["Het nationale dier van Schotland is de ___.", "eenhoorn"],
  ["De kortste oorlog ooit (Engeland tegen Zanzibar, 1896) duurde ongeveer 38 ___.", "minuten"],
  ["Botanisch gezien is een banaan een ___.", "bes"],
  ["Het woord 'robot' komt oorspronkelijk uit het ___.", "Tsjechisch"],
  ["Koala's hebben, net als mensen, unieke ___.", "vingerafdrukken"],
  ["Wombats poepen in de vorm van ___.", "blokjes"],
  ["Het eerste product dat ooit met een streepjescode werd gescand, was een pakje ___.", "kauwgom"],
  ["Zeeotters houden tijdens het slapen elkaars ___ vast.", "poten"],
  ["Een groep uilen heet in het Engels een ___.", "parliament"],
  ["Een groep flamingo's heet in het Engels een ___.", "flamboyance"],
  ["Op Venus duurt een dag langer dan een ___.", "jaar"],
  ["In de 19e eeuw werd ketchup in Amerika verkocht als ___.", "medicijn"],
  ["In Nederland zijn er meer ___ dan inwoners.", "fietsen"],
  ["De Nederlandse vlag was eerst oranje-wit-___.", "blauw"],
  ["Cleopatra leefde dichter bij de maanlanding dan bij de bouw van de ___.", "piramides van Gizeh"],
  ["Het Engelse woord 'nice' betekende vroeger ___.", "dom"],
  ["Sommige pinguïns geven een partner een ___ als liefdesbewijs.", "kiezelsteen"],
  ["Een kameel heeft per oog ___ oogleden.", "drie"],
  ["Vlinders proeven met hun ___.", "poten"],
  ["Een 'jiffy' is in de natuurkunde echt een eenheid van ___.", "tijd"],
  ["De Eiffeltoren wordt in de zomer zo'n 15 centimeter ___.", "hoger"],
  ["De eerste ijslolly werd per ongeluk uitgevonden door een jongen van ___ jaar.", "elf"],
  ["Flamingo's zijn roze door de ___ die ze eten.", "garnaaltjes"],
  ["Een jaar op Mercurius duurt ongeveer ___ aardse dagen.", "88"],
  ["Een slak heeft geen botten, maar wel duizenden ___.", "tanden"],
  ["De Oxford-universiteit is ouder dan het rijk van de ___.", "Azteken"],
  ["In Japan bestaat een eiland waar vooral ___ wonen, en geen mensen.", "konijnen"]
];

// Wie van ons...
LB.who = [
  "Wie van ons zou als eerste verdwalen in een IKEA?",
  "Wie van ons zou het langst overleven op een onbewoond eiland?",
  "Wie van ons valt het eerst in slaap op deze avond?",
  "Wie van ons zou per ongeluk beroemd worden op internet?",
  "Wie van ons eet het laatste koekje stiekem op?",
  "Wie van ons zingt het hardst mee met de radio?",
  "Wie van ons zou een spookhuis als eerste uit rennen?",
  "Wie van ons heeft de grappigste lach?",
  "Wie van ons zou miljonair worden en het binnen een jaar kwijt zijn?",
  "Wie van ons komt altijd te laat?",
  "Wie van ons zou het best een talentenjacht winnen?",
  "Wie van ons praat tegen planten of huisdieren?",
  "Wie van ons zou een koekjesbakwedstrijd winnen?",
  "Wie van ons verliest het vaakst zijn sleutels?",
  "Wie van ons zou als eerste een selfie maken met een beroemdheid?",
  "Wie van ons is het slechtst in verliezen bij een spelletje?",
  "Wie van ons zou een eigen YouTube-kanaal beginnen?",
  "Wie van ons zou het beste een geheim bewaren?",
  "Wie van ons huilt het snelst bij een film?",
  "Wie van ons zou in een quiz op tv alles fout raden?",
  "Wie van ons danst het gekst op een feestje?",
  "Wie van ons zou een kat als baas hebben in plaats van andersom?",
  "Wie van ons zou als eerste naar Mars verhuizen?",
  "Wie van ons heeft de meeste ongelezen berichten?",
  "Wie van ons pakt altijd het grootste stuk taart?",
  "Wie van ons zou het best een escaperoom oplossen?",
  "Wie van ons vertelt de slechtste moppen?",
  "Wie van ons wordt het eerst chagrijnig als er geen eten is?",
  "Wie van ons zou een oude ridder zijn in een vorig leven?",
  "Wie van ons zou in een horrorfilm als eerste verdwijnen?",
  "Wie van ons heeft het meeste schoenen?",
  "Wie van ons zou het best de baas van een land kunnen zijn?",
  "Wie van ons doet het langst over douchen?",
  "Wie van ons zou als eerste in een sneeuwbalgevecht beginnen?",
  "Wie van ons kan het slechtst stilzitten?",
  "Wie van ons verzint de beste smoesjes?",
  "Wie van ons zou het eerst een tatoeage van een kip nemen?",
  "Wie van ons zou een goede detective zijn?",
  "Wie van ons kijkt het vaakst op zijn telefoon?",
  "Wie van ons zou de beste juf of meester zijn?"
];

// Schatten maar: [vraag, antwoord, eenheid]
LB.est = [
  ["Hoeveel toetsen heeft een gewone piano?", 88, "toetsen"],
  ["Hoeveel botten heeft een volwassen mens?", 206, "botten"],
  ["Hoe hoog is de Mount Everest?", 8849, "meter"],
  ["Hoe lang is de Afsluitdijk?", 32, "km"],
  ["In welk jaar opende de Efteling?", 1952, ""],
  ["Hoeveel officiële Elfstedentochten zijn er verreden?", 15, "tochten"],
  ["Hoeveel tanden heeft een volwassene, met verstandskiezen?", 32, "tanden"],
  ["Hoe lang is een marathon?", 42, "km"],
  ["Hoeveel seconden zitten er in een dag?", 86400, "seconden"],
  ["Hoe ver is de maan gemiddeld van de aarde?", 384400, "km"],
  ["Hoeveel liter bloed heeft een volwassene ongeveer?", 5, "liter"],
  ["Hoe hoog is de Vaalserberg?", 322, "meter"],
  ["In welk jaar werd Willem-Alexander koning?", 2013, ""],
  ["Hoeveel molens staan er bij Kinderdijk?", 19, "molens"],
  ["Hoeveel landen zitten er in de Europese Unie?", 27, "landen"],
  ["Hoe oud werd koningin Juliana?", 94, "jaar"],
  ["Hoe snel gaat licht ongeveer?", 300000, "km per seconde"],
  ["Hoe hoog is de Eiffeltoren, met antennes?", 330, "meter"],
  ["Hoeveel kaarten met harten zitten er in een gewoon kaartspel?", 13, "kaarten"],
  ["In welk jaar betaalden we voor het eerst met euromunten en -biljetten?", 2002, ""],
  ["Hoeveel bewoonde Nederlandse Waddeneilanden zijn er?", 5, "eilanden"],
  ["Hoeveel dagen telt een schrikkeljaar?", 366, "dagen"],
  ["Hoeveel uur slaapt een koala ongeveer per dag?", 20, "uur"],
  ["Hoeveel hokjes heeft een schaakbord?", 64, "hokjes"],
  ["Hoeveel stippen staan er in totaal op een dobbelsteen?", 21, "stippen"],
  ["Hoeveel weken heeft een jaar (afgerond)?", 52, "weken"],
  ["Hoe lang is een voetbalwedstrijd zonder blessuretijd?", 90, "minuten"],
  ["Hoeveel kilo weegt een volwassen Afrikaanse olifant ongeveer?", 6000, "kilo"]
];

// Hitlijn: categorieën met [titel, artiest, jaar]. Tijdvakken (jaren 80 enz.) worden automatisch gemaakt.
LB.hitcats = [
 {id:"pop", name:"Pophits", songs:[
  ["Bohemian Rhapsody","Queen",1975],["Billie Jean","Michael Jackson",1983],["Smells Like Teen Spirit","Nirvana",1991],
  ["Dancing Queen","ABBA",1976],["Waterloo","ABBA",1974],["Yesterday","The Beatles",1965],["Hey Jude","The Beatles",1968],
  ["Imagine","John Lennon",1971],["Like a Prayer","Madonna",1989],["...Baby One More Time","Britney Spears",1998],
  ["Wannabe","Spice Girls",1996],["Rolling in the Deep","Adele",2010],["Someone Like You","Adele",2011],["Hello","Adele",2015],
  ["Uptown Funk","Mark Ronson ft. Bruno Mars",2014],["Shape of You","Ed Sheeran",2017],["Despacito","Luis Fonsi ft. Daddy Yankee",2017],
  ["Blinding Lights","The Weeknd",2019],["Bad Guy","Billie Eilish",2019],["Crazy in Love","Beyoncé",2003],["Hips Don't Lie","Shakira",2006],
  ["Umbrella","Rihanna",2007],["Poker Face","Lady Gaga",2008],["Viva la Vida","Coldplay",2008],["Seven Nation Army","The White Stripes",2003],
  ["Wonderwall","Oasis",1995],["Livin' on a Prayer","Bon Jovi",1986],["Africa","Toto",1982],["Jailhouse Rock","Elvis Presley",1957],
  ["Johnny B. Goode","Chuck Berry",1958],["(I Can't Get No) Satisfaction","The Rolling Stones",1965],["Respect","Aretha Franklin",1967],
  ["What a Wonderful World","Louis Armstrong",1967],["Let It Be","The Beatles",1970],["Space Oddity","David Bowie",1969],
  ["Another Brick in the Wall (Part 2)","Pink Floyd",1979],["Video Killed the Radio Star","The Buggles",1979],["Don't Stop Believin'","Journey",1981],
  ["Girls Just Want to Have Fun","Cyndi Lauper",1983],["Never Gonna Give You Up","Rick Astley",1987],["I Will Always Love You","Whitney Houston",1992],
  ["Believe","Cher",1998],["Oops!... I Did It Again","Britney Spears",2000],["Hey Ya!","OutKast",2003],["Rehab","Amy Winehouse",2006],
  ["Bad Romance","Lady Gaga",2009],["I Gotta Feeling","The Black Eyed Peas",2009],["Call Me Maybe","Carly Rae Jepsen",2011],
  ["Somebody That I Used to Know","Gotye",2011],["Get Lucky","Daft Punk",2013],["Shake It Off","Taylor Swift",2014],["Dance Monkey","Tones and I",2019],
  ["drivers license","Olivia Rodrigo",2021],["As It Was","Harry Styles",2022],["Flowers","Miley Cyrus",2023],["Espresso","Sabrina Carpenter",2024]
 ]},
 {id:"fout", name:"Foute hits", songs:[
  ["The Ketchup Song (Aserejé)","Las Ketchup",2002],["Mambo No. 5","Lou Bega",1999],["Barbie Girl","Aqua",1997],["Cotton Eye Joe","Rednex",1994],
  ["Who Let the Dogs Out","Baha Men",2000],["Gangnam Style","PSY",2012],["The Fox (What Does the Fox Say?)","Ylvis",2013],
  ["Viva Hollandia","Wolter Kroes",2008],["Agadoo","Black Lace",1984],["Y.M.C.A.","Village People",1978],["Achy Breaky Heart","Billy Ray Cyrus",1992],
  ["Hey Baby","DJ Ötzi",2000],["Ice Ice Baby","Vanilla Ice",1990],["Livin' la Vida Loca","Ricky Martin",1999],["Lambada","Kaoma",1989],
  ["Kvraagetaan","Fixkes",2007],["Party Rock Anthem","LMFAO",2011],["Danza Kuduro","Don Omar",2010],["Gasolina","Daddy Yankee",2004],
  ["Het Smurfenlied","Vader Abraham",1977],["Rasputin","Boney M.",1978],["Europapa","Joost Klein",2024],["Ding-a-dong","Teach-In",1975]
 ]},
 {id:"disco", name:"Disco", songs:[
  ["Stayin' Alive","Bee Gees",1977],["Night Fever","Bee Gees",1978],["I Will Survive","Gloria Gaynor",1978],["Le Freak","Chic",1978],["Good Times","Chic",1979],
  ["Don't Leave Me This Way","Thelma Houston",1976],["I Feel Love","Donna Summer",1977],["Hot Stuff","Donna Summer",1979],["Celebration","Kool & the Gang",1980],
  ["We Are Family","Sister Sledge",1979],["He's the Greatest Dancer","Sister Sledge",1979],["Boogie Wonderland","Earth, Wind & Fire",1979],["September","Earth, Wind & Fire",1978],
  ["Daddy Cool","Boney M.",1976],["Ma Baker","Boney M.",1977],["Rivers of Babylon","Boney M.",1978],["Gimme! Gimme! Gimme!","ABBA",1979],["Funkytown","Lipps Inc.",1980],
  ["Don't Stop 'Til You Get Enough","Michael Jackson",1979],["Car Wash","Rose Royce",1976],["Ring My Bell","Anita Ward",1979],["Kung Fu Fighting","Carl Douglas",1974],
  ["Lady Marmalade","Labelle",1974],["Upside Down","Diana Ross",1980],["Get Down Tonight","KC and the Sunshine Band",1975],["That's the Way (I Like It)","KC and the Sunshine Band",1975],
  ["Don't Start Now","Dua Lipa",2019],["Levitating","Dua Lipa",2020]
 ]},
 {id:"dance", name:"Dance & hardstyle", songs:[
  ["Lose My Mind","Wildstylez ft. Niels Geusebroek",2012],["Dragonborn","Headhunterz",2012],["Rainbow in the Sky","DJ Paul Elstak",1995],["Booyah","Showtek",2013],
  ["Spaceman","Hardwell",2012],["Animals","Martin Garrix",2013],["Red Lights","Tiësto",2013],["This Is What It Feels Like","Armin van Buuren",2013],
  ["Take Over Control","Afrojack ft. Eva Simons",2010],["Levels","Avicii",2011],["Wake Me Up","Avicii",2013],["Sandstorm","Darude",1999],
  ["No Limit","2 Unlimited",1993],["Get Ready for This","2 Unlimited",1991],["We're Going to Ibiza!","Vengaboys",1999],["Boom, Boom, Boom, Boom!!","Vengaboys",1998],
  ["How Much Is the Fish?","Scooter",1998],["Hyper Hyper","Scooter",1994]
 ]},
 {id:"nl", name:"Nederlandstalig", songs:[
  ["Zij gelooft in mij","André Hazes",1981],["Bloed, zweet en tranen","André Hazes",2002],["15 miljoen mensen","Fluitsma & Van Tijn",1996],
  ["Dromen zijn bedrog","Marco Borsato",1994],["Watskeburt?!","De Jeugd van Tegenwoordig",2005],["Ik neem je mee","Gers Pardoel",2011],["Zoutelande","BLØF ft. Geike Arnaert",2017],
  ["Drank & Drugs","Lil' Kleine & Ronnie Flex",2015],["Mag ik dan bij jou","Claudia de Breij",2011],["Het dorp","Wim Sonneveld",1965],
  ["Een beetje","Teddy Scholten",1959],["Ding-a-dong","Teach-In",1975],["Het Smurfenlied","Vader Abraham",1977],["Viva Hollandia","Wolter Kroes",2008],
  ["Kvraagetaan","Fixkes",2007],["Europapa","Joost Klein",2024],["Arcade","Duncan Laurence",2019],["Calm After the Storm","The Common Linnets",2014],
  ["Radar Love","Golden Earring",1973],["Venus","Shocking Blue",1969]
 ]},
 {id:"kerst", name:"Kersthits", songs:[
  ["Last Christmas","Wham!",1984],["All I Want for Christmas Is You","Mariah Carey",1994],["Do They Know It's Christmas?","Band Aid",1984],
  ["Fairytale of New York","The Pogues ft. Kirsty MacColl",1987],["Feliz Navidad","José Feliciano",1970],["Jingle Bell Rock","Bobby Helms",1957],
  ["Rockin' Around the Christmas Tree","Brenda Lee",1958],["White Christmas","Bing Crosby",1942],["Santa Tell Me","Ariana Grande",2014],["Mistletoe","Justin Bieber",2011],
  ["Wonderful Christmastime","Paul McCartney",1979],["Step Into Christmas","Elton John",1973],["Merry Christmas Everyone","Shakin' Stevens",1985],
  ["Happy Xmas (War Is Over)","John Lennon & Yoko Ono",1971],["Underneath the Tree","Kelly Clarkson",2013],["Christmas (Baby Please Come Home)","Darlene Love",1963],
  ["Santa Claus Is Comin' to Town","The Jackson 5",1970],["Have Yourself a Merry Little Christmas","Judy Garland",1944]
 ]},
 {id:"film", name:"Film & tv", songs:[
  ["My Heart Will Go On","Celine Dion",1997],["Let It Go","Idina Menzel",2013],["Eye of the Tiger","Survivor",1982],["Ghostbusters","Ray Parker Jr.",1984],
  ["Footloose","Kenny Loggins",1984],["(I've Had) The Time of My Life","Bill Medley & Jennifer Warnes",1987],["Take My Breath Away","Berlin",1986],
  ["Skyfall","Adele",2012],["Shallow","Lady Gaga & Bradley Cooper",2018],["Happy","Pharrell Williams",2013],["Can You Feel the Love Tonight","Elton John",1994],
  ["I Don't Want to Miss a Thing","Aerosmith",1998],["Men in Black","Will Smith",1997],["Flashdance... What a Feeling","Irene Cara",1983],
  ["Don't You (Forget About Me)","Simple Minds",1985],["Lose Yourself","Eminem",2002],["Mrs. Robinson","Simon & Garfunkel",1968],
  ["Everything Is Awesome","Tegan and Sara ft. The Lonely Island",2014]
 ]}
];

// Cadeau-dobbelspel: standaard opdrachten per ronde (aan te passen op het scherm)
LB.dice = {
  r1: [
    "Pak een cadeau van de stapel",
    "Jammer, je beurt is voorbij",
    "Pak een cadeau van de stapel",
    "Geef een cadeau aan je linkerbuur",
    "Pak een cadeau van de stapel",
    "Feest! Pak twee cadeaus van de stapel"
  ],
  r2: [
    "Draai de richting om",
    "Steel een cadeau van iemand naar keuze",
    "Iedereen geeft één cadeau door naar rechts",
    "Iedereen geeft één cadeau door naar links",
    "Geef een cadeau aan wie de minste heeft",
    "Ruil een cadeau met iemand naar keuze"
  ]
};

// Wie ben ik? Algemene personages. Eigen personages en foto's voeg je zelf toe op het scherm.
LB.chars = ["De piraat", "De astronaut", "De brandweerman", "De kok", "De clown", "De tovenaar", "De ridder", "De ninja", "De detective", "De cowboy", "De dokter", "De bakker", "De politieagent", "De boer", "De kapitein", "De zeemeermin", "De vampier", "Het spook", "De robot", "De dinosaurus", "De draak", "De prinses", "De koning", "De heks", "De eenhoorn", "De yeti", "De mummie", "De superheld", "De kabouter", "Het buitenaardse wezen", "De sneeuwpop", "De kerstelf", "De schaatser", "De wielrenner", "De dirigent", "De goochelaar", "De postbode", "De schilder", "De piloot", "De olifant", "De giraffe", "De pinguïn", "De octopus", "De papegaai", "De uil", "De kameleon", "De luiaard", "De panda", "De kikker", "De zwerver met een hoed"];

// Raad de foto: emoji-plaatjes [plaatje, naam]
LB.emoji = [["🐘","Olifant"],["🦒","Giraffe"],["🐧","Pinguïn"],["🦊","Vos"],["🐙","Octopus"],["🦉","Uil"],["🐢","Schildpad"],["🦆","Eend"],["🐝","Bij"],["🦋","Vlinder"],["🚲","Fiets"],["🚜","Tractor"],["🚒","Brandweerauto"],["✈️","Vliegtuig"],["🚀","Raket"],["🏰","Kasteel"],["🌷","Tulp"],["🍕","Pizza"],["🍩","Donut"],["🍌","Banaan"],["🍓","Aardbei"],["🥕","Wortel"],["🍔","Hamburger"],["🧀","Kaas"],["🎸","Gitaar"],["🥁","Trommel"],["🎹","Piano"],["⚽","Voetbal"],["🎄","Kerstboom"],["⛄","Sneeuwpop"],["🕯️","Kaars"],["🎁","Cadeau"],["👑","Kroon"],["🧦","Sok"],["🌈","Regenboog"],["🌵","Cactus"],["🍄","Paddenstoel"],["🐌","Slak"],["🦀","Krab"],["🐳","Walvis"],["🦈","Haai"],["🐸","Kikker"],["🦁","Leeuw"],["🐼","Panda"]];

// Verhaaltjes maken: openingszinnen
LB.story = [
  "Op een regenachtige dinsdag vond oma een deur in de kelder die er gisteren nog niet was.",
  "Niemand wist waarom de hond ineens een pak aan had.",
  "Toen de wekker ging, lag er een pinguïn in mijn bed.",
  "Het was precies middernacht toen de koelkast begon te praten.",
  "De nieuwe buurman had een rare gewoonte: hij ging elke avond met een ladder naar buiten.",
  "Tijdens de kerstdiner viel plotseling de stroom uit, en toen gebeurde het.",
  "Papa kwam thuis met een kameel en zei alleen maar: 'Ik kan het uitleggen.'",
  "In de zak van mijn jas zat iets wat daar zeker niet thuishoorde.",
  "Op het schoolplein stond opeens een ufo geparkeerd.",
  "Het geheime recept van de bakker bleek helemaal niet geheim te zijn.",
  "Zodra ik de brief opende, wist ik dat mijn leven nooit meer hetzelfde zou zijn.",
  "Het begon allemaal met een gewone boodschap bij de supermarkt."
];

// Zinnen aanvullen: gezellig (fam) en pittig (adult, 18+). ___ is de lege plek.
LB.fill = {
  fam: {
    p: [
      "De Kerstman vertelde in een interview dat hij stiekem ___ in zijn slee heeft.",
      "Oma's beroemde geheime recept bevat ___.",
      "Tijdens de familiefoto riep opa ineens: '___!'",
      "Het vreemdste cadeau dat ik ooit kreeg: ___.",
      "Wat vind je in de tas van mama? ___.",
      "Mijn superkracht is ___.",
      "Het nieuwe pretpark heet 'De wereld van ___'.",
      "In de schoenendoos onder mijn bed zit ___.",
      "De buurman klaagde over ___ in onze tuin.",
      "Wat zei de kat toen de baas thuiskwam? '___'",
      "Op de eerste dag in de ruimte hadden de astronauten ___ nodig.",
      "De winnaar van Het Familie Talent was een act met ___.",
      "Papa's grootste geheim is ___.",
      "Het stond in de krant: 'Dorp in rep en roer door ___'.",
      "Elke ochtend begin ik de dag met ___.",
      "Pas na vijf minuten ontdekte ik dat ik ___ in mijn zak had.",
      "Het ergste wat je op een picknick kunt tegenkomen: ___.",
      "Mijn trouwe huisdier is eigenlijk ___.",
      "Sinterklaas vergat dit jaar helemaal ___.",
      "Op het schoolreisje mocht niemand ___ meenemen.",
      "Het geheim van een goed verjaardagsfeestje: ___.",
      "Als ik president was, verbood ik meteen ___.",
      "Het eerste woord van de baby was geen 'mama' maar '___'.",
      "De juf gaf een gouden ster aan het kind dat ___ had gemaakt.",
      "Het nieuwste kinderboek gaat over een held die ___ redt.",
      "In mijn geheime bibliotheek staat een boek over ___.",
      "Bij de tandarts vond ik ___ tussen mijn tanden.",
      "Opa kwam onverwacht binnen met ___ onder zijn arm.",
      "Het verrassingsfeestje werd verpest door ___.",
      "De ambulance kwam omdat iemand ___ probeerde te redden.",
      "De toeristengids waarschuwt voor ___ in dit dorp.",
      "De beste uitvinding van dit jaar is ___.",
      "In de tuin van de Efteling staat ineens ___.",
      "Het geheim van de kok in het restaurant is ___.",
      "Mijn dagboek begint met de zin: '___'.",
      "Op de schoolfoto stond ik naast ___.",
      "Op de camping zag ik ___ bij de douches.",
      "De vakantie was perfect, behalve ___.",
      "Uit nieuw onderzoek blijkt dat ___ je slimmer maakt.",
      "De geheime code van onze familie is '___'.",
      "Het bordspel van het jaar heet '___ en de vergeten schat'.",
      "Op de kermis won ik ___.",
      "Het kerstdiner werd gered door ___.",
      "De kinderen zongen luid: '___!'",
      "Sinterklaas stuurde een brief met de tekst: '___'.",
      "Mijn zusje heeft een tekening gemaakt van ___."
    ],
    a: [
      "een dansende kip","opa's gebit","drie kilo spruitjes","een verdwaalde pinguïn","een kat met een hoedje","een zak bagels van gisteren",
      "de hond van de buren","een gigantische spin","een nepsnor","een rapende kameel","een emmer slijm","een kapotte föhn",
      "te veel kaas","een ontploft cadeau","een zingende koelkast","stiekem koekjes eten","een stel sokken zonder tenen","een heel grote pannenkoek",
      "een mislukte tovertruc","een hamster in een pak","mijn sokken in de magnetron","een extra lange boodschappenlijst","een kerstboom op wieltjes","de afstandsbediening van de hele wereld",
      "een bakje warme pap","een konijn dat Frans spreekt","een slaperige giraffe","een schaatsende tante","een hele doos confetti","de geheime kamer van oma",
      "een aangespoelde zeemeermin","een worst met een gezicht","een tractor in de woonkamer","een volledig opgegeten taart","een bril met veren","een dikke kus van opa",
      "een stoofpotje van maandag","een onzichtbare vriend","een school vol eenden","een kar vol zwaar fruit","een knuffelbeer met een pistool van water","een extra lange sjaal",
      "te hard fluiten in de lift","een pannenkoek op mijn hoofd","een reusachtige regenboog","een rondje karaoke","een flesje toverdrank","een jaar lang alleen maar pasta",
      "de vader van de tandenfee","een stel plastic oren","een dolle puppy","een winterjas in de zomer","een kapotte trampoline","een vogel met een plan",
      "een tosti met drop","de grootste sneeuwbal ter wereld","een gat in de lucht","een verstopte schat in de wc","een koe op het dak","een extra zakje chips",
      "een opblaasbare flamingo","een zingende tomaat","een kist vol gummibeertjes","een sneeuwkanon in de zomer",
      "een ballon met een gezicht","een schaatsende hond","een pizza zo groot als de eettafel","een boek over slakken",
      "een kip met een zonnebril","een dinosaurus op het station","een gitaar van kaas","een thermosfles met cacao en spinazie",
      "een knuffel met een valse snor","een wekker die in het Chinees praat","een oud fietsje met vierkante wielen","een schoen die blèrt",
      "een kroon van aluminiumfolie","een gouden spatel","een bus vol mieren","een konijn in de koelkast",
      "een vlieg in de soep","een ijsje met een paraplu","een boek met alleen lege bladzijden","een zeepbel van twee meter",
      "een kruiwagen vol stroopwafels","een natte hond in de lift","een schilderij van de kat","een stapel pannenkoeken tot aan het plafond",
      "een ukelele van piepschuim","een dikke, mopperende kikker","een buitenaardse sok","een oud robotje dat niet meer wil",
      "een paard in de keuken","de verkeerde bril van opa","een reusachtig klein koekje","een tandenborstel die zingt",
      "een stoomtrein die achteruit rijdt","een kikkerbal","een slaapmuts met ogen","een Sinterklaasliedje in het Engels",
      "een worm in de appel","een echte kerstman op een fiets","een koffer vol knikkers","een haarband van vijftien meter",
      "een opgeblazen krokodil","een ballon die niet naar beneden wil","het kleurboek van de buurvrouw","een gouden schep",
      "een stuk kaas dat danst","de allerlangste sneeuwbal","een hart van uitgeknipt papier","een slaapzak van zebra's"
    ]
  },
  adult: {
    p: [
      "Ik werd wakker naast ___.",
      "Mijn zoekgeschiedenis bestaat vooral uit ___.",
      "Op het personeelsfeest zagen we de directeur ___.",
      "Tinder-bio: 'Ik hou van lange wandelingen, goede wijn en ___.'",
      "Na vijf biertjes begon ik opeens ___.",
      "Het geheim van een gelukkig huwelijk? ___.",
      "Op mijn begrafenis wil ik ___.",
      "Ik had nooit gedacht dat ___ me zo kon opwinden.",
      "Mijn therapeut zegt dat mijn probleem ___ is.",
      "Het ergste wat je op een eerste date kunt zeggen: '___'",
      "Elke vrijdagmiddag op kantoor draait het om ___.",
      "Mijn moeder mag nooit weten van ___.",
      "In het weekend ben ik ongeveer 70% ___.",
      "Dit jaar kreeg ik van mijn schoonouders ___.",
      "Vorige zondag moest ik ___ uitleggen aan de politie.",
      "Mijn gênantste moment: ___ tijdens een vergadering.",
      "Wat zeg je tegen je baas na een heftig bedrijfsuitje? '___'",
      "De nieuwe wet verbiedt ___ in het openbaar.",
      "Ik wil niet opscheppen, maar ik ben echt goed in ___.",
      "Niemand weet dat ik stiekem ___ heb in de logeerkamer.",
      "De bruiloft werd verpest door ___.",
      "Ik betrapte mijn buurman met ___.",
      "Wat mij echt op de zenuwen werkt: ___.",
      "Het nieuwste vakantieprogramma van de sportclub bevat ___.",
      "Mijn schoonfamilie gaf me voor mijn verjaardag ___.",
      "Na het bruiloftsfeest werd de dj aangeklaagd wegens ___.",
      "Het gemeentebestuur kondigde aan dat ___ voortaan verboden is.",
      "De nieuwe app van de bank kan nu ook ___.",
      "Het pijnlijke gesprek begon met: 'Schat, we moeten praten over ___.'",
      "De eerste vergadering van de tuinvereniging ging over ___.",
      "Waar ik het meeste spijt van heb: ___.",
      "Mijn ex stuurde mij alleen maar een foto van ___.",
      "De huisarts zei: 'Minder ___, meer slaap.'",
      "Mijn Spotify Wrapped toont vooral ___.",
      "Het stoute geheim van de kerkenraad is ___.",
      "De buurman van de overkant werd gesnapt met ___.",
      "In de familie-appgroep gaat het al weken over ___.",
      "Het eerste wat ik doe na mijn vijftigste verjaardag is ___.",
      "De cursus 'assertief leven' begon met ___.",
      "Op de wandeltocht stuitten we op ___.",
      "De huwelijksbelofte werd aangepast tot: 'Ik beloof je ___.'",
      "Mijn kat kwam met de vraag waarom er ___ in mijn bed lag.",
      "Het verschil tussen een goed en een slecht feestje is ___.",
      "Mijn sollicitatiebrief eindigde met: 'Ik ben de perfecte kandidaat voor ___.'",
      "Het nieuwe datingfilter heet 'Alleen mensen met ___'.",
      "Mijn moeder kwam thuis met ___ en zei dat het 'gezond' was."
    ],
    a: [
      "een emmer goedkope wijn","te veel bier","een tweede date met mijn ex","een kater van drie dagen","een geheime tweede telefoon","naakt zwemmen in de sloot",
      "een speeltje in mijn handtas","een slecht idee om drie uur 's nachts","een onbetaalde rekening","een vieze mop","mijn schoonmoeder in bikini","een ranzige foto in de familie-app",
      "een voicemail die ik nooit had moeten insturen","de sleutel van de verkeerde kamer","drie shots tequila","een stripteasedanser op moeders verjaardag","een hardnekkige scheet","het geluid van de buren",
      "een stapel schulden","een open relatie","chantage met oude foto's","een tattoo van mijn ex","een bierbuik met een naam","een compleet verkeerd appje",
      "een dubbel leven","ruzie over de afstandsbediening","seks in een tent","de grap van de directeur","een stuk of zes Jägerbommen","een hond die alles zag",
      "een extreem lange stilte","een zwembroek van twee maten te klein","stiekem rondjes lopen in mijn ondergoed","een heel slecht voorgevoel","een nacht in de cel","een dronken sollicitatiegesprek",
      "een kater en een nieuwe tattoo","een erectie in de verkeerde vergadering","een walk of shame in pyjama","geheime foto's op de laptop van papa","een slechte beoordeling op Google","mijn tweede vrouw",
      "een broodje frikandel op de bruiloft","te veel wijn op een doopfeest","de bouwvakker van de overkant","een chronische kater","een gênante sms aan de verkeerde","een goed gevulde wijnkelder",
      "een ongelukkig corrigerend gesprek","een zakje van onbekende herkomst","een middelvinger tijdens de preek","een hele fles gin voor het ontbijt","onenightstands met de hele straat","een heel erg expliciet dagboek",
      "een mislukte poging tot flirten","een stel handboeien in de la van oma","de pedicure van mijn schoonvader","mijn blote bips op Facebook","een nachtmerrie over mijn leraar","een buik vol kroketten en spijt",
      "drie liter goedkope prosecco","een zelfgemaakte limoncello van zestig procent","een vrijgezellenfeest in een kippenhok","een belastingaangifte gemaakt na drie wijnen",
      "een trouwjurk die nooit meer dicht gaat","een goedkope wijn met een mooi etiket","een tinder-match die mijn moeder al kent","een bingoavond met vals spelen",
      "een dronken oom met een microfoon","een pensioenfeest met een quiz over seks","een tuinkabouter met een valse baard","de burgemeester in een onderbroek",
      "een koffiemachine met een eigen willetje","een smoking dat al drie keer is doorgegeven","een ego zo groot als de kantine","een schoonmoeder die alles op Facebook zet",
      "de dronken dj van het jubileum","een kledingkast met één nette blouse","een oud vriendinnetje dat nu in de gemeenteraad zit","een bh die aan de waslijn hangt bij de buren",
      "een gouden tandenborstel in de kerk","een kater van het bruiloftsfeest","een stapel bitterballen van de vorige borrel","een kantoorplant die alles hoort",
      "een verkeerde schoen bij de sollicitatie","een koud gebakken eitje met spijt","een tomatensoep met te veel bitterballen","een hele zak zure drop van de bruid",
      "een gesprek over de ontbijtkoek van de baas","een rondje dansen op het graf van de oude hond","een bokspauze in de wc","een fotoalbum van de vrijgezellendagen"
    ]
  }
};

// Kinderfilter: de pittige stand (18+) valt helemaal weg met het kinderfilter aan
LB.volw = LB.volw.concat(LB.fill.adult.p, LB.fill.adult.a);

// Ondertitel de foto: plaatjes van emoji [plaatje]
LB.scenes = ["🐱🍕","👵🚀","🐘🛁","🐶🎤","👻🍝","🦆👑","🐸☕","🤖🎂","🐧🏄","🦁💅","🐢🏁","🐙🎸","🎅🏖️","🐮🛰️","🐻🛒","🦒🚿","🐷🎻","🐔🕶️","🦉📚","🐭🧀🕵️"];

// Pinokkio: verhaalvragen voor de verteller
LB.pin = [
  "Vertel over je eerste (bij)baantje.","Vertel over de gekste plek waar je ooit hebt geslapen.","Vertel over een keer dat je werd betrapt.","Vertel over je slechtste vakantie.",
  "Vertel over het stomste cadeau dat je ooit gaf of kreeg.","Vertel over een beroemd persoon die je ooit ontmoette.","Vertel over je eerste verliefdheid.","Vertel over een keer dat je bijna gewond raakte.",
  "Vertel over een talent waar niemand van weet.","Vertel over je gênantste moment op school of werk.","Vertel over iets dat je kapotmaakte en niet durfde te zeggen.","Vertel over een keer dat je verdwaalde.",
  "Vertel over het vreemdste wat je ooit at.","Vertel over een droom die je nooit vergeet.","Vertel over een kinderstreek waar je mee wegkwam.","Vertel over een ruzie die nergens over ging.",
  "Vertel over een kleine leugen die uit de hand liep.","Vertel over je engste moment.","Vertel over een keer dat je uitgelachen werd.","Vertel over het mooiste compliment dat je ooit kreeg."
];

// Verboden woord: [woord, [drie verboden woorden]]
LB.taboo = [
  ["Verjaardag",["taart","cadeau","feest"]],["Fiets",["wiel","trappen","rijden"]],["Sneeuwpop",["winter","wortel","sneeuw"]],["Pannenkoek",["bakken","stroop","deeg"]],
  ["Tandarts",["tanden","boren","mond"]],["Strand",["zand","zee","zon"]],["Brandweer",["vuur","blussen","slang"]],["Kerstboom",["kerst","versiering","dennen"]],
  ["Paraplu",["regen","nat","open"]],["Kapper",["haar","knippen","schaar"]],["Voetbal",["bal","doelpunt","spelen"]],["Vakantie",["reizen","zon","koffer"]],
  ["Koffie",["kop","drinken","bonen"]],["Boterham",["brood","beleg","kaas"]],["Slaapkamer",["bed","slapen","kussen"]],["Bioscoop",["film","popcorn","scherm"]],
  ["Trein",["spoor","station","rails"]],["Ziekenhuis",["dokter","patiënt","bed"]],["Piano",["toets","muziek","spelen"]],["Wekker",["wakker","ochtend","alarm"]],
  ["Supermarkt",["boodschappen","kar","winkel"]],["Zwembad",["zwemmen","water","badpak"]],["Ijsje",["koud","smelten","bolletje"]],["Verkeerslicht",["rood","groen","stoplicht"]],
  ["Spiegel",["kijken","glas","reflectie"]],["Kamperen",["tent","slaapzak","natuur"]],["Bakker",["brood","oven","winkel"]],["Computer",["toetsenbord","muis","scherm"]],
  ["Olifant",["slurf","grijs","groot"]],["Sinterklaas",["pakjes","baard","mijter"]],["Regenboog",["kleuren","regen","zon"]],["Gitaar",["snaren","muziek","spelen"]]
];

// Roddelronde: opdrachten om anoniem te schrijven
LB.gossipP = [
  "Schrijf iets geks wat je ooit hebt gedaan. Zonder je naam.",
  "Schrijf iets wat bijna niemand van je weet.",
  "Schrijf je geheime talent of een rare gewoonte.",
  "Schrijf je gênantste herinnering in één zin.",
  "Schrijf iets waar je stiekem bang voor bent."
];

// ===== Drankspellen (18+) =====
LB.never = [
  "Ik heb nog nooit gehuild bij een film.","Ik heb nog nooit een appje naar de verkeerde persoon gestuurd.","Ik heb nog nooit stiekem in iemands telefoon gekeken.","Ik heb nog nooit op een feestje in slaap gevallen.",
  "Ik heb nog nooit een boete gekregen.","Ik heb nog nooit gelogen over mijn leeftijd.","Ik heb nog nooit een date afgezegd met een smoes.","Ik heb nog nooit iemand genegeerd op straat omdat ik hem niet wilde zien.",
  "Ik heb nog nooit een tattoo laten zetten.","Ik heb nog nooit zingend onder de douche gestaan.","Ik heb nog nooit mijn huissleutels verloren.","Ik heb nog nooit een kater gehad van meer dan één dag.",
  "Ik heb nog nooit een bruiloft gehad of bijgewoond waar ik moest huilen.","Ik heb nog nooit een cadeau doorgegeven aan iemand anders.","Ik heb nog nooit een film gekeken zonder het einde te weten.","Ik heb nog nooit mijn telefoon in het water laten vallen.",
  "Ik heb nog nooit stiekem geld geleend zonder het te zeggen.","Ik heb nog nooit op mijn werk gedaan alsof ik ziek was.","Ik heb nog nooit mijn ex gestalkt op social media.","Ik heb nog nooit naakt gezwommen.",
  "Ik heb nog nooit een ruzie gehad over de afstandsbediening.","Ik heb nog nooit een dikke leugen verteld om uit een situatie te komen.","Ik heb nog nooit iets gestolen, ook al was het klein.","Ik heb nog nooit in een andere taal gedroomd.",
  "Ik heb nog nooit een foto van mezelf verwijderd omdat ik er niet goed op stond.","Ik heb nog nooit een hele dag in pyjama doorgebracht.","Ik heb nog nooit een foute verjaardagsmelding gestuurd.","Ik heb nog nooit in een kerk gelachen.",
  "Ik heb nog nooit een karaokenummer gezongen.","Ik heb nog nooit mijn pasfoto aan iemand laten zien en gelogen over wie dat was.","Ik heb nog nooit met opzet de verkeerde kant op gefietst.","Ik heb nog nooit de bus gemist door te laat te zijn.",
  "Ik heb nog nooit een kus gegeven op de eerste date.","Ik heb nog nooit de politie gebeld.","Ik heb nog nooit een dagboek bijgehouden.","Ik heb nog nooit een foute grap gemaakt op een begrafenis.",
  "Ik heb nog nooit een andere naam opgegeven in een café.","Ik heb nog nooit een SMS gestuurd terwijl ik dronken was en er spijt van had.","Ik heb nog nooit een hele pizza in mijn eentje opgegeten.","Ik heb nog nooit een bord kapotgegooid."
];
LB.maj = [
  ["Pizza","Pasta"],["Strand","Bergen"],["Koffie","Thee"],["Zomer","Winter"],["Katten","Honden"],["Ochtendmens","Avondmens"],["Bier","Wijn"],["Netflix","Een boek"],
  ["Altijd te vroeg","Altijd te laat"],["Pannenkoeken","Poffertjes"],["Stad","Platteland"],["Zoet","Hartig"],["Camping","Hotel"],["Bellen","Appen"],["Kerst","Oud en nieuw"],["Frietjes met mayo","Frietjes met ketchup"],
  ["Douchen","Een bad nemen"],["Taart","IJs"],["Voetbal","Tennis"],["Sparen","Uitgeven"],["Thuis blijven","Uitgaan"],["Dansen","Zingen"],["Schaatsen","Skiën"],["Eerlijk antwoord","Een grapje"],
  ["Spoilers","Verrassing"],["Vakantie in het buitenland","Vakantie in Nederland"],["Zelf koken","Bestellen"],["Vroeg naar bed","Laat naar bed"],["Een dikke trui","Een dun jasje"],["Taart bakken","Taart eten"]
];
LB.wmd = [
  "Wie is het meest geneigd om als eerste dronken te worden?","Wie is het meest geneigd om te laat te komen?","Wie is het meest geneigd om op een feestje te gaan dansen op tafel?","Wie is het meest geneigd om stiekem de laatste chips op te eten?",
  "Wie is het meest geneigd om zijn telefoon kwijt te raken?","Wie is het meest geneigd om midden in een gesprek in slaap te vallen?","Wie is het meest geneigd om een rare tattoo te nemen?","Wie is het meest geneigd om een hele dag op de bank te hangen?",
  "Wie is het meest geneigd om hard te huilen bij een film?","Wie is het meest geneigd om te verdwalen met navigatie aan?","Wie is het meest geneigd om een geheim door te vertellen?","Wie is het meest geneigd om een dure aankoop te doen waar hij spijt van krijgt?",
  "Wie is het meest geneigd om als eerste naar huis te gaan?","Wie is het meest geneigd om alle kamers te inspecteren bij een bezoek?","Wie is het meest geneigd om te zingen zonder dat iemand het vraagt?","Wie is het meest geneigd om een ruzie te beginnen over niks?",
  "Wie is het meest geneigd om de aanwezigen te trakteren op een verhaal dat niemand wil horen?","Wie is het meest geneigd om op vakantie alles te plannen?","Wie is het meest geneigd om zijn koffer niet dicht te krijgen?","Wie is het meest geneigd om een volledige dag niet te praten?",
  "Wie is het meest geneigd om in een restaurant te klagen?","Wie is het meest geneigd om stiekem te kletsen over anderen?","Wie is het meest geneigd om te veel te flirten?","Wie is het meest geneigd om rijk te worden?",
  "Wie is het meest geneigd om zijn leeftijd te verbergen?","Wie is het meest geneigd om de grootste mond te hebben als hij gelijk heeft?","Wie is het meest geneigd om slecht te verliezen?","Wie is het meest geneigd om een nacht door te halen?"
];
LB.cats = ["Dieren","Auto-merken","Steden in Europa","Dingen in de keuken","Kleuren","Films","Muziekinstrumenten","Voetbalclubs","Groente en fruit","Landen in Afrika","Sporten","Merken kleding","Dingen die je in een badkamer vindt","Beroepen","Snoep en snacks","Bekende zangers","Pizzatoppings","Dingen met wielen","Talen","Kledingstukken","Dingen op een boerderij","Spelletjes","Superhelden","Nederlandse rivieren"];
LB.tod = [
  "Wat is het gênantste wat je ooit in het openbaar hebt gedaan?","Wie in dit gezelschap vind je het knapst, en waarom?","Wat is je grootste angst?","Welke leugen vertel je het vaakst?",
  "Wat is het stomste wat je ooit hebt gekocht?","Wie van ons zou je het eerst meenemen naar een onbewoond eiland?","Wat is het ergste cadeau dat je ooit hebt gekregen?","Wat is je geheime pleziertje?",
  "Wat is je grootste spijt?","Wie in dit gezelschap kun je het slechtst uitstaan, en waarom (zacht uitgedrukt)?","Welke bekende Nederlander zou je ooit willen daten?","Wat is het langste dat je een geheim hebt bewaard?",
  "Wat was je eerste baan?","Welke gewoonte van jezelf vind je het raarst?","Wat is het ergste wat je kind-zijn hebt gedaan?","Welke film kijk je stiekem steeds opnieuw?",
  "Wat is het gekste wat je op je bucketlist hebt staan?","Wanneer heb je voor het laatst gehuild, en waarom?","Welk liedje zing je stiekem mee op de radio?","Wat is je grootste ergernis bij anderen?",
  "Wat zou je doen met een miljoen euro op je rekening vandaag?","Wat is de domste smoes die je ooit hebt gebruikt?","Welk talent zou je willen hebben?","Wat is het stomste dat je ooit uit liefde deed?",
  "Wat is je vreemdste eigenschap?","Hoe vaak kijk je per dag op je telefoon, eerlijk geschat?","Heb je ooit iets gestolen? Wat?","Welk compliment kreeg je het laatst?",
  "Wat is het vreemdste dat je ooit hebt gegeten?","Wat doe je als niemand kijkt?"
];
// Koningskaarten: eigen regels per kaartwaarde
LB.kings = {
  "A":"Alle spelers nemen een slok.","2":"Jij deelt twee slokken uit.","3":"Jij neemt drie slokken.","4":"Iedereen die iets groens draagt, neemt een slok.",
  "5":"Je linkerbuur neemt een slok.","6":"Je rechterbuur neemt een slok.","7":"Wijs allemaal naar de grond. De laatste neemt een slok.","8":"Vertel een geheim, of neem twee slokken.",
  "9":"Rijmronde: jij noemt een woord, de rest rijmt om de beurt. Wie hapert, drinkt.","10":"De jongste speler neemt twee slokken.","J":"Verzin een regel voor de rest van het spel. Wie hem overtreedt, drinkt.","Q":"Alle anderen nemen een slok en jij kiest wie nog een extra slok krijgt.","K":"Koning! Iedereen drinkt twee slokken, behalve jij."
};
// Zangbende: eigen, speciaal geschreven liedjes (tekst door ons, zonder bestaande melodie), voor spelen op de ingebouwde beat
LB.karaoke = [
  { t: "Het Spelbende-lied", bpm: 100, lines: [
    "Ik zit op de bank, de bank, de bank,", "met chips en met een grote lach,", "de tv staat aan, de telefoon in mijn hand,", "wie wint er vandaag? Dat wordt een spannende dag!",
    "Oma gooit de dobbelsteen,", "opa roept: dat was geen geluk!", "Ik sta op het podium in mijn sokken,", "en de hele kamer klapt een stuk." ] },
  { t: "Soep, soep, soep", bpm: 112, lines: [
    "Soep, soep, soep, wat een hele goede soep,", "met een blokje, met een lepel, met een grote hap,", "soep, soep, soep, ik word er helemaal hip,", "van die lekkere warme soep uit mijn pannetje.",
    "Er drijft een worteltje voorbij,", "het zwaait naar mij, hoi hoi hoi,", "ik zeg: kom maar bij mij in de mond,", "soep, soep, soep, dat is gezond!" ] },
  { t: "De pinguïn op de bank", bpm: 92, lines: [
    "Daar waggelt een pinguïn door de kamer,", "hij zoekt zijn sok, zijn sjaal en zijn hamer,", "hij zegt: ik ben moe en ik ben ook nog nat,", "ik ga op de bank zitten, daar is het zo glad!",
    "Oe-oe-oe, de pinguïn, de pinguïn,", "oe-oe-oe, hij is zo fijn, zo fijn,", "hij glijdt en hij zwaait en hij gaat er vandoor,", "met een kopje thee en een pinguïnkoor." ] }
];
// Wiebelwedstrijd: eigen bewegingen. lo/hi = gewenste beweging (gemiddelde versnelling in m/s2 zonder zwaartekracht)
LB.moves = {
  stop:   { n: "Bevries!", t: "Sta helemaal stil", lo: 0, hi: 0.7, e: "🧊" },
  wiebel: { n: "Wiebel", t: "Zachtjes heen en weer", lo: 1, hi: 4, e: "🐛" },
  zwaai:  { n: "Zwaai", t: "Grote armzwaai", lo: 3.5, hi: 8, e: "🙌" },
  spring: { n: "Spring!", t: "Hop, hop, hop", lo: 6, hi: 14, e: "🦘" },
  schud:  { n: "Schud wild", t: "Alles eraf schudden", lo: 12, hi: 60, e: "🌪️" }
};

// Foto-ronde: opdrachten waarbij spelers met hun telefoon een foto maken
LB.fotoP = [
  "Maak een foto van iets wat begint met de letter B",
  "Doe de gekste pose die je kunt",
  "Maak een foto van iets wat rood is",
  "Laat je huisdier, of iets wat erop lijkt, zo chagrijnig mogelijk kijken",
  "Maak een selfie met iets wat je in de keuken vindt",
  "Maak een foto van je schoenen, zo creatief mogelijk",
  "Doe je beste superheld-pose",
  "Maak een foto van iets wat je al een week niet hebt opgeruimd",
  "Maak een foto die er uitziet als een echte filmposter",
  "Laat zien hoe je slaapt, zonder dat het saai wordt",
  "Maak een foto van iets wat er ouder uitziet dan jij",
  "Maak een foto van iets dat lekker ruikt, zonder het op te eten",
  "Doe een dansje dat op een foto te zien is",
  "Maak een foto van de meest saaie plek in huis",
  "Maak een foto van iets wat er gevaarlijk uitziet, maar niet is",
  "Maak een foto van iemand die je goed kent, precies zoals hij of zij nu kijkt",
  "Laat zien hoe je een wolk zou vangen",
  "Maak een foto van iets wat op een hoed lijkt",
  "Doe alsof je heel groot bent en maak een foto van je schaduw",
  "Maak een foto van iets dat je vandaag hebt gezien en niemand anders"
];

// Dagelijkse mini-uitdaging voor de familie; de dag bepaalt welke het is
LB.uitdagingen = [
  "Laat iedereen om de beurt een compliment geven aan de persoon links van hem of haar.",
  "Vijf minuten geen telefoon: wie het langst volhoudt, kiest het volgende spel.",
  "Iedereen zegt één ding waar hij of zij vandaag dankbaar voor is.",
  "Doe om de beurt een dier na zonder te zeggen welk dier het is.",
  "Zing het eerste couplet van je lievelingsliedje, zonder muziek.",
  "Schrijf met de andere hand je naam en laat het aan de rest zien.",
  "Eet een hap van iets wat je niet kunt raden voordat iemand het noemt.",
  "Vertel het mooiste moment van dit jaar in drie woorden.",
  "Laat iedereen om de beurt een gekke stem gebruiken voor de volgende zin.",
  "Maak samen een verhaal van één zin per persoon, en lees het hardop voor.",
  "Iedereen doet één keer een wiebeldans van 10 seconden.",
  "Wie de meeste verschillende geluiden kan maken in 20 seconden, wint een applaus.",
  "Bedenk een nieuwe familietraditie en stem erover.",
  "Vertel een verhaal waarin de hond of kat de hoofdrol speelt.",
  "Laat iemand een taak kiezen die iedereen één keer mag doen.",
  "Noem om de beurt een reisbestemming en waarom je daar nu naartoe zou willen.",
  "Lach zo lang mogelijk zonder te praten. De stilste wint.",
  "Teken met je ogen dicht iets wat de ander moet raden.",
  "Iedereen bedankt een andere persoon in de kamer voor iets kleins.",
  "Maak een groepsfoto met alle telefoons als achtergrond.",
  "Vertel om de beurt een kinderherinnering die niemand kent.",
  "Bedenk een liedje van vijf woorden en laat het door de hele familie herhalen.",
  "Wie kan het langst op één been staan terwijl hij of zij een feitje vertelt?",
  "Ieder bedenkt één vraag die je nog nooit iemand hebt gevraagd, en de rest beantwoordt hem.",
  "Laat iedereen de vorm van een wolk tekenen in de lucht, zonder te kijken naar wat de rest doet.",
  "Stel een verhaal samen waarin elk woord met dezelfde letter begint.",
  "Maak samen een top-drie van de beste herinneringen aan dit jaar.",
  "Laat de jongste en de oudste samen een spelletje bedenken.",
  "Iedereen geeft een compliment aan iemand die hij of zij nauwelijks kent.",
  "Dans tien seconden zo raar mogelijk, en laat de rest raden welk dier je bent."
];
