// Siva's Kids Mega Talent Hunt 2027 - language toggle, countdown, menu and registration form.
const EVENT_DAY = new Date("2027-01-31T00:00:00+05:30");
const DEADLINE = new Date("2026-12-25T23:59:59+05:30");
const FEE = 500;
// Supabase Edge Function "register" (source in supabase/functions/register): saves registrations, payments and screenshots
const REGISTRATION_ENDPOINT = "https://ebvshjplvqpbvxpmmgfp.supabase.co/functions/v1/register";
const PHONES = { director: "9912267182", organizer: "9542703316" };
// name must match the UPI account (PhonePe QR of the director); an empty id turns the QR and pay button off
const UPI = { id: "Q86686614@ybl", name: "Siva Dance Academy", qr: "assets/merchant-qr.jpg" }; // the academy's PhonePe Business QR (Terminal 1). Its UPI rules allow only scanning this QR, not pay links
const CATS = ["dance", "drawing", "singing", "karate", "silambam", "story-telling", "skating", "clay-moulding", "mono-action", "fancy-dress"];

const T = {
  en: {
    "nav.about": "About", "nav.categories": "Categories", "nav.prizes": "Prizes", "nav.sponsors": "Sponsors", "nav.contact": "Contact",
    "nav.register": "Register", "nav.menu": "Menu", "brand.sub": "Siva Dance Academy, Rajampet",
    "hero.eyebrow": "Siva Dance Academy, Rajampet presents",
    "hero.title": "Siva's Kids Mega Talent Hunt",
    "hero.sub": "A Rajampet divisional-level stage for children aged 3 to 13, in 10 categories from dance to fancy dress",
    "hero.cta": "Register now", "hero.cta2": "See categories",
    "hero.comp": "Competition", "hero.compV": "31 January 2027",
    "hero.closes": "Registration closes in", "hero.closed": "Registration is closed",
    "cd.d": "Days", "cd.h": "Hours", "cd.m": "Minutes", "cd.s": "Seconds",
    "facts.comp": "Competition date", "facts.compV": "31 January 2027",
    "facts.last": "Registration last date", "facts.lastV": "25 December 2026",
    "facts.ages": "Age groups", "facts.agesV": "3 to 13 years",
    "facts.fee": "Fee per category", "facts.feeV": "₹500",
    "facts.venue": "Venue", "facts.venueV": "To be announced",
    "about.title": "About the talent hunt",
    "about.body": "Siva's Kids Mega Talent Hunt 2027 is a Rajampet divisional-level competition for children from schools across Rajampet division, organised by Siva Dance Academy, Rajampet. A grand platform for young stars.",
    "about.dirLabel": "Under the direction of", "about.dirRole": "Movie Choreographer, Program Director",
    "about.orgLabel": "Program Organizer", "about.orgRole": "CEO of S Angel",
    "cat.title": "10 categories", "cat.sub": "A child can enter one or more categories. ₹500 per category",
    "cat.dance": "Dance", "cat.dance.d": "Show your best moves on stage",
    "cat.drawing": "Drawing", "cat.drawing.d": "Bring your imagination to life with colours",
    "cat.singing": "Singing", "cat.singing.d": "Let your voice fill the hall",
    "cat.karate": "Karate", "cat.karate.d": "Strength, focus and discipline",
    "cat.silambam": "Silambam", "cat.silambam.d": "The traditional art of stick fighting",
    "cat.story-telling": "Story Telling", "cat.story-telling.d": "Hold everyone with a good story",
    "cat.skating": "Skating", "cat.skating.d": "Balance and speed on wheels",
    "cat.clay-moulding": "Clay Moulding", "cat.clay-moulding.d": "Shape clay into art",
    "cat.mono-action": "Mono Action (Drama)", "cat.mono-action.d": "Act alone and own the stage",
    "cat.fancy-dress": "Fancy Dress", "cat.fancy-dress.d": "Become your favourite character",
    "ages.title": "Age groups", "ages.note": "Age is counted as on 31 January 2027",
    "ages.jun": "Juniors", "ages.junV": "3 to 8 years", "ages.sen": "Seniors", "ages.senV": "9 to 13 years",
    "prizes.title": "Prizes in every category", "prizes.sub": "Cash prizes for the top three in each category, for Juniors and Seniors separately",
    "rules.title": "Rules & Regulations",
    "rules.sub": "Please read these before you register. Registering means you agree to them",
    "nav.rules": "Rules",
    "form.rulesLink": "Read the Rules & Regulations",
    "gate.kicker": "Before you pay",
    "gate.title": "Please read the Rules & Regulations",
    "gate.sub": "The fee cannot be refunded. Read every rule to the end, then confirm",
    "gate.k1": "Fee is not refundable",
    "gate.k2": "Judges' decision is final",
    "gate.k3": "3 minutes per performance",
    "gate.k4": "Bring your own materials",
    "gate.end": "You have reached the end of the rules",
    "gate.scroll": "Scroll to the end to continue",
    "gate.agree": "I have read all the rules and agree to them",
    "gate.pay": "Agree and pay",
    "gate.back": "Go back",
    "rules.g1": "Eligibility",
    "rules.r1": "Open to children aged 3 to 13 years. Age is counted as on 31 January 2027.",
    "rules.r2": "Two age groups: Juniors (3 to 8 years) and Seniors (9 to 13 years). Every category is judged separately for each age group.",
    "rules.r3": "Show a copy of the child's birth certificate or Aadhaar at the registration desk on competition day.",
    "rules.g2": "Registration and fee",
    "rules.r4": "The entry fee is ₹500 per category. A child may enter one or more categories.",
    "rules.r5": "The last date to register is 25 December 2026. Late entries are not accepted.",
    "rules.r6": "The registration fee is not refundable under any circumstances and cannot be transferred to another child.",
    "rules.r7": "Keep your entry pass and Registration no. safe and show it at the desk on competition day.",
    "rules.g3": "Competition day",
    "rules.r8": "Report at the venue at least 1 hour before your category's slot. The venue and timings will be shared with registered parents.",
    "rules.r9": "A participant who is not present when their name is called may lose their turn.",
    "rules.r10": "All performances are solo. Group entries are not allowed.",
    "rules.g4": "Category rules",
    "rules.r11": "Every stage performance (Dance, Singing, Story Telling, Mono Action, Fancy Dress, Karate, Silambam) has a time limit of 3 minutes.",
    "rules.r12": "Dance and Singing: bring your music track as an MP3 on a pen drive and hand it in at the music desk on arrival.",
    "rules.r13": "Story Telling and Mono Action may be in Telugu or English. Fancy Dress may include a short dialogue.",
    "rules.r14": "Drawing and Clay Moulding: 1 hour, with the topic given on the spot.",
    "rules.r15": "Participants must bring everything they need: costumes, props, music, drawing sheets, colours, clay, tools, uniforms and Silambam sticks.",
    "rules.r16": "Skating: your own skates, helmet, knee pads and elbow pads are compulsory. Without them the child cannot take part.",
    "rules.g5": "Safety and conduct",
    "rules.r17": "No fire, sharp objects, glass or real weapons on stage, not even as props.",
    "rules.r18": "Songs, dialogues and costumes must be suitable for children. Vulgar or offensive content leads to disqualification.",
    "rules.r19": "Parents are responsible for their child's safety and belongings at the venue.",
    "rules.g6": "Judging and prizes",
    "rules.r20": "The judges' decision is final. No arguments or appeals will be entertained.",
    "rules.r21": "Cash prizes in every category, separately for Juniors and Seniors: 1st ₹10,000, 2nd ₹5,000, 3rd ₹3,000.",
    "rules.r22": "Every participant receives a Certificate, Memento and Medal.",
    "rules.g7": "General",
    "rules.r23": "Photos and videos taken at the event may be used on SDA_ENTERTAINMENTS social media and in future promotions.",
    "rules.r24": "The organisers may change the schedule, venue or rules if needed. Registered parents will be informed of any change.",
    "prizes.first": "1st prize", "prizes.second": "2nd prize", "prizes.third": "3rd prize",
    "prizes.every": "Every participant gets", "prizes.cert": "Certificate", "prizes.memento": "Memento", "prizes.medal": "Medal",
    "how.title": "How to register", "how.lead": "It takes about two minutes on your phone",
    "how.s1": "Fill the form", "how.s1d": "Your child's details and the categories they will perform in",
    "how.s2": "Pay ₹500 per category", "how.s2d": "Right after the form, with GPay, PhonePe, Paytm or any UPI app",
    "how.s3": "Keep your entry pass", "how.s3d": "Show the registration ID on competition day",
    "pass.kind": "Entry pass", "pass.sample": "Sample", "pass.title": "Siva's Kids Mega Talent Hunt 2027",
    "pass.student": "Student", "pass.group": "Age group", "pass.cats": "Categories", "pass.school": "School",
    "pass.id": "Registration no", "pass.fee": "Total fee", "pass.date": "Competition", "pass.dateV": "31 Jan 2027",
    "pass.junior": "Junior", "pass.senior": "Senior", "pass.years": "years",
    "sp.title": "We are looking for sponsors", "sp.sub": "Help us make this event a grand success for children across Rajampet division",
    "sp.why": "Why be a sponsor",
    "sp.a": "Publicity for your brand among thousands of families and students",
    "sp.b": "Support the education and culture of our next generation",
    "sp.c": "Wide visibility in schools, media and social platforms",
    "sp.d": "Be part of a prestigious talent hunt event",
    "sp.join": "Let's join hands for a greater cause. Your support makes a difference",
    "sp.call": "Call for sponsorship details", "sp.wa": "WhatsApp",
    "ct.title": "For more details, contact", "ct.director": "Program Director", "ct.organizer": "Program Organizer",
    "ct.academy": "Siva Dance Academy", "ct.call": "Call", "ct.wa": "WhatsApp", "ct.directions": "Get directions",
    "ct.venue": "Competition venue: to be announced",
    "ft.links": "Quick links", "ft.contact": "Contact", "ft.rights": "© 2026 Siva Dance Academy, Rajampet",
    "form.title": "Registration form", "form.sub": "Fill in your child's details. Fields marked * are required",
    "form.last": "Registration last date: 25 December 2026",
    "form.preview": "Design preview: this form is not connected yet, so registrations are not saved. To register now, please call 9912267182 or 9542703316",
    "form.student": "Student details", "form.parent": "Parent details", "form.cats": "Categories",
    "form.name": "Student name", "form.class": "Class", "form.classPh": "e.g. 3rd class or UKG", "form.section": "Section", "form.opt": "optional",
    "form.dob": "Date of birth", "form.age": "Age on 31 Jan 2027", "form.ageEmpty": "Choose the date of birth",
    "form.school": "School name", "form.catsHint": "Choose at least one", "form.parentName": "Parent or guardian name",
    "form.mobile": "Mobile number", "form.mobileHint": "10 digits. Our team will call this number", "form.email": "Email", "form.emailHint": "The entry pass is mailed here once the payment is confirmed", "err.email": "Enter a valid email, or leave it empty", "pay.phone": "Or pay to PhonePe number",
    "wait.step": "Payment sent", "wait.title": "Waiting for payment confirmation", "wait.sub": "We check your payment in PhonePe. As soon as it is confirmed, the registration number and entry pass appear on this page and are mailed to you. You can close this page and open it again later on this phone.", "wait.check": "Check now", "wait.still": "Not confirmed yet. This page checks again by itself every 20 seconds.", "wait.rejected": "We could not find this payment. Check the UTR and send it again, or call 99122 67182.",
    "form.address": "Address",
    "form.decl": "I hereby declare that the information given above is correct to the best of my knowledge. I have read the Rules & Regulations of Siva's Kids Mega Talent Hunt 2027 and agree to follow them, and I understand that the registration fee is not refundable",
    "form.privacy": "Your details are used only by the organisers for this event and are never shown publicly",
    "form.total": "Total fee", "form.submit": "Register and pay",
    "form.closed": "Registration closed on 25 December 2026. For questions, please call us",
    "err.name": "Enter the full name, at least 2 letters", "err.class": "Enter the class",
    "err.dob": "Choose the date of birth", "err.age": "The child must be 3 to 13 years old on 31 January 2027",
    "err.school": "Enter the school name", "err.cats": "Choose at least one category",
    "err.parent": "Enter the parent or guardian name", "err.mobile": "Enter a valid 10-digit mobile number",
    "err.address": "Enter the address", "err.decl": "Tick the declaration to continue",
    "err.send": "Could not save the registration. Please try again or call us",
    "err.dup": "This child is already registered for:", "err.closed": "Registration is closed",
    "err.rate": "Too many tries from this number. Please wait 10 minutes and try again",
    "pay.step": "Step 2 of 2", "pay.title": "Pay to confirm the registration", "pay.saved": "Entry for", "pay.after": "Your registration number and entry pass come after the payment",
    "pay.amount": "Amount to pay", "pay.to": "Pay to", "pay.upi": "UPI ID", "pay.note": "Note", "pay.app": "Copy UPI ID", "pay.go": "Pay with PhonePe / UPI app", "pay.copied": "UPI ID copied", "pay.saveQr": "Save QR to gallery",
    "pay.how": "Scan this QR with PhonePe, GPay or Paytm (on this phone: tap Save QR, then in your UPI app choose Scan, then Gallery). Type the amount shown above. After paying, come back here and enter the UTR",
    "pay.qrCap": "Scan with any UPI app and type the amount",
    "pay.missing": "Preview: the academy's UPI ID is not added yet, so the QR and the pay button are off",
    "pay.qrEmpty": "The QR appears here once the UPI ID is added",
    "pay.utr": "UPI transaction number (UTR)",
    "pay.utrHint": "12 digits. After paying, open the payment in your UPI app and look for UTR, UPI Ref No. or Transaction ID",
    "pay.confirm": "I have paid, confirm", "pay.restart": "Start a new registration instead",
    "err.utr": "Enter the 12-digit UTR number from your UPI app",
    "err.utrused": "This UTR is already used for another registration. Check the number or call us",
    "pay.proof": "Payment screenshot",
    "pay.proofHint": "Helps our team check your payment faster",
    "err.proof": "That file could not be uploaded. Choose a photo (JPG or PNG) or leave it empty",
    "err.notfound": "We could not find this registration. Please call 9912267182",
    "done.title": "Congratulations, your registration is successful",
    "done.sub": "Your payment is confirmed. Here is your entry pass; it is also mailed to you if you gave an email",
    "done.previewSub": "Preview only: the form is not connected yet, so nothing was saved and no payment was checked",
    "pass.participant": "Participant", "pass.class": "Class", "pass.talents": "Talents registered", "pass.parent": "Parent", "pass.mobile": "Mobile",
    "pass.dateLong": "Sunday, 31 January 2027", "pass.venue": "Venue", "pass.payment": "Payment",
    "pass.status": "Payment confirmed", "pass.org": "Organised by Siva Dance Academy, Rajampet",
    "pass.show": "Show this pass at the registration desk",
    "done.print": "Print entry pass", "done.share": "Share on WhatsApp", "done.another": "Register another child",
    "done.shareText": "I registered for Siva's Kids Mega Talent Hunt 2027. Register your child too:"
  },
  te: {
    "nav.about": "మా గురించి", "nav.categories": "కేటగిరీలు", "nav.prizes": "బహుమతులు", "nav.sponsors": "స్పాన్సర్స్", "nav.contact": "సంప్రదించండి",
    "nav.register": "రిజిస్టర్", "nav.menu": "మెనూ", "brand.sub": "శివ డాన్స్ అకాడమీ, రాజంపేట",
    "hero.eyebrow": "శివ డాన్స్ అకాడమీ, రాజంపేట సమర్పిస్తున్న",
    "hero.title": "శివాస్ కిడ్స్ మెగా టాలెంట్ హంట్",
    "hero.sub": "రాజంపేట డివిజన్‌లోని 3 నుండి 13 ఏళ్ళ చిన్నారుల కోసం, డాన్స్ నుండి ఫ్యాన్సీ డ్రెస్ వరకు 10 కేటగిరీల్లో ఒక పెద్ద వేదిక",
    "hero.cta": "ఇప్పుడే రిజిస్టర్ చేసుకోండి", "hero.cta2": "కేటగిరీలు చూడండి",
    "hero.comp": "పోటీ తేదీ", "hero.compV": "31 జనవరి 2027",
    "hero.closes": "రిజిస్ట్రేషన్ ముగియడానికి", "hero.closed": "రిజిస్ట్రేషన్ ముగిసింది",
    "cd.d": "రోజులు", "cd.h": "గంటలు", "cd.m": "నిమిషాలు", "cd.s": "సెకన్లు",
    "facts.comp": "పోటీ తేదీ", "facts.compV": "31 జనవరి 2027",
    "facts.last": "రిజిస్ట్రేషన్ చివరి తేదీ", "facts.lastV": "25 డిసెంబర్ 2026",
    "facts.ages": "వయసు విభాగాలు", "facts.agesV": "3 నుండి 13 ఏళ్ళు",
    "facts.fee": "ప్రతి కేటగిరీకి ఫీజు", "facts.feeV": "₹500",
    "facts.venue": "వేదిక", "facts.venueV": "త్వరలో ప్రకటిస్తాము",
    "about.title": "టాలెంట్ హంట్ గురించి",
    "about.body": "శివాస్ కిడ్స్ మెగా టాలెంట్ హంట్ 2027 అనేది రాజంపేట డివిజన్‌లోని పాఠశాలల చిన్నారుల కోసం శివ డాన్స్ అకాడమీ, రాజంపేట నిర్వహిస్తున్న డివిజన్ స్థాయి పోటీ. చిన్నారి తారలకు ఒక గొప్ప వేదిక.",
    "about.dirLabel": "ఆధ్వర్యంలో", "about.dirRole": "సినిమా కొరియోగ్రాఫర్, ప్రోగ్రామ్ డైరెక్టర్",
    "about.orgLabel": "ప్రోగ్రామ్ ఆర్గనైజర్", "about.orgRole": "S Angel సీఈఓ",
    "cat.title": "10 కేటగిరీలు", "cat.sub": "ఒక చిన్నారి ఒకటి లేదా అంతకంటే ఎక్కువ కేటగిరీల్లో పాల్గొనవచ్చు. ప్రతి కేటగిరీకి ₹500",
    "cat.dance": "డాన్స్", "cat.dance.d": "వేదికపై మీ ఉత్తమ స్టెప్పులు చూపించండి",
    "cat.drawing": "డ్రాయింగ్", "cat.drawing.d": "రంగులతో మీ ఊహలకు ప్రాణం పోయండి",
    "cat.singing": "సింగింగ్", "cat.singing.d": "మీ స్వరంతో వేదికను నింపండి",
    "cat.karate": "కరాటే", "cat.karate.d": "శక్తి, ఏకాగ్రత, క్రమశిక్షణ",
    "cat.silambam": "సిలంబం", "cat.silambam.d": "సంప్రదాయ కర్రసాము కళ",
    "cat.story-telling": "స్టోరీ టెల్లింగ్", "cat.story-telling.d": "మంచి కథతో అందరినీ ఆకట్టుకోండి",
    "cat.skating": "స్కేటింగ్", "cat.skating.d": "చక్రాలపై సమతుల్యం, వేగం",
    "cat.clay-moulding": "క్లే మోల్డింగ్", "cat.clay-moulding.d": "మట్టితో కళాకృతులు",
    "cat.mono-action": "మోనో యాక్షన్ (డ్రామా)", "cat.mono-action.d": "ఒక్కరే నటించి వేదికను సొంతం చేసుకోండి",
    "cat.fancy-dress": "ఫ్యాన్సీ డ్రెస్", "cat.fancy-dress.d": "మీకు ఇష్టమైన పాత్రగా మారండి",
    "ages.title": "వయసు విభాగాలు", "ages.note": "31 జనవరి 2027 నాటికి ఉన్న వయసును పరిగణిస్తారు",
    "ages.jun": "జూనియర్స్", "ages.junV": "3 నుండి 8 ఏళ్ళు", "ages.sen": "సీనియర్స్", "ages.senV": "9 నుండి 13 ఏళ్ళు",
    "prizes.title": "ప్రతి కేటగిరీలో బహుమతులు", "prizes.sub": "ప్రతి కేటగిరీలో జూనియర్స్, సీనియర్స్‌కు వేర్వేరుగా మొదటి ముగ్గురికి నగదు బహుమతులు",
    "rules.title": "నియమాలు & నిబంధనలు",
    "rules.sub": "రిజిస్టర్ చేసుకునే ముందు దయచేసి ఇవి చదవండి. రిజిస్టర్ చేసుకుంటే ఈ నియమాలకు అంగీకరించినట్టే",
    "nav.rules": "నియమాలు",
    "form.rulesLink": "నియమాలు & నిబంధనలు చదవండి",
    "gate.kicker": "చెల్లించే ముందు",
    "gate.title": "దయచేసి నియమాలు & నిబంధనలు చదవండి",
    "gate.sub": "చెల్లించిన ఫీజు తిరిగి ఇవ్వబడదు. అన్ని నియమాలు చివరి వరకు చదివి, తర్వాత నిర్ధారించండి",
    "gate.k1": "ఫీజు తిరిగి ఇవ్వబడదు",
    "gate.k2": "జడ్జీల నిర్ణయమే తుది",
    "gate.k3": "ప్రతి ప్రదర్శనకు 3 నిమిషాలు",
    "gate.k4": "వస్తువులు మీరే తెచ్చుకోవాలి",
    "gate.end": "మీరు నియమాల చివరికి చేరుకున్నారు",
    "gate.scroll": "కొనసాగడానికి చివరి వరకు స్క్రోల్ చేయండి",
    "gate.agree": "అన్ని నియమాలు చదివాను, వాటికి అంగీకరిస్తున్నాను",
    "gate.pay": "అంగీకరించి చెల్లించండి",
    "gate.back": "వెనక్కి",
    "rules.g1": "అర్హత",
    "rules.r1": "3 నుండి 13 ఏళ్ళ వయసు ఉన్న చిన్నారులు పాల్గొనవచ్చు. వయసును 31 జనవరి 2027 నాటికి లెక్కిస్తారు.",
    "rules.r2": "రెండు వయసు విభాగాలు: జూనియర్స్ (3 నుండి 8 ఏళ్ళు), సీనియర్స్ (9 నుండి 13 ఏళ్ళు). ప్రతి కేటగిరీని రెండు విభాగాలకు వేర్వేరుగా జడ్జ్ చేస్తారు.",
    "rules.r3": "పోటీ రోజున రిజిస్ట్రేషన్ డెస్క్ వద్ద చిన్నారి జనన ధృవీకరణ పత్రం లేదా ఆధార్ కాపీ చూపించాలి.",
    "rules.g2": "రిజిస్ట్రేషన్, ఫీజు",
    "rules.r4": "ప్రవేశ ఫీజు ప్రతి కేటగిరీకి ₹500. ఒక చిన్నారి ఒకటి లేదా అంతకంటే ఎక్కువ కేటగిరీల్లో పాల్గొనవచ్చు.",
    "rules.r5": "రిజిస్ట్రేషన్ చివరి తేదీ 25 డిసెంబర్ 2026. ఆలస్యంగా వచ్చిన ఎంట్రీలు స్వీకరించబడవు.",
    "rules.r6": "చెల్లించిన రిజిస్ట్రేషన్ ఫీజు ఏ పరిస్థితిలోనూ తిరిగి ఇవ్వబడదు, మరో చిన్నారికి మార్చబడదు.",
    "rules.r7": "మీ ఎంట్రీ పాస్, రిజిస్ట్రేషన్ నంబర్ జాగ్రత్తగా ఉంచుకుని పోటీ రోజున డెస్క్ వద్ద చూపించండి.",
    "rules.g3": "పోటీ రోజు",
    "rules.r8": "మీ కేటగిరీ సమయానికి కనీసం 1 గంట ముందే వేదిక వద్దకు రావాలి. వేదిక, సమయాలను రిజిస్టర్ చేసుకున్న తల్లిదండ్రులకు తెలియజేస్తాము.",
    "rules.r9": "పేరు పిలిచినప్పుడు అక్కడ లేని చిన్నారి తన అవకాశాన్ని కోల్పోవచ్చు.",
    "rules.r10": "అన్ని ప్రదర్శనలు సోలో మాత్రమే. గ్రూప్ ఎంట్రీలకు అనుమతి లేదు.",
    "rules.g4": "కేటగిరీ నియమాలు",
    "rules.r11": "ప్రతి స్టేజ్ ప్రదర్శనకు (డాన్స్, సింగింగ్, స్టోరీ టెల్లింగ్, మోనో యాక్షన్, ఫ్యాన్సీ డ్రెస్, కరాటే, సిలంబం) గరిష్ఠ సమయం 3 నిమిషాలు.",
    "rules.r12": "డాన్స్, సింగింగ్: మీ మ్యూజిక్ ట్రాక్‌ను పెన్ డ్రైవ్‌లో MP3గా తెచ్చి, రాగానే మ్యూజిక్ డెస్క్ వద్ద ఇవ్వండి.",
    "rules.r13": "స్టోరీ టెల్లింగ్, మోనో యాక్షన్ తెలుగు లేదా ఇంగ్లీష్‌లో చేయవచ్చు. ఫ్యాన్సీ డ్రెస్‌లో చిన్న డైలాగ్ చెప్పవచ్చు.",
    "rules.r14": "డ్రాయింగ్, క్లే మోల్డింగ్: 1 గంట సమయం, అంశాన్ని అక్కడే ఇస్తారు.",
    "rules.r15": "కావాల్సిన వస్తువులన్నీ పాల్గొనేవారే తెచ్చుకోవాలి: కాస్ట్యూమ్స్, ప్రాప్స్, మ్యూజిక్, డ్రాయింగ్ షీట్లు, రంగులు, మట్టి, పనిముట్లు, యూనిఫామ్, సిలంబం కర్ర.",
    "rules.r16": "స్కేటింగ్: సొంత స్కేట్స్, హెల్మెట్, మోకాలు, మోచేతి ప్యాడ్స్ తప్పనిసరి. అవి లేకుంటే పాల్గొనడానికి అనుమతి లేదు.",
    "rules.g5": "భద్రత, ప్రవర్తన",
    "rules.r17": "వేదికపై నిప్పు, పదునైన వస్తువులు, గాజు, నిజమైన ఆయుధాలు నిషేధం. ప్రాప్స్‌గా కూడా వాడకూడదు.",
    "rules.r18": "పాటలు, డైలాగులు, కాస్ట్యూమ్స్ పిల్లలకు తగినవిగా ఉండాలి. అసభ్యకరమైన కంటెంట్ ఉంటే అనర్హులుగా ప్రకటిస్తారు.",
    "rules.r19": "వేదిక వద్ద చిన్నారి భద్రత, వస్తువుల బాధ్యత తల్లిదండ్రులదే.",
    "rules.g6": "జడ్జింగ్, బహుమతులు",
    "rules.r20": "జడ్జీల నిర్ణయమే తుది నిర్ణయం. వాదనలు, అప్పీళ్లు స్వీకరించబడవు.",
    "rules.r21": "ప్రతి కేటగిరీలో జూనియర్స్, సీనియర్స్‌కు వేర్వేరుగా నగదు బహుమతులు: ప్రథమ ₹10,000, ద్వితీయ ₹5,000, తృతీయ ₹3,000.",
    "rules.r22": "పాల్గొన్న ప్రతి ఒక్కరికీ సర్టిఫికెట్, మెమెంటో, మెడల్.",
    "rules.g7": "సాధారణ నియమాలు",
    "rules.r23": "కార్యక్రమంలో తీసిన ఫోటోలు, వీడియోలను SDA_ENTERTAINMENTS సోషల్ మీడియాలో, భవిష్యత్ ప్రచారాల్లో ఉపయోగించవచ్చు.",
    "rules.r24": "అవసరమైతే నిర్వాహకులు షెడ్యూల్, వేదిక లేదా నియమాలను మార్చవచ్చు. మార్పులను రిజిస్టర్ చేసుకున్న తల్లిదండ్రులకు తెలియజేస్తాము.",
    "prizes.first": "ప్రథమ బహుమతి", "prizes.second": "ద్వితీయ బహుమతి", "prizes.third": "తృతీయ బహుమతి",
    "prizes.every": "పాల్గొన్న ప్రతి ఒక్కరికీ", "prizes.cert": "సర్టిఫికెట్", "prizes.memento": "మెమెంటో", "prizes.medal": "మెడల్",
    "how.title": "రిజిస్టర్ ఎలా చేసుకోవాలి", "how.lead": "మీ ఫోన్‌లో సుమారు రెండు నిమిషాలు పడుతుంది",
    "how.s1": "ఫారం నింపండి", "how.s1d": "మీ చిన్నారి వివరాలు, పాల్గొనే కేటగిరీలు",
    "how.s2": "ప్రతి కేటగిరీకి ₹500 చెల్లించండి", "how.s2d": "ఫారం నింపిన వెంటనే GPay, PhonePe, Paytm లేదా ఏదైనా UPI యాప్‌తో",
    "how.s3": "మీ ఎంట్రీ పాస్ దగ్గర ఉంచుకోండి", "how.s3d": "పోటీ రోజున రిజిస్ట్రేషన్ ఐడి చూపించండి",
    "pass.kind": "ఎంట్రీ పాస్", "pass.sample": "నమూనా", "pass.title": "శివాస్ కిడ్స్ మెగా టాలెంట్ హంట్ 2027",
    "pass.student": "విద్యార్థి", "pass.group": "వయసు విభాగం", "pass.cats": "కేటగిరీలు", "pass.school": "పాఠశాల",
    "pass.id": "రిజిస్ట్రేషన్ నంబర్", "pass.fee": "మొత్తం ఫీజు", "pass.date": "పోటీ తేదీ", "pass.dateV": "31 జనవరి 2027",
    "pass.junior": "జూనియర్", "pass.senior": "సీనియర్", "pass.years": "ఏళ్ళు",
    "sp.title": "మేము స్పాన్సర్స్ కోసం ఎదురుచూస్తున్నాము", "sp.sub": "రాజంపేట డివిజన్ చిన్నారుల కోసం ఈ కార్యక్రమాన్ని ఘన విజయం చేయడానికి సహకరించండి",
    "sp.why": "ఎందుకు స్పాన్సర్ చేయాలి",
    "sp.a": "వేలాది కుటుంబాలు, విద్యార్థులకు మీ బ్రాండ్ పరిచయం",
    "sp.b": "మన తర్వాతి తరం విద్య, సంస్కృతికి మద్దతు",
    "sp.c": "పాఠశాలలు, మీడియా, సోషల్ మీడియాలో విస్తృత గుర్తింపు",
    "sp.d": "ప్రతిష్ఠాత్మక టాలెంట్ హంట్‌లో భాగస్వామి అవ్వండి",
    "sp.join": "ఒక గొప్ప లక్ష్యం కోసం చేయి చేయి కలుపుదాం. మీ సహకారం మార్పు తెస్తుంది",
    "sp.call": "స్పాన్సర్‌షిప్ వివరాలకు కాల్ చేయండి", "sp.wa": "వాట్సాప్",
    "ct.title": "మరిన్ని వివరాలకు సంప్రదించండి", "ct.director": "ప్రోగ్రామ్ డైరెక్టర్", "ct.organizer": "ప్రోగ్రామ్ ఆర్గనైజర్",
    "ct.academy": "శివ డాన్స్ అకాడమీ", "ct.call": "కాల్", "ct.wa": "వాట్సాప్", "ct.directions": "దారి చూపించు",
    "ct.venue": "పోటీ వేదిక: త్వరలో ప్రకటిస్తాము",
    "ft.links": "లింకులు", "ft.contact": "సంప్రదించండి", "ft.rights": "© 2026 శివ డాన్స్ అకాడమీ, రాజంపేట",
    "form.title": "రిజిస్ట్రేషన్ ఫారం", "form.sub": "మీ చిన్నారి వివరాలు నింపండి. * గుర్తు ఉన్నవి తప్పనిసరి",
    "form.last": "రిజిస్ట్రేషన్ చివరి తేదీ: 25 డిసెంబర్ 2026",
    "form.preview": "డిజైన్ ప్రివ్యూ: ఈ ఫారం ఇంకా కనెక్ట్ కాలేదు, కాబట్టి వివరాలు సేవ్ అవ్వవు. ఇప్పుడే రిజిస్టర్ చేసుకోవాలంటే 9912267182 లేదా 9542703316 కు కాల్ చేయండి",
    "form.student": "విద్యార్థి వివరాలు", "form.parent": "తల్లిదండ్రుల వివరాలు", "form.cats": "కేటగిరీలు",
    "form.name": "విద్యార్థి పేరు", "form.class": "తరగతి", "form.classPh": "ఉదా: 3వ తరగతి లేదా UKG", "form.section": "సెక్షన్", "form.opt": "ఐచ్ఛికం",
    "form.dob": "పుట్టిన తేదీ", "form.age": "31 జనవరి 2027 నాటికి వయసు", "form.ageEmpty": "పుట్టిన తేదీ ఎంచుకోండి",
    "form.school": "పాఠశాల పేరు", "form.catsHint": "కనీసం ఒకటి ఎంచుకోండి", "form.parentName": "తల్లిదండ్రులు లేదా సంరక్షకుల పేరు",
    "form.mobile": "మొబైల్ నంబర్", "form.email": "ఈమెయిల్", "form.emailHint": "చెల్లింపు నిర్ధారణ అయ్యాక ఎంట్రీ పాస్ ఈ ఈమెయిల్‌కి వస్తుంది", "err.email": "సరైన ఈమెయిల్ ఇవ్వండి, లేదా ఖాళీగా వదిలేయండి", "pay.phone": "లేదా ఈ PhonePe నంబర్‌కి చెల్లించండి",
    "wait.step": "చెల్లింపు పంపారు", "wait.title": "చెల్లింపు నిర్ధారణ కోసం వేచి ఉంది", "wait.sub": "మీ చెల్లింపును PhonePe లో సరిచూస్తాం. నిర్ధారణ అవ్వగానే రిజిస్ట్రేషన్ నంబర్, ఎంట్రీ పాస్ ఈ పేజీలో కనిపిస్తాయి, మీ ఈమెయిల్‌కి కూడా వస్తాయి. ఈ పేజీ మూసి, తర్వాత ఇదే ఫోన్‌లో మళ్ళీ తెరవచ్చు.", "wait.check": "ఇప్పుడు చూడండి", "wait.still": "ఇంకా నిర్ధారణ కాలేదు. ఈ పేజీ ప్రతి 20 సెకన్లకు తనంతట తానే మళ్ళీ చూస్తుంది.", "wait.rejected": "ఈ చెల్లింపు మాకు కనిపించలేదు. UTR సరిచూసి మళ్ళీ పంపండి, లేదా 99122 67182 కి కాల్ చేయండి.", "form.mobileHint": "10 అంకెలు. మా బృందం ఈ నంబర్‌కు కాల్ చేస్తుంది",
    "form.address": "చిరునామా",
    "form.decl": "పైన ఇచ్చిన సమాచారం నాకు తెలిసినంత వరకు సరైనదని ప్రకటిస్తున్నాను. శివాస్ కిడ్స్ మెగా టాలెంట్ హంట్ 2027 నియమాలు & నిబంధనలు చదివి, వాటిని పాటిస్తానని అంగీకరిస్తున్నాను. రిజిస్ట్రేషన్ ఫీజు తిరిగి ఇవ్వబడదని నాకు తెలుసు",
    "form.privacy": "మీ వివరాలను ఈ కార్యక్రమం కోసం నిర్వాహకులు మాత్రమే ఉపయోగిస్తారు. అవి ఎప్పుడూ బహిరంగంగా చూపబడవు",
    "form.total": "మొత్తం ఫీజు", "form.submit": "రిజిస్టర్ చేసి చెల్లించండి",
    "form.closed": "రిజిస్ట్రేషన్ 25 డిసెంబర్ 2026తో ముగిసింది. సందేహాల కోసం మాకు కాల్ చేయండి",
    "err.name": "పూర్తి పేరు ఇవ్వండి, కనీసం 2 అక్షరాలు", "err.class": "తరగతి ఇవ్వండి",
    "err.dob": "పుట్టిన తేదీ ఎంచుకోండి", "err.age": "31 జనవరి 2027 నాటికి చిన్నారి వయసు 3 నుండి 13 ఏళ్ళ మధ్య ఉండాలి",
    "err.school": "పాఠశాల పేరు ఇవ్వండి", "err.cats": "కనీసం ఒక కేటగిరీ ఎంచుకోండి",
    "err.parent": "తల్లిదండ్రులు లేదా సంరక్షకుల పేరు ఇవ్వండి", "err.mobile": "సరైన 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి",
    "err.address": "చిరునామా ఇవ్వండి", "err.decl": "కొనసాగించడానికి డిక్లరేషన్ టిక్ చేయండి",
    "err.send": "రిజిస్ట్రేషన్ సేవ్ కాలేదు. మళ్ళీ ప్రయత్నించండి లేదా మాకు కాల్ చేయండి",
    "err.dup": "ఈ చిన్నారి ఇప్పటికే ఈ కేటగిరీల్లో రిజిస్టర్ అయ్యారు:", "err.closed": "రిజిస్ట్రేషన్ ముగిసింది",
    "err.rate": "ఈ నంబర్ నుండి చాలా ప్రయత్నాలు జరిగాయి. 10 నిమిషాల తర్వాత మళ్ళీ ప్రయత్నించండి",
    "pay.step": "దశ 2 / 2", "pay.title": "రిజిస్ట్రేషన్ నిర్ధారణ కోసం చెల్లించండి", "pay.saved": "ఎవరి కోసం:", "pay.after": "చెల్లింపు పూర్తయ్యాకే మీ రిజిస్ట్రేషన్ నంబర్, ఎంట్రీ పాస్ వస్తాయి",
    "pay.amount": "చెల్లించాల్సిన మొత్తం", "pay.to": "ఎవరికి", "pay.upi": "UPI ఐడి", "pay.note": "నోట్", "pay.app": "UPI ఐడి కాపీ చేయండి", "pay.go": "PhonePe / UPI యాప్‌తో చెల్లించండి", "pay.copied": "UPI ఐడి కాపీ అయింది", "pay.saveQr": "QR గ్యాలరీలో సేవ్ చేయండి",
    "pay.how": "ఈ QR ని PhonePe, GPay లేదా Paytm తో స్కాన్ చేయండి (ఇదే ఫోన్ అయితే: QR సేవ్ చేసి, UPI యాప్‌లో Scan → Gallery ఎంచుకోండి). పైన చూపిన మొత్తం టైప్ చేయండి. చెల్లించాక ఇక్కడికి వచ్చి UTR ఇవ్వండి",
    "pay.qrCap": "ఏ UPI యాప్‌తో అయినా స్కాన్ చేసి, మొత్తం టైప్ చేయండి",
    "pay.missing": "ప్రివ్యూ: అకాడమీ UPI ఐడి ఇంకా జోడించలేదు, కాబట్టి QR, చెల్లింపు బటన్ పనిచేయవు",
    "pay.qrEmpty": "UPI ఐడి జోడించిన తర్వాత QR ఇక్కడ కనిపిస్తుంది",
    "pay.utr": "UPI ట్రాన్సాక్షన్ నంబర్ (UTR)",
    "pay.utrHint": "12 అంకెలు. చెల్లించిన తర్వాత మీ UPI యాప్‌లో ఆ పేమెంట్ తెరిచి UTR, UPI Ref No. లేదా Transaction ID చూడండి",
    "pay.confirm": "చెల్లించాను, నిర్ధారించండి", "pay.restart": "బదులుగా కొత్త రిజిస్ట్రేషన్ మొదలుపెట్టండి",
    "err.utr": "మీ UPI యాప్‌లోని 12 అంకెల UTR నంబర్ ఇవ్వండి",
    "err.utrused": "ఈ UTR ఇప్పటికే మరో రిజిస్ట్రేషన్‌కు వాడారు. నంబర్ సరిచూడండి లేదా మాకు కాల్ చేయండి",
    "pay.proof": "చెల్లింపు స్క్రీన్‌షాట్",
    "pay.proofHint": "మా బృందం మీ చెల్లింపును త్వరగా సరిచూడటానికి ఉపయోగపడుతుంది",
    "err.proof": "ఈ ఫైల్ అప్‌లోడ్ కాలేదు. ఫోటో (JPG లేదా PNG) ఎంచుకోండి లేదా ఖాళీగా వదిలేయండి",
    "err.notfound": "ఈ రిజిస్ట్రేషన్ కనిపించలేదు. దయచేసి 9912267182 కు కాల్ చేయండి",
    "done.title": "అభినందనలు, మీ రిజిస్ట్రేషన్ విజయవంతమైంది",
    "done.sub": "ఇదిగో మీ ఎంట్రీ పాస్. మా బృందం చెల్లింపును సరిచూస్తుంది, ఏదైనా లోపం ఉంటేనే మీకు కాల్ చేస్తుంది",
    "done.previewSub": "ప్రివ్యూ మాత్రమే: ఫారం ఇంకా కనెక్ట్ కాలేదు, కాబట్టి ఏదీ సేవ్ కాలేదు, చెల్లింపు సరిచూడలేదు",
    "pass.participant": "పాల్గొనే చిన్నారి", "pass.class": "తరగతి", "pass.talents": "నమోదు చేసిన కేటగిరీలు", "pass.parent": "తల్లిదండ్రులు", "pass.mobile": "మొబైల్",
    "pass.dateLong": "ఆదివారం, 31 జనవరి 2027", "pass.venue": "వేదిక", "pass.payment": "చెల్లింపు",
    "pass.status": "చెల్లింపు నిర్ధారణ అయింది", "pass.org": "నిర్వహణ: శివ డాన్స్ అకాడమీ, రాజంపేట",
    "pass.show": "రిజిస్ట్రేషన్ డెస్క్ వద్ద ఈ పాస్ చూపించండి",
    "done.print": "ఎంట్రీ పాస్ ప్రింట్", "done.share": "వాట్సాప్‌లో షేర్ చేయండి", "done.another": "మరో చిన్నారిని రిజిస్టర్ చేయండి",
    "done.shareText": "శివాస్ కిడ్స్ మెగా టాలెంట్ హంట్ 2027 కోసం రిజిస్టర్ చేశాను. మీ చిన్నారిని కూడా రిజిస్టర్ చేయండి:"
  }
};

// ?lang=te opens the Telugu version (shareable link); otherwise the visitor's last choice
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } }; // storage can be blocked (private mode, embeds)
let lang = (new URLSearchParams(location.search).get("lang") || store.get("skmth-lang")) === "te" ? "te" : "en";
const t = (k) => T[lang][k] ?? T.en[k] ?? k;

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  tick();
  if (typeof refreshForm === "function") refreshForm();
}

document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
  lang = b.dataset.lang; store.set("skmth-lang", lang); applyLang();
}));

// mobile menu
const header = document.querySelector(".site-header");
document.querySelector(".menu-btn")?.addEventListener("click", (e) => {
  const open = header.classList.toggle("open");
  e.currentTarget.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => header.classList.remove("open")));

// countdown to the registration deadline, minute precision is enough
// live countdown to the registration deadline (25 Dec 2026, 23:59:59 India time), every second
function countdownParts(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}
console.assert(JSON.stringify(countdownParts(90061000)) === '{"d":1,"h":1,"m":1,"s":1}' && countdownParts(-5).d === 0, "countdownParts");
function tick() {
  const ms = DEADLINE - Date.now(), p = countdownParts(ms);
  document.querySelectorAll("[data-countdown]").forEach((el) => {
    const closed = ms <= 0;
    el.querySelector(".cd-units").hidden = closed;
    el.querySelector(".cd-label").hidden = closed;
    el.querySelector(".cd-closed").hidden = !closed;
    el.querySelectorAll("[data-cd]").forEach((b) => {
      const v = p[b.dataset.cd];
      b.textContent = b.dataset.cd === "d" ? v : String(v).padStart(2, "0");
    });
  });
}
setInterval(tick, 1000);

// ---------- registration form ----------
function ageOn(dobStr, day = EVENT_DAY) {
  const dob = new Date(dobStr + "T00:00:00+05:30");
  if (isNaN(dob)) return null;
  let a = day.getFullYear() - dob.getFullYear();
  const m = day.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && day.getDate() < dob.getDate())) a--;
  return a;
}
const rupees = (n) => "₹" + n.toLocaleString("en-IN");

// self-check for the age rule (3 to 13 on 31 Jan 2027)
console.assert(ageOn("2018-01-31") === 9 && ageOn("2018-02-01") === 8 && ageOn("2024-01-31") === 3 && ageOn("2013-01-31") === 14, "ageOn");

const form = document.querySelector("#reg-form");
let refreshForm;
if (form) {
  const $ = (n) => form.elements[n];
  const picked = () => [...form.querySelectorAll('input[name="cats"]:checked')].map((i) => i.value);

  refreshForm = () => {
    const a = $("dob").value ? ageOn($("dob").value) : null;
    const out = document.querySelector("#age-out");
    out.textContent = a === null ? t("form.ageEmpty") : `${a} ${t("pass.years")}${a >= 3 && a <= 13 ? " · " + t(a <= 8 ? "pass.junior" : "pass.senior") : ""}`;
    const n = picked().length;
    document.querySelector("#total-calc").textContent = `₹500 × ${n}`;
    document.querySelector("#total-sum").textContent = rupees(n * FEE);
  };
  form.addEventListener("input", refreshForm);

  if (REGISTRATION_ENDPOINT) document.querySelector("#notice").hidden = true;
  if (Date.now() > DEADLINE) {
    form.hidden = true;
    document.querySelector("#closed").hidden = false;
  }

  const rules = {
    name: (v) => v.trim().length >= 2 || "err.name",
    cls: (v) => v.trim().length > 0 || "err.class",
    dob: (v) => (!v && "err.dob") || ((ageOn(v) >= 3 && ageOn(v) <= 13) || "err.age"),
    school: (v) => v.trim().length > 1 || "err.school",
    parent: (v) => v.trim().length >= 2 || "err.parent",
    mobile: (v) => /^[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")) || "err.mobile",
    address: (v) => v.trim().length > 4 || "err.address",
    email: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "err.email",
  };

  function validate() {
    let first = null;
    for (const [name, rule] of Object.entries(rules)) {
      const res = rule($(name).value);
      const field = $(name).closest(".field");
      field.classList.toggle("invalid", res !== true);
      if (res !== true) { field.querySelector(".err").textContent = t(res); first ??= $(name); }
    }
    const catsErr = document.querySelector("#cats-err");
    catsErr.classList.toggle("show", picked().length === 0);
    catsErr.textContent = t("err.cats");
    if (!picked().length) first ??= form.querySelector('input[name="cats"]');
    const declErr = document.querySelector("#decl-err");
    declErr.classList.toggle("show", !$("decl").checked);
    declErr.textContent = t("err.decl");
    if (!$("decl").checked) first ??= $("decl");
    first?.focus();
    return !first;
  }

  // Steps: form -> pay (UPI + UTR) -> ticket. The current entry is kept in storage, because phones often
  // reload the tab while the parent is away in the UPI app.
  const q = (s) => document.querySelector(s);
  const payEl = q("#pay"), waitEl = q("#wait"), doneEl = q("#done"), utrForm = q("#utr-form");
  let current = null; // { data, code, saved, utr }
  try { current = JSON.parse(store.get("skmth-reg") || "null"); } catch {}
  const keep = () => store.set("skmth-reg", JSON.stringify(current));
  const payNote = (d) => `SKMTH ${d.name.split(/\s+/)[0]} ${d.mobile.slice(-4)}`; // what the academy sees in its PhonePe history
  const spacedMobile = (m) => m.replace(/^(\d{5})(\d{5})$/, "$1 $2");

  function show(step) {
    form.hidden = step !== "form";
    payEl.hidden = step !== "pay";
    waitEl.hidden = step !== "wait";
    doneEl.classList.toggle("show", step === "done");
    q("#notice").hidden = step !== "form" || Boolean(REGISTRATION_ENDPOINT);
    render();
    window.scrollTo({ top: 0 });
  }

  // fills the pay card and the ticket from `current`; also runs on language change
  function render() {
    if (!current) return;
    const { data } = current, total = data.cats.length * FEE, a = ageOn(data.dob);
    const no = String(current.no || current.code), note = payNote(data);
    q("#pay-code").textContent = data.name;
    q("#pay-amount").textContent = rupees(total);
    q("#pay-name").textContent = UPI.name;
    q("#pay-note").textContent = note;
    const qr = q("#pay-qr");
    q("#pay-missing").hidden = Boolean(UPI.id);
    const save = q("#pay-save");
    save.hidden = !UPI.id;
    if (UPI.id) {
      qr.innerHTML = `<img src="${UPI.qr}" alt="PhonePe QR of Siva Dance Academy" width="192" height="192">`;
      save.href = UPI.qr;
    } else {
      qr.innerHTML = `<span class="qr-empty">${t("pay.qrEmpty")}</span>`;
    }

    q("#d-sub").dataset.i18n = current.saved ? "done.sub" : "done.previewSub";
    q("#d-sub").textContent = t(q("#d-sub").dataset.i18n);
    q("#p-kind-tag").hidden = current.saved;
    q("#p-student").textContent = data.name;
    q("#p-group").textContent = `${t(a <= 8 ? "pass.junior" : "pass.senior")} · ${a} ${t("pass.years")}`;
    q("#p-class").textContent = data.section ? `${data.cls} · ${data.section}` : data.cls;
    q("#p-school").textContent = data.school;
    q("#p-cats").replaceChildren(...data.cats.map((c) => Object.assign(document.createElement("li"), { textContent: t("cat." + c) })));
    q("#p-parent").textContent = data.parent;
    q("#p-mobile").textContent = spacedMobile(data.mobile);
    q("#p-paid").textContent = rupees(total);
    q("#p-utr").textContent = current.utr || "";
    q("#wait-utr").textContent = current.utr || "";
    q("#p-id").textContent = no;
    q("#p-fee").textContent = rupees(total);
    const url = location.href.replace(/register\.html.*$/, "");
    q("#d-share").href = "https://wa.me/?text=" + encodeURIComponent(`${t("done.shareText")} ${url}`);
  }
  const baseRefresh = refreshForm;
  refreshForm = () => { baseRefresh(); render(); };

  function restart() {
    current = null; store.set("skmth-reg", "null");
    form.reset(); utrForm.reset(); refreshForm(); show("form");
  }

  // Rules gate: the parent scrolls through every rule and ticks "agree" before the registration is sent and paid.
  const RULE_GROUPS = [3, 4, 3, 6, 3, 3, 2]; // rules per group, same order as the home page section
  const gate = q("#rules-gate"), gateBody = q("#gate-body"), agree = q("#gate-agree"), gateOk = q("#gate-ok");
  function fillGate() {
    let n = 0;
    q("#gate-rules").replaceChildren(...RULE_GROUPS.map((count, g) => {
      const box = document.createElement("section");
      box.className = "gate-group";
      const h = Object.assign(document.createElement("h3"), { textContent: t(`rules.g${g + 1}`) });
      const ol = document.createElement("ol");
      ol.start = n + 1;
      for (let k = 0; k < count; k++) ol.append(Object.assign(document.createElement("li"), { textContent: t(`rules.r${++n}`) }));
      box.append(h, ol);
      return box;
    }));
  }
  const atEnd = () => gateBody.scrollHeight - gateBody.scrollTop - gateBody.clientHeight < 24;
  const markRead = () => {
    if (!atEnd() || !agree.disabled) return;
    agree.disabled = false;
    gate.classList.add("read");
  };
  gateBody.addEventListener("scroll", markRead, { passive: true });
  agree.addEventListener("change", () => { gateOk.disabled = !agree.checked; });
  function readRules(total) {
    if (!gate.showModal) return Promise.resolve(true); // very old browser: the declaration tick still applies
    fillGate();
    q("#gate-amt").textContent = rupees(total);
    agree.checked = false; agree.disabled = true; gateOk.disabled = true; gate.classList.remove("read");
    gate.showModal();
    gateBody.scrollTop = 0;
    requestAnimationFrame(markRead); // a tall screen may show every rule at once
    return new Promise((resolve) => {
      const done = (ok) => { gateOk.onclick = q("#gate-back").onclick = gate.oncancel = null; gate.close(); resolve(ok); };
      gateOk.onclick = () => done(true);
      q("#gate-back").onclick = () => done(false);
      gate.oncancel = (e) => { e.preventDefault(); done(false); };
    });
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (form.elements.website.value) return; // honeypot: bots fill hidden fields
    if (Date.now() > DEADLINE || !validate()) return;
    const data = {
      name: $("name").value.trim(), cls: $("cls").value.trim(), section: $("section").value.trim(),
      dob: $("dob").value, age: ageOn($("dob").value), school: $("school").value.trim(), cats: picked(),
      parent: $("parent").value.trim(), mobile: $("mobile").value.replace(/\D/g, "").slice(-10), address: $("address").value.trim(),
      email: $("email").value.trim(),
    };
    if (!(await readRules(data.cats.length * FEE))) return;
    const next = (code, no, saved) => {
      current = { data, code, no, saved, paid: false }; keep(); show("pay");
    };
    if (!REGISTRATION_ENDPOINT) return next("SKMTH27-0000", 1000 + Math.floor(Math.random() * 9000), false); // preview: a made-up number
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    const sendErr = document.querySelector("#send-err");
    sendErr.classList.remove("show");
    try {
      // plain-text body keeps this a "simple" request, so Google Apps Script needs no CORS preflight
      const res = await fetch(REGISTRATION_ENDPOINT, { method: "POST", body: JSON.stringify(data) });
      const json = await res.json();
      if (json.ok) return next(json.code, json.no, true);
      const msg = { duplicate: "err.dup", closed: "err.closed", rate: "err.rate", age: "err.age" }[json.error] || "err.send";
      sendErr.textContent = t(msg) + (json.error === "duplicate" ? " " + json.cats.map((c) => t("cat." + c)).join(", ") : "");
      sendErr.classList.add("show");
    } catch {
      sendErr.textContent = t("err.send");
      sendErr.classList.add("show");
    } finally { btn.disabled = false; }
  });

  // phone screenshots are large: resize to at most 1600 px and send as JPEG (about 200-400 KB)
  async function shrinkImage(file) {
    try {
      if (!file.type.startsWith("image/")) return null;
      const img = await createImageBitmap(file);
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL("image/jpeg", 0.8).split(",")[1];
      return data ? { type: "image/jpeg", data } : null;
    } catch { return null; }
  }

  utrForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const utr = utrForm.elements.utr.value.replace(/\s/g, "");
    const field = utrForm.querySelector(".field"), sendErr = q("#utr-send-err");
    sendErr.classList.remove("show");
    field.classList.toggle("invalid", !/^\d{12}$/.test(utr));
    if (!/^\d{12}$/.test(utr)) { field.querySelector(".err").textContent = t("err.utr"); return utrForm.elements.utr.focus(); }
    const done = () => { current.utr = utr; keep(); show("done"); };
    if (!current.saved || !REGISTRATION_ENDPOINT) return done();
    const btn = utrForm.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const file = utrForm.elements.proof.files[0];
      const proof = file ? await shrinkImage(file) : null;
      if (file && !proof) { sendErr.textContent = t("err.proof"); sendErr.classList.add("show"); return; }
      const res = await fetch(REGISTRATION_ENDPOINT, { method: "POST",
        body: JSON.stringify({ action: "payment", code: current.code, utr, mobile: current.data.mobile, proof }) });
      const json = await res.json();
      if (json.ok) { current.utr = utr; keep(); if (json.status === "paid") return checkStatus(); show("wait"); return watch(); }
      sendErr.textContent = t({ invalid: "err.utr", utrused: "err.utrused", notfound: "err.notfound", rate: "err.rate", proof: "err.proof" }[json.error] || "err.send");
      sendErr.classList.add("show");
    } catch {
      sendErr.textContent = t("err.send");
      sendErr.classList.add("show");
    } finally { btn.disabled = false; }
  });

  q("#pay-restart").addEventListener("click", restart);
  q("#d-another").addEventListener("click", restart);
  q("#d-print").addEventListener("click", () => window.print());
  // the ticket and the registration number appear only after the academy confirms the money arrived
  let timer = null;
  async function checkStatus(byHand) {
    if (!current?.saved || !REGISTRATION_ENDPOINT) return;
    const msg = q("#wait-msg");
    try {
      const res = await fetch(REGISTRATION_ENDPOINT, { method: "POST", body: JSON.stringify({ action: "status", code: current.code, mobile: current.data.mobile }) });
      const json = await res.json();
      if (!json.ok) return;
      if (json.status === "paid") { clearInterval(timer); current.no = json.no; current.utr = json.utr || current.utr; current.paid = true; keep(); return show("done"); }
      if (json.status === "rejected" || json.status === "awaiting") {
        clearInterval(timer); current.utr = null; keep(); show("pay");
        if (json.status === "rejected") { const e = q("#utr-send-err"); e.textContent = t("wait.rejected"); e.classList.add("show"); }
        return;
      }
      if (byHand) msg.textContent = t("wait.still");
    } catch { /* offline for a moment: the next round tries again */ }
  }
  function watch() { clearInterval(timer); timer = setInterval(checkStatus, 20000); checkStatus(); }
  q("#wait-check").addEventListener("click", () => checkStatus(true));
  if (current?.data && current.code) {
    if (current.paid || (current.utr && !current.saved)) show("done");
    else if (current.utr) { show("wait"); watch(); }
    else { show("pay"); if (current.saved) checkStatus(); }
  }
}

// ---------- scroll-in reveal (home page sections) ----------
const motionOK = !matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window;
const revealEls = motionOK ? [...document.querySelectorAll(
  "#top .section-head, #top .split > *, #top .cat, #top .age, #top .podium > div, #top .every, #top .steps li, #top .pass, #top .benefits li, #top .contact, #top .facts li"
)] : [];
revealEls.forEach((el) => {
  el.classList.add("reveal");
  const i = [...el.parentElement.children].indexOf(el);
  el.style.transitionDelay = (i % 4) * 70 + "ms"; // cards in one row arrive one after another
});
const startReveal = () => {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  revealEls.forEach((el) => io.observe(el));
};

// ---------- skeleton: until the page has loaded, and at least 3 s on the first open of a visit ----------
const skeleton = document.querySelector(".skeleton");
if (skeleton) {
  let firstOpen = true;
  try { firstOpen = !sessionStorage.getItem("skmth-seen"); sessionStorage.setItem("skmth-seen", "1"); } catch {}
  const hide = () => setTimeout(() => {
    skeleton.classList.add("gone");
    startReveal();
    setTimeout(() => skeleton.remove(), 450);
  }, Math.max(0, (firstOpen ? 3000 : 0) - performance.now()));
  if (document.readyState === "complete") hide(); else addEventListener("load", hide);
} else if (revealEls.length) startReveal();

// ---------- pull to refresh (touch screens) ----------
if (matchMedia("(pointer: coarse)").matches) {
  const ptr = Object.assign(document.createElement("div"), { className: "ptr", innerHTML: "<span></span>" });
  document.body.append(ptr);
  const PULL = 80; // px of finger travel that triggers a refresh
  let y0 = null, dist = 0, typed = false;
  document.addEventListener("input", () => { typed = true; }); // never reload away a half-filled form
  const reset = () => { ptr.classList.add("back"); ptr.classList.remove("ready"); ptr.style.transform = ""; ptr.style.opacity = ""; };
  addEventListener("touchstart", (e) => {
    const blocked = typed || header?.classList.contains("open") || (skeleton && skeleton.isConnected);
    y0 = !blocked && scrollY <= 0 ? e.touches[0].clientY : null;
    dist = 0; ptr.classList.remove("back");
  }, { passive: true });
  addEventListener("touchmove", (e) => {
    if (y0 === null) return;
    if (scrollY > 0) { y0 = null; return reset(); }
    dist = Math.max(0, e.touches[0].clientY - y0);
    const p = Math.min(dist / PULL, 1);
    ptr.style.opacity = p;
    ptr.style.transform = `translateY(${-56 + Math.min(dist * 0.6, 88)}px) rotate(${dist * 3}deg)`;
    ptr.classList.toggle("ready", dist >= PULL);
  }, { passive: true });
  addEventListener("touchend", () => {
    if (y0 === null) return;
    y0 = null;
    if (dist < PULL) return reset();
    ptr.classList.add("back", "spin");
    ptr.style.transform = "translateY(72px)";
    setTimeout(() => location.reload(), 500);
  });
}

if (matchMedia("(max-width: 860px)").matches) document.querySelectorAll(".rule-group").forEach((d, i) => { if (i) d.open = false; });

applyLang();
if (window.lucide) lucide.createIcons({ attrs: { class: "icon", "stroke-width": 1.5 } });
