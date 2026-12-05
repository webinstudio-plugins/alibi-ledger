import type {
  DailyInfo,
  Difficulty,
  PublicCase,
  SlipId,
  Solution,
} from './api.ts';

type Testimony = [
  name: string,
  role: string,
  alibi: string,
  recordedFact: string,
];
// A numeric reference prints that witness's recorded fact verbatim on the slip.
type SlipDraft = [
  label: string,
  source: string,
  first: number | string,
  second: number | string,
];
export type CaseFile = PublicCase & Solution;
const letters: SlipId[] = ['A', 'B', 'C'];
const inks = ['#795644', '#506658', '#536573', '#82505b', '#796132', '#605373'];

function file(
  id: number,
  title: string,
  location: string,
  incidentTime: string,
  incidentSummary: string,
  difficulty: Difficulty,
  culpritIndex: number,
  witnesses: Testimony[],
  records: SlipDraft[],
  deduction: string | null = null
): CaseFile {
  const suspects = witnesses.map(([name, role, alibi], index) => ({
    id: `w${id}-${index + 1}`,
    name,
    role,
    alibi,
    monogram: name
      .split(' ')
      .map((word) => word.charAt(0))
      .join(''),
    accentTone: inks[(id + index) % inks.length]!,
  }));
  const slips = records.map(([label, source, first, second], index) => ({
    id: letters[index]!,
    label,
    source,
    facts: [first, second].map((line) =>
      typeof line === 'number' ? witnesses[line]![3] : line
    ),
  }));
  const proofFact = witnesses[culpritIndex]![3];
  const proof = slips.find((slip) => slip.facts.includes(proofFact));
  if (!proof) throw new Error(`Unfiled proof in case ${id}`);
  return {
    id,
    code: `CASE #${String(id).padStart(3, '0')}`,
    title,
    location,
    incidentTime,
    incidentSummary,
    difficulty,
    suspects,
    slips,
    culpritIndex,
    proofSlipId: proof.id,
    proofFact,
    deduction,
    contradictionSummary: `${suspects[culpritIndex]!.name} testified, “${suspects[culpritIndex]!.alibi}” Slip ${proof.id} records the break: ${proofFact}`,
    clearanceNotes: witnesses.flatMap((w, i) =>
      i === culpritIndex ? [] : [w[3]]
    ),
  };
}

export const cases: CaseFile[] = [
  file(
    1,
    'The Blue Paddle',
    'Harrow Auction Rooms',
    '20:14',
    'Lot 19 sold to a paddle its owner never raised.',
    'Standard',
    2,
    [
      [
        'Una Bell',
        'Porter',
        'I was moving the walnut desk with the twins.',
        'Both porters list Una on the desk lift.',
      ],
      [
        'Sid Finch',
        'Cashier',
        'I counted the till with the night manager.',
        "The manager signed Sid's till count.",
      ],
      [
        'Mara Pike',
        'Floor clerk',
        'The blue paddle stayed on its hook through the hammer.',
        'The hammer photo shows Mara holding the blue paddle overhead.',
      ],
      [
        'Otto Vale',
        'Framer',
        'I was fitting glass at the rear bench.',
        'The rear camera shows Otto bedding the new glass.',
      ],
    ],
    [
      [
        'Hammer plate',
        'Lot photographer',
        2,
        'The hammer and the winning paddle appear in one exposure.',
      ],
      ['Shift book', 'Duty manager', 0, 1],
      [
        'Contact sheet',
        'Rear bench camera',
        'The rear shutter fired with the auction bell.',
        3,
      ],
    ]
  ),
  file(
    2,
    "The Sleeper's Stub",
    'Meridian Night Train',
    '23:06',
    'Someone punched a free berth on the sold-out sleeper.',
    'Sharp',
    0,
    [
      [
        'Inez Kay',
        'Conductor',
        'My punch still cut stars when the sleeper bell rang.',
        "Inez's bell-time test on the stub cuts a crescent.",
      ],
      [
        'Cal Dyer',
        'Steward',
        'I took hot milk to berth six.',
        "Six's passenger signed Cal's milk chit.",
      ],
      [
        'Luz Park',
        'Violinist',
        'I played the dining car through the bell.',
        'The dining tape catches Luz taking the encore.',
      ],
      [
        'Ned Moss',
        'Guard',
        'I rang the bell from the tail car.',
        'The tail mirror shows Ned at the bell rope.',
      ],
    ],
    [
      ['Dining docket', "Car steward's file", 1, 2],
      [
        'Punch test',
        'Ticket examiner',
        "The test stub bears the conductor's own signature.",
        0,
      ],
      [
        'Rear mirror',
        "Guard's camera",
        3,
        'The bell rope hangs beside the rear window.',
      ],
    ]
  ),
  file(
    3,
    'A Winter Orchid',
    'Glasshouse No. 4',
    '06:42',
    "The prize orchid's copper tag turned up in a pot of mint.",
    'Sharp',
    3,
    [
      [
        'Esme Ward',
        'Glazier',
        'I held the ladder for the pane fitter.',
        'The fitter names Esme at the foot of his ladder.',
      ],
      [
        'Tao Linn',
        'Propagator',
        'I was sorting seed with the school party.',
        'The class photo shows Tao with the seed trays.',
      ],
      [
        'Jo Frost',
        'Stoker',
        'I read the boiler dial to the engineer.',
        "The engineer wrote down Jo's reading.",
      ],
      [
        'Kit Rook',
        'Show judge',
        'I lettered the whole orchid tag in black at judging.',
        'The judging close-up shows Kit lettering that tag in red.',
      ],
    ],
    [
      ['Work orders', 'Morning foreman', 0, 2],
      ['Visitor roll', 'School album', 1, 'The class clock reads 06:42.'],
      [
        'Judging plate',
        'Flower show camera',
        "The tag sits beside the winner's rosette.",
        3,
      ],
    ]
  ),
  file(
    4,
    'The Borrowed Minute',
    'Sable Watch Repair',
    '12:00',
    "A customer's moonphase watch left the bench with a plain dial.",
    'Tricky',
    1,
    [
      [
        'Remi Cole',
        'Engraver',
        'I signed for the silver blanks downstairs.',
        'The courier saw Remi count the blanks downstairs.',
      ],
      [
        'Ava Kern',
        'Dial setter',
        'I sealed the moonphase dial under clear glass at noon.',
        'The noon loupe photo shows Ava sealing a plain dial on that watch.',
      ],
      [
        'Pax Hu',
        'Runner',
        'I was in the lift with the glass parcel.',
        'The lift mirror catches Pax carrying the parcel.',
      ],
      [
        'Gil Reed',
        'Polisher',
        'I buffed the silver lids beside the apprentice.',
        'The apprentice records Gil at the polishing wheel.',
      ],
    ],
    [
      ['Parcel book', 'Delivery office', 0, 2],
      [
        'Bench plate',
        'Loupe camera',
        1,
        "The case serial in the frame matches the customer's receipt.",
      ],
      [
        'Wheel card',
        "Apprentice's notebook",
        'A fresh buffing cloth was issued before noon.',
        3,
      ],
    ]
  ),
  file(
    5,
    'The Lamp Room Negative',
    'Skerry Light',
    '04:18',
    "The keeper's fog-signal photograph was replaced with a blank.",
    'Standard',
    0,
    [
      [
        'Bea Lyle',
        'Darkroom hand',
        'My only exposure at the fog bell had the lens cap on.',
        'The bell-time mirror photo shows Bea exposing with the lens uncapped.',
      ],
      [
        'Roan Gant',
        'Keeper',
        'I was turning the lamp crank.',
        'A relief keeper saw Roan at the crank.',
      ],
      [
        'Pia Sol',
        'Cook',
        'I served broth to the boat crew.',
        "The crew signed Pia's broth bill.",
      ],
      [
        'Eli Wren',
        'Boatman',
        'I took my bowl on the lower landing.',
        "Pia's bill places Eli on the lower landing.",
      ],
    ],
    [
      ['Mess chit', 'Galley counterfoil', 2, 3],
      ['Watch slate', 'Relief keeper', 1, 'The fog bell sounded at 04:18.'],
      [
        'Mirror frame',
        'Lamp room camera',
        0,
        'The camera faces the cap shelf and the exposure bench.',
      ],
    ]
  ),
  file(
    6,
    'The Missing Downbeat',
    'Juniper Jazz Archive',
    '19:32',
    'The broadcast reel opens one downbeat late.',
    'Tricky',
    2,
    [
      [
        'Leo Rush',
        'Drummer',
        'I counted in four on the live mic.',
        "Four taps and Leo's count survive on the live feed.",
      ],
      [
        'Fay Ames',
        'Announcer',
        'I read the sponsor spot before the tune.',
        "Fay's sponsor spot leads the live feed.",
      ],
      [
        'Dev Shah',
        'Tape editor',
        'I left the leader joined before the first beat.',
        'The bench film shows Dev splicing the leader after beat one.',
      ],
      [
        'Nan Penn',
        'Librarian',
        'I fetched the spare reel with the intern.',
        'The intern logged Nan carrying the spare reel.',
      ],
    ],
    [
      ['Live feed', 'Broadcast monitor', 0, 1],
      [
        'Splice film',
        'Edit bench camera',
        2,
        'White grease marks number the beats on the work print.',
      ],
      [
        'Request slip',
        'Archive intern',
        'The spare reel was still in its carton.',
        3,
      ],
    ]
  ),
  file(
    7,
    'One Fare Short',
    'Salt Reach Ferry',
    '17:51',
    "A full-price crossing was entered as a child's fare.",
    'Standard',
    1,
    [
      [
        'Vic Snow',
        'Deckhand',
        'I pinned the chain with the mate.',
        'The mate saw Vic fit the chain pin.',
      ],
      [
        'May Osei',
        'Ticket seller',
        'I pressed ADULT for the final fare.',
        "Final sale replay shows May's finger on CHILD.",
      ],
      [
        'Hal Yu',
        'Purser',
        'I counted the upper-deck float.',
        "The mate signed Hal's upper-deck count.",
      ],
      [
        'Ada Perrin',
        'Cyclist',
        'I waited at the stern with my tandem.',
        'The stern frame shows Ada beside her tandem.',
      ],
    ],
    [
      ["Mate's tally", 'Departure board', 0, 2],
      ['Stern plate', 'Dock camera', 3, 'The tandem is the last cycle aboard.'],
      [
        'Register strip',
        'Fare box replay',
        'Only one sale followed the departure whistle.',
        1,
      ],
    ]
  ),
  file(
    8,
    'A Leaf Out of Order',
    'Gilt Edge Bindery',
    '15:08',
    'Page nine of the atlas was sewn in upside down.',
    'Sharp',
    3,
    [
      [
        'Una Crane',
        'Gilder',
        'I laid gold on the red spine.',
        "The foreman's photo shows Una gilding the red spine.",
      ],
      [
        'Ben Orme',
        'Folder',
        'I folded the tide tables at the long table.',
        'The same photo shows Ben folding tide tables.',
      ],
      [
        'Ira Winn',
        'Carrier',
        'I signed for paste at the alley door.',
        "The paste receipt carries Ira's signature at the alley door.",
      ],
      [
        'Tess Pond',
        'Sewer',
        'I sewed page nine with its compass rose pointing up.',
        'The stitch photo shows Tess sewing page nine with its rose down.',
      ],
    ],
    [
      [
        'Stitch proof',
        'Overhead bench lens',
        3,
        'The upper jig is marked HEAD in white.',
      ],
      ['Shop plate', "Foreman's camera", 0, 1],
      ['Delivery slip', 'Paste merchant', 2, 'Three jars arrived together.'],
    ]
  ),
  file(
    9,
    'Transit of Ink',
    'North Dome Observatory',
    '02:11',
    'A pencilled transit was entered on the permanent plate.',
    'Tricky',
    2,
    [
      [
        'Rae Noll',
        'Timekeeper',
        'I called the second over the wire.',
        "The time tape carries Rae's voice on the second.",
      ],
      [
        'Omar Tern',
        'Mechanic',
        'I held the east shutter for the observer.',
        'The observer saw Omar hold the east shutter.',
      ],
      [
        'Liv Noor',
        'Plate reader',
        'I marked the transit on the removable sleeve only.',
        'The desk film shows Liv marking bare glass with the sleeve aside.',
      ],
      [
        'Wes Bloom',
        'Radio clerk',
        'I read the cloud report back to Rae.',
        'Wes repeats the cloud report on the time tape.',
      ],
    ],
    [
      ['Time tape', 'Clock room recorder', 0, 3],
      [
        'Shutter note',
        "Observer's margin",
        "The east slot opened a hand's width.",
        1,
      ],
      [
        'Desk film',
        'Plate room camera',
        2,
        'The sleeve has a white cloth border.',
      ],
    ]
  ),
  file(
    10,
    'The Second Curtain',
    'Marble Arch Theatre',
    '21:27',
    'A mourning veil fell during the wedding scene.',
    'Sharp',
    0,
    [
      [
        'Dina Roth',
        'Fly captain',
        'I pulled only rope six for the wedding cue.',
        'Cue footage shows Dina pulling rope nine, its number in frame.',
      ],
      [
        'Sol Baird',
        'Prompt reader',
        'I called six from the marked book.',
        'The cue mic catches Sol calling six.',
      ],
      [
        'Mel Orr',
        'Dresser',
        "I was buttoning the groom's cuff.",
        'The wing mirror shows Mel fastening the cuff.',
      ],
      [
        'Ash Dale',
        'Fiddler',
        'I played the march in the pit.',
        "The pit track carries Ash's solo march.",
      ],
    ],
    [
      [
        'Wing glass',
        'Wardrobe mirror camera',
        2,
        'The groom waited on the left wing mark.',
      ],
      ['Cue reel', 'Stage manager', 1, 0],
      ['Pit track', 'Sound desk', 3, 'The solo ends with the veil drop.'],
    ]
  ),
  file(
    11,
    'The Empty Place Card',
    'Cedar House Embassy',
    '20:03',
    "The interpreter's seat was reassigned during the toast.",
    'Standard',
    1,
    [
      [
        'Kim Dove',
        'Florist',
        'I put irises on the window table.',
        'The toast photo shows Kim setting irises by the window.',
      ],
      [
        'Zev March',
        'Usher',
        "At the toast I placed the interpreter's card at seat eight.",
        'The toast photo shows Zev placing that card at seat three.',
      ],
      [
        'Ana Tull',
        'Pianist',
        'I played the toast from the dais.',
        'The host introduces Ana at the dais piano.',
      ],
      [
        'Lou Mossen',
        'Steward',
        'I poured pear cordial for the host.',
        'The host thanks Lou for the pear cordial on mic.',
      ],
    ],
    [
      ['Toast plate', 'Embassy photographer', 0, 1],
      ['Dais tape', "Host's microphone", 2, 3],
      [
        'Seat chart',
        'Dining room steward',
        'Seat three faces the dais.',
        'Seat eight backs onto the window.',
      ],
    ]
  ),
  file(
    12,
    'The Summit Punch',
    'Copper Peak Tram',
    '08:24',
    'A valley ticket acquired a summit validation.',
    'Sharp',
    3,
    [
      [
        'Bo Lane',
        'Grip operator',
        'I set the brake beside the inspector.',
        'The inspector lists Bo on the brake lever.',
      ],
      [
        'Neve Shaw',
        'Ski porter',
        'I strapped the red skis to rack two.',
        'The platform shot shows Neve lashing skis to rack two.',
      ],
      [
        'Art Poe',
        'Surveyor',
        'I read the snow pole for the inspector.',
        "The inspector copied Art's snow reading.",
      ],
      [
        'Mio Hart',
        'Platform clerk',
        'I stamped the valley ticket with the triangle die.',
        'The imprint film shows Mio stamping that ticket with the round die.',
      ],
    ],
    [
      ['Inspection book', 'Summit inspector', 0, 2],
      [
        'Die film',
        'Validation counter',
        'The round die is engraved SUMMIT.',
        3,
      ],
      [
        'Platform shot',
        'Mountain tram office',
        1,
        'Rack two stands beside the snow pole.',
      ],
    ]
  ),
  file(
    13,
    'The Extra White Key',
    'Marsh Street Piano Works',
    '10:16',
    'A restored upright shipped with two keys marked middle C.',
    'Tricky',
    1,
    [
      [
        'Val Kent',
        'Tuner',
        'I struck the octave for the voicer.',
        "The voicer logged Val's octave check.",
      ],
      [
        'Ren Firth',
        'Key marker',
        'I put a D label on the key to the right of middle C.',
        'The packing frame shows Ren putting C on that right-hand key.',
      ],
      [
        'Min Dale',
        'Packer',
        'I closed the stool crate with linen tape.',
        'The packing frame shows Min taping the stool crate.',
      ],
      [
        'Al Seo',
        'Voicer',
        'I recorded the octave at the tuning fork.',
        "Al's signature closes the octave check.",
      ],
    ],
    [
      ['Octave sheet', 'Voicing room', 0, 3],
      ['Packing frame', 'Dispatch camera', 1, 2],
      [
        'Key diagram',
        'Factory drawing',
        'Middle C sits directly left of D.',
        'The stool ships in a separate crate.',
      ],
    ]
  ),
  file(
    14,
    'The Inverted Swallow',
    'Fleet Street Print Room',
    '05:36',
    "The morning edition's masthead swallow flew backwards.",
    'Sharp',
    0,
    [
      [
        'Cora Voss',
        'Block setter',
        'I locked the swallow block with its notch to the left.',
        'The lockup proof shows Cora fixing the notch on the right.',
      ],
      [
        'Nils Avery',
        'Press minder',
        'I topped up the yellow roller.',
        'The press sheet lists Nils at the yellow roller.',
      ],
      [
        'Elle Gray',
        'Copy chief',
        'I read the rain total to the typesetter.',
        'The copy tape carries Elle reading the rain total.',
      ],
      [
        'Oz Dunn',
        'Typesetter',
        'I repeated the rain total back to Elle.',
        'Oz repeats the figure on the same tape.',
      ],
    ],
    [
      [
        'Press sheet',
        'Machine foreman',
        1,
        'The yellow roller served the weather map.',
      ],
      ['Copy tape', 'News desk recorder', 2, 3],
      ['Lockup proof', 'Chase camera', 0, 'An L is engraved on the left rail.'],
    ]
  ),
  file(
    15,
    'A Measure of Indigo',
    'Loom Hall Dyehouse',
    '14:22',
    'The festival banner came out the colour of slate.',
    'Standard',
    2,
    [
      [
        'Gus Birch',
        'Weaver',
        'I held the banner at the rinse trough.',
        'The rinse photo shows Gus holding the wet edge.',
      ],
      [
        'Lea Holt',
        'Spinner',
        'I wound the white warp at the door.',
        'The porter saw Lea at the door winding white yarn.',
      ],
      [
        'Yuri Beck',
        'Dyer',
        'I tipped two full measures of indigo into the vat.',
        'The full pour film shows Yuri adding one measure, then closing the vat.',
      ],
      [
        'Ida Cross',
        'Porter',
        'I delivered the white warp to Lea.',
        "Lea signed Ida's delivery ticket for the white warp.",
      ],
    ],
    [
      [
        'Pour film',
        'Dye vat camera',
        2,
        'The measuring cup holds one full measure.',
      ],
      [
        'Rinse plate',
        'Finishing room',
        'The rinse trough drains into the yard.',
        0,
      ],
      ['Warp ticket', 'Delivery book', 1, 3],
    ]
  ),
  file(
    16,
    'The Quiet Quarter',
    'Birch Lane Bell Foundry',
    '16:15',
    'The new quarter bell made no sound at its acceptance test.',
    'Sharp',
    3,
    [
      [
        'Mina Flint',
        'Moulder',
        'I numbered the sand mould with the apprentice.',
        "The apprentice copied Mina's mould number.",
      ],
      [
        'Ola West',
        'Scribe',
        'I read the test order to the buyer.',
        "The buyer initialled Ola's reading.",
      ],
      [
        'Teo Wells',
        'Buyer',
        'I stood with the scribe for the order.',
        'Ola lists Teo beside her on the test sheet.',
      ],
      [
        'Fia Clay',
        'Bell hanger',
        'My bell had an iron clapper at its acceptance test.',
        "The signed test inventory lists Fia's fitted clapper as felt.",
      ],
    ],
    [
      ['Order sheet', "Buyer's carbon", 1, 2],
      [
        'Test inventory',
        'Acceptance inspector',
        3,
        'Both sides initialled the clapper material field.',
      ],
      ['Mould book', "Apprentice's tally", 0, 'The mould number ends in Q.'],
    ]
  ),
  file(
    17,
    'The Half-Moon Crimp',
    'Fallow Market Pie Tent',
    '11:47',
    'The show pie under the plum card was filled with pear.',
    'Standard',
    0,
    [
      [
        'Nora Dell',
        'Pie judge',
        'My cut at judging went through a plum filling.',
        "Nora's retained slice contains pear and no plum.",
      ],
      [
        'Ed Low',
        'Grower',
        'I weighed plums at the produce stall.',
        "The stall scales printed Ed's plum ticket.",
      ],
      [
        'Sue Ingram',
        'Caller',
        'I announced the judging over the tannoy.',
        "The market tape carries Sue's judging call.",
      ],
      [
        'Caleb Moon',
        'Fiddler',
        'I stopped playing when Sue called.',
        "Caleb's fiddle cuts off with Sue's call on the tape.",
      ],
    ],
    [
      [
        'Sample tray',
        "Judges' retained cuts",
        0,
        "Each sealed slice carries its cutter's name.",
      ],
      ['Market tape', 'Tannoy recorder', 2, 3],
      ['Weigh ticket', 'Produce scales', 1, 'The load was weighed in pounds.'],
    ]
  ),
  file(
    18,
    'The Wrong Meridian',
    'Compass Rose Map Shop',
    '13:09',
    'An island inset was pasted across the prime meridian.',
    'Tricky',
    1,
    [
      [
        'Pip Vane',
        'Colourist',
        'I filled the shoals in pale blue.',
        "The drying proof bears Pip's blue shoals.",
      ],
      [
        'Dae Song',
        'Mounter',
        'Both edges of my island inset fell east of zero.',
        "The mounting proof puts Dae's left inset edge at two degrees west.",
      ],
      [
        'Lena Cork',
        'Roller',
        'I rolled the shipping copy with the porter.',
        'The porter logged Lena on the shipping roll.',
      ],
      [
        'Ari Pahl',
        'Letterer',
        'I finished the cape names before the proof dried.',
        "The drying proof carries Ari's wet cape names.",
      ],
    ],
    [
      ['Drying proof', 'Colour bench', 0, 3],
      [
        'Dispatch book',
        'Map shop porter',
        2,
        'The shipping roll went into a tin tube.',
      ],
      [
        'Mounting proof',
        'Gridded glass press',
        'West longitudes increase left of the zero line.',
        1,
      ],
    ],
    'An edge at 2° W is already across the prime meridian. The inset cannot lie wholly to its east.'
  ),
  file(
    19,
    'A Double at Window Six',
    'Orchard Cinema',
    '14:55',
    'One box-office seat was sold twice for the matinee.',
    'Sharp',
    2,
    [
      [
        'Solene Price',
        'Projectionist',
        'I ran the leader up in booth one.',
        'The booth book puts Solene on leader duty.',
      ],
      [
        'Dan Ko',
        'Usher',
        'I tore stubs at the blue door.',
        'The door tally pairs Dan with the blue entrance.',
      ],
      [
        'Mae Goss',
        'Cashier',
        'My two final stubs were for different seats.',
        "Mae's final stubs both read balcony F12, same screening.",
      ],
      [
        'Rufus Linn',
        'Doorman',
        'I stood with Dan at the blue door.',
        'Dan lists Rufus beside him on the tally.',
      ],
    ],
    [
      ['Door tally', 'Front of house', 1, 3],
      [
        'Stub roll',
        'Window six carbon',
        2,
        'The two sales have consecutive serial numbers.',
      ],
      [
        'Booth book',
        'Chief projectionist',
        0,
        'Booth one took the afternoon print.',
      ],
    ]
  ),
  file(
    20,
    'The Sixth Tile',
    'Plover Bathhouse',
    '07:33',
    'A new mosaic interrupts the white border with a black tile.',
    'Standard',
    3,
    [
      [
        'Tia Fox',
        'Bath attendant',
        'I counted towels at the west hatch.',
        "The hatch ledger carries Tia's towel tally.",
      ],
      [
        'Len Uri',
        'Plumber',
        'I tightened the brass taps with the fitter.',
        'The fitter names Len on the tap job.',
      ],
      [
        'Dot Ness',
        'Launderer',
        'I handed Tia the clean towels.',
        "Tia initialled Dot's bundle at the west hatch.",
      ],
      [
        'Amir Cale',
        'Tiler',
        'I set a white tile in border socket six.',
        "The acceptance rubbing marks Amir's sixth tile BLACK.",
      ],
    ],
    [
      ['Hatch ledger', 'Linen room', 0, 2],
      [
        'Colour rubbing',
        'Works inspector',
        3,
        'Sockets are numbered from the drain.',
      ],
      [
        'Tap bill',
        "Fitter's daybook",
        'Only the brass taps were on the order.',
        1,
      ],
    ]
  ),
  file(
    21,
    'One Ounce of Air',
    'Crown Street Post Office',
    '09:12',
    'The brass sample weight went out in an envelope marked empty.',
    'Tricky',
    1,
    [
      [
        'Noel Gove',
        'Sorter',
        'I sorted postcards at rack B.',
        "The rack sheet carries Noel's postcard count.",
      ],
      [
        'Ines Thorn',
        'Counter clerk',
        'My sealed sample envelope weighed less than one ounce.',
        "The scale ticket for Ines's sealed sample reads 1.8 oz.",
      ],
      [
        'Uri Field',
        'Post rider',
        'I collected a blue mailbag at the hatch.',
        'The dispatch copy records Uri collecting the blue bag.',
      ],
      [
        'Jia Best',
        'Bag sealer',
        'I sealed the bag for Uri with green twine.',
        "Uri signed Jia's green-twine seal on the dispatch copy.",
      ],
    ],
    [
      [
        'Scale ticket',
        'Balance printer',
        1,
        'The envelope serial matches the seal on the ticket.',
      ],
      ['Rack sheet', 'Sorting floor', 0, 'Rack B held holiday cards.'],
      ['Dispatch copy', 'Hatch clerk', 2, 3],
    ]
  ),
  file(
    22,
    'The Barred Coda',
    'Alder Choir Loft',
    '17:40',
    "The organist's copy ended four bars before the choir.",
    'Sharp',
    0,
    [
      [
        'Oona Clay',
        'Copyist',
        'My signed organ copy contains all twelve bars of the coda.',
        "Oona's signed organ copy ends at coda bar eight.",
      ],
      [
        'Ken Shore',
        'Organist',
        'I pencilled a breath mark at bar six.',
        "Ken's pencil mark sits over bar six on the copy.",
      ],
      [
        'Uma Bray',
        'Alto',
        'I held the last note with the tenors.',
        "The rehearsal tape carries Uma over the tenors' last note.",
      ],
      [
        'Bo Pike',
        'Verger',
        'I turned the loft light off after the chord.',
        'The loft log shows Bo cutting the light after the final chord.',
      ],
    ],
    [
      ['Loft log', 'Switch recorder', 3, 'The choir used the upper loft.'],
      ['Organ copy', 'Music desk', 1, 0],
      ['Rehearsal tape', 'Choirmaster', 2, 'The sung coda runs twelve bars.'],
    ]
  ),
  file(
    23,
    'The Wrong Side of High Water',
    'Tern Cove Tide Office',
    '05:58',
    'The excursion board advertised a rising tide at ebb.',
    'Tricky',
    3,
    [
      [
        'Alix Pope',
        'Gauge reader',
        'I read the gauge to the radio clerk.',
        'The tape starts with Alix giving the gauge height.',
      ],
      [
        'Cam Clay',
        'Radio clerk',
        'I repeated the gauge height back.',
        'The tape ends with Cam repeating the height.',
      ],
      [
        'Joy Ash',
        'Pilot',
        'I waited at the sill with the harbourmaster.',
        'The harbourmaster places Joy at the sill.',
      ],
      [
        'Peri Blue',
        'Board writer',
        'I copied a FALLING arrow onto the excursion board.',
        "Peri's signed board proof shows an arrow labelled RISING.",
      ],
    ],
    [
      ['Call tape', 'Harbour radio', 0, 1],
      ['Sill note', 'Harbourmaster', 2, 'The sill stood clear of the water.'],
      [
        'Board proof',
        'Excursion office',
        'The arrow legend is printed below the tide time.',
        3,
      ],
    ]
  ),
  file(
    24,
    "The Stamp That Wouldn't Stick",
    'Marrow Philatelic Fair',
    '12:26',
    'A mint stamp left judging with a hinge on its back.',
    'Sharp',
    2,
    [
      [
        'Rina Wade',
        'Cataloguer',
        'I called lot forty to the recorder.',
        'The lot tape records Rina calling forty.',
      ],
      [
        'Gabe Ahn',
        'Recorder',
        'I repeated forty back into the mic.',
        "Gabe's reply on tape is forty.",
      ],
      [
        'Ivo Finch',
        'Examiner',
        'I returned lot forty with its gum untouched by a hinge.',
        "The return scan of Ivo's lot forty shows a fresh hinge on the gum.",
      ],
      [
        'Ena Reed',
        'Custodian',
        'I locked the empty display frame.',
        "The steward signed Ena's frame-lock slip.",
      ],
    ],
    [
      ['Lot tape', 'Judging table', 0, 1],
      [
        'Return scan',
        'Backlit inspection bed',
        2,
        "The scan includes the lot number and examiner's ticket.",
      ],
      [
        'Frame slip',
        'Fair steward',
        3,
        'The frame was empty pending the return.',
      ],
    ]
  ),
  file(
    25,
    'Two Heads of Foam',
    'Hearth Soda Fountain',
    '15:31',
    'The orange float was rung through on the root-beer key.',
    'Standard',
    0,
    [
      [
        'Jules Yeo',
        'Soda jerk',
        'I used ORANGE for the float on check seven.',
        "Jules's register carbon for check seven reads ROOT BEER.",
      ],
      [
        'Mo Field',
        'Dishwasher',
        'I stacked sundae dishes beside the cook.',
        'The cook saw Mo stacking sundae dishes.',
      ],
      [
        'Pru Walsh',
        'Delivery rider',
        'I brought ice to the back hatch.',
        'The hatch chit records Pru delivering ice.',
      ],
      [
        'Emir Ford',
        'Stock clerk',
        'I counted the ice at the hatch with Pru.',
        'Pru lists Emir as the counter on the ice chit.',
      ],
    ],
    [
      ['Kitchen note', 'Line cook', 1, 'The sundae shelf is above the sink.'],
      ['Ice chit', 'Back hatch', 2, 3],
      ['Till carbon', 'Fountain register', 0, 'Check seven has one item.'],
    ]
  ),
  file(
    26,
    'A Crown for the Interval',
    'Heron Puppet Theatre',
    '14:04',
    'A tiny brass crown missed its entrance in the coronation.',
    'Sharp',
    1,
    [
      [
        'Joan Elm',
        'Narrator',
        'I read the proclamation from the rail.',
        'The rail mic carries Joan reading the proclamation.',
      ],
      [
        'Ash Okafor',
        'Prop dresser',
        "I loaded the crown into pocket two of the king's coat.",
        'The signed load sheet records Ash loading the crown into pocket four.',
      ],
      [
        'Kei North',
        'Fly hand',
        'I lowered the paper castle with the rigger.',
        'The rigger lists Kei on the castle line.',
      ],
      [
        'Romy Bass',
        'Drummer',
        "I sounded the roll under Joan's reading.",
        "Romy's roll runs under Joan's voice on the rail mic.",
      ],
    ],
    [
      [
        'Load sheet',
        'Wardrobe carbon',
        1,
        'The coat pockets are sewn with their numbers.',
      ],
      ['Rail mic', 'Stage recording', 0, 3],
      [
        'Rigging note',
        'Castle rigger',
        2,
        'The castle drop runs on a single line.',
      ],
    ]
  ),
  file(
    27,
    'The One-Way Bracket',
    'Latchford Cycle Track',
    '16:39',
    "A pursuit result was posted under the wrong rider's number.",
    'Tricky',
    2,
    [
      [
        'Toby Field',
        'Starter',
        'I raised the white flag for the pursuit.',
        'The start frame shows Toby raising white.',
      ],
      [
        'Mira Dent',
        'Mechanic',
        'I held the red bike at the start.',
        'The start frame shows Mira holding the red bike.',
      ],
      [
        'Enzo Sill',
        'Scorekeeper',
        'My accepted entry in the winning bracket was rider 18.',
        "Enzo's carbon keystroke strip reads WINNER 81.",
      ],
      [
        'Lia Swan',
        'Bell marshal',
        'I rang the handbell at the last lap.',
        'The lap judge records Lia on the handbell.',
      ],
    ],
    [
      ['Start frame', 'Infield camera', 0, 1],
      ['Lap book', 'Lap judge', 3, 'The last lap began at the white line.'],
      [
        'Key strip',
        'Result terminal',
        2,
        'The strip logs accepted entries in forward order.',
      ],
    ]
  ),
  file(
    28,
    'The Backward R',
    'Moth & Mallet Letterpress',
    '07:18',
    'The shop card reads RIVER with its last R reversed.',
    'Tricky',
    3,
    [
      [
        'Miki Ross',
        'Ink mixer',
        'I mixed lampblack for the card run.',
        'The ink ticket records Miki mixing lampblack.',
      ],
      [
        'Pavel Day',
        'Feeder',
        'I fed cream stock into the platen.',
        'The stock ticket lists Pavel on cream cards.',
      ],
      [
        'Eve Palm',
        'Dryer',
        'I racked the first pull by the window.',
        'The rack sheet shows Eve taking the first pull.',
      ],
      [
        'Hugo Star',
        'Type cutter',
        'My last R faced left on the metal face.',
        "Hugo's face rubbing, viewed from the metal side, shows a right-facing R.",
      ],
    ],
    [
      [
        'Face rubbing',
        "Cutter's bench",
        3,
        'The impression reverses the direction seen on the metal.',
      ],
      ['Run tickets', 'Press foreman', 0, 1],
      [
        'Rack sheet',
        'Drying room',
        'The window rack received the first pull.',
        2,
      ],
    ],
    'The rubbing preserves the metal face. Pressing its right-facing R onto paper produces the reversed letter.'
  ),
  file(
    29,
    'The Dry Fountain Pen',
    'Civic Signing Room',
    '10:45',
    "The charter carries a rubber signature in the guest's space.",
    'Standard',
    1,
    [
      [
        'Lin Barr',
        'Archivist',
        'I handed over the blotter with the silk edge.',
        "The handover sheet lists Lin's silk-edged blotter.",
      ],
      [
        'Theo Rim',
        'Signing clerk',
        'I made the guest mark with a nib dipped in ink.',
        'The signing reel shows Theo pressing a rubber die for the guest mark.',
      ],
      [
        'Suki Wynn',
        'Herald',
        "I read the guest's name at the dais.",
        'The dais tape carries Suki reading the name.',
      ],
      [
        'Neil Amis',
        'Interpreter',
        'I translated the name after the herald.',
        "Neil's translation follows Suki on the dais tape.",
      ],
    ],
    [
      [
        'Handover sheet',
        'City archivist',
        0,
        'The blotter was issued before the charter.',
      ],
      [
        'Signing reel',
        'Council camera',
        1,
        "The handle of the die bears the guest's initials.",
      ],
      ['Dais tape', 'Council recorder', 2, 3],
    ]
  ),
  file(
    30,
    'A Gap in the Weft',
    'North Quay Tapestry Loft',
    '18:10',
    'A silver stripe in the harbour tapestry stops one row short.',
    'Sharp',
    0,
    [
      [
        'Anya Gale',
        'Loom tender',
        'I ran silver thread through row thirty.',
        "Anya's signed loom strip records plain flax across all of row thirty.",
      ],
      [
        'Drew Snow',
        'Designer',
        'I drew the gull on the tracing cloth.',
        "The transfer proof bears Drew's gull outline.",
      ],
      [
        'Rey Pike',
        'Tracer',
        "I pricked Drew's gull onto the backing.",
        "The transfer proof carries Rey's pin marks.",
      ],
      [
        'Cleo Ives',
        'Winder',
        'I wound silver onto the long bobbin.',
        'The winding ledger lists Cleo on the long silver bobbin.',
      ],
    ],
    [
      ['Transfer proof', 'Loft drawing table', 1, 2],
      [
        'Loom strip',
        'Pattern recorder',
        0,
        'Each row has a separate thread entry.',
      ],
      [
        'Winding ledger',
        'Bobbin room',
        3,
        'The long bobbin carries a red end cap.',
      ],
    ]
  ),
  file(
    31,
    'Dead Air at Nine',
    'Roofline Community Radio',
    '09:00',
    'The breakfast bulletin went out as ten seconds of silence.',
    'Sharp',
    2,
    [
      [
        'Fenn Lark',
        'Presenter',
        "I read the ferry times into studio two's mic.",
        'The isolated mic track catches Fenn reading the ferry times.',
      ],
      [
        'Lola Acorn',
        'Producer',
        'I counted Fenn in from the talkback mic.',
        'Lola counts down on the isolated talkback track.',
      ],
      [
        'Tari Gold',
        'Mix engineer',
        'My master fader stayed above zero through the bulletin.',
        "Tari's automation trace holds the master at zero for the bulletin.",
      ],
      [
        'Cai Yule',
        'Runner',
        'I brought the ferry sheet up in the lift.',
        'The lift still shows Cai with the ferry sheet.',
      ],
    ],
    [
      [
        'Mix trace',
        'Desk automation',
        2,
        'The trace records the master output after all mic channels.',
      ],
      ['Isolated tracks', 'Studio recorder', 0, 1],
      [
        'Lift still',
        'Roofline caretaker',
        'The ferry sheet has a black anchor at its head.',
        3,
      ],
    ]
  ),
  file(
    32,
    'The Left Glove',
    'Wicker Lane Costume Hire',
    '12:34',
    'A duellist opened his parcel to find two left gloves.',
    'Standard',
    3,
    [
      [
        'Zara Mott',
        'Milliner',
        'I pinned a blue plume to the felt hat.',
        'The fitting still shows Zara pinning the plume.',
      ],
      [
        'Bram Lowe',
        'Fitter',
        'I held the hat block for the milliner.',
        "Bram's hands grip the block in the fitting still.",
      ],
      [
        'Cira Wells',
        'Courier',
        'I weighed the glove parcel on counter two.',
        'The scale chit shows Cira weighing the parcel at counter two.',
      ],
      [
        'Noa Pearce',
        'Pairer',
        'My packing card traced one left glove and one right.',
        "Both hand outlines on Noa's glove card are stamped LEFT.",
      ],
    ],
    [
      ['Fitting still', 'Hat room mirror', 0, 1],
      [
        'Packing card',
        'Parcel carbon',
        3,
        'Each glove outline is stamped before the parcel is closed.',
      ],
      [
        'Scale chit',
        'Dispatch scales',
        2,
        'The gloves went out in a square carton.',
      ],
    ]
  ),
  file(
    33,
    'A Whale in the Index',
    'Pebble Beach Sound Library',
    '11:11',
    'The harbour buoy recording is indexed under humpback song.',
    'Tricky',
    0,
    [
      [
        'Nia Lake',
        'Indexer',
        'I filed the buoy cylinder under B as in buoy.',
        "Nia's deposit receipt places that cylinder in H, the humpback drawer.",
      ],
      [
        'Ozzy Cane',
        'Field recordist',
        'I spoke the buoy number before the first clang.',
        'The cylinder starts with Ozzy reading the buoy number.',
      ],
      [
        'Thea Low',
        'Transcriber',
        'I counted three clangs after the number.',
        "Thea's sheet tallies three clangs after Ozzy's voice.",
      ],
      [
        'Rem West',
        'Conservator',
        'I wrapped the spare cylinder in felt.',
        'The keeper witnessed Rem wrapping the spare in felt.',
      ],
    ],
    [
      ['Listening sheet', 'Transcription booth', 1, 2],
      [
        "Keeper's memo",
        'Conservation bench',
        3,
        'The spare cylinder has no recording.',
      ],
      [
        'Deposit receipt',
        'Drawer register',
        "The buoy cylinder's serial is scratched into the wax rim.",
        0,
      ],
    ]
  ),
  file(
    34,
    'A Pinch Too Early',
    'Rock Salt Curling Club',
    '20:16',
    'The match clock stopped before the last stone crossed the line.',
    'Sharp',
    1,
    [
      [
        'Maeve Hall',
        'Skip',
        'I called sweep from inside the house.',
        'The house mic catches Maeve calling sweep.',
      ],
      [
        'Fen Birch',
        'Timekeeper',
        'I stopped the clock after the last stone crossed.',
        "Fen's stop ticket is stamped 20:16:02. The crossing is at 20:16:05.",
      ],
      [
        'Sal Wynn',
        'Sweeper',
        'I answered Maeve on the house mic.',
        'Sal answers Maeve on the house track.',
      ],
      [
        'Tim Roy',
        'Ice maker',
        'I waited by the pebbling tank with the umpire.',
        'The umpire places Tim at the pebbling tank.',
      ],
    ],
    [
      [
        'Timing strip',
        'Common rink clock',
        1,
        'The beam and stop button share the same clock.',
      ],
      ['House track', 'Rink microphone', 0, 2],
      [
        'Umpire card',
        'End-of-play note',
        3,
        'The pebbling tank stood off the playing sheet.',
      ],
    ],
    'Both marks use the rink clock. The button was pressed three seconds before the beam broke.'
  ),
  file(
    35,
    'The Unlit Letter',
    'Lyric Marquee Shop',
    '19:48',
    'The opening-night sign read LY IC above the box office.',
    'Standard',
    3,
    [
      [
        'Ada Thorne',
        'Painter',
        'I edged the L in gold at the scaffold.',
        'The scaffold shot shows Ada gilding the L.',
      ],
      [
        'Pio Wade',
        'Rigger',
        'I held the safety line at the scaffold.',
        'Pio holds the safety line in the scaffold shot.',
      ],
      [
        'Fran Hsu',
        'Cashier',
        'I sold the opening pair at window one.',
        "Window one's carbon records Fran's pair sale.",
      ],
      [
        'Kel Nash',
        'Lamp tester',
        'Every letter lit up on my final test.',
        "Kel's final test sheet marks the R dark.",
      ],
    ],
    [
      ['Scaffold shot', 'Pavement camera', 0, 1],
      ['Ticket carbon', 'Box office', 2, 'The pair was sold as one order.'],
      [
        'Test sheet',
        'Continuity recorder',
        3,
        'The R circuit shows an open contact.',
      ],
    ]
  ),
  file(
    36,
    'The Ice Cream Treaty',
    'Milk Street Social',
    '16:04',
    'The dairy-free tub was served with the cream scoop.',
    'Sharp',
    0,
    [
      [
        'Beni Grey',
        'Server',
        'Only the square scoop touched the dairy-free tub.',
        'The serving still shows Beni dipping the round scoop into that tub.',
      ],
      [
        'Tali Reed',
        'Till minder',
        'I counted tokens with the treasurer.',
        "The treasurer witnessed Tali's token count.",
      ],
      [
        'Dex Moore',
        'Churn hand',
        'I turned the berry churn at the back.',
        'The yard photo shows Dex at the berry churn.',
      ],
      [
        'Fia Lang',
        'Fruit picker',
        'I passed the berries to Dex in the yard.',
        'Fia hands Dex the berries in the yard photo.',
      ],
    ],
    [
      [
        'Serving still',
        'Counter camera',
        'The cream scoop has a round bowl.',
        0,
      ],
      ['Yard photo', 'Social committee', 2, 3],
      [
        'Token sheet',
        "Treasurer's copy",
        1,
        'Tokens were counted in stacks of ten.',
      ],
    ]
  ),
  file(
    37,
    'The Little Red Planet',
    'Union Planetarium',
    '13:42',
    'The school show put Mars on the wrong side of the Moon.',
    'Tricky',
    2,
    [
      [
        'Emi Knox',
        'Lecturer',
        'I called the Moon first on the house mic.',
        'The show tape starts with Emi naming the Moon.',
      ],
      [
        'Alva Lin',
        'Captioner',
        'I typed the lunar caption while Emi spoke.',
        "The caption trace shows Alva typing over Emi's cue.",
      ],
      [
        'Rui Kemp',
        'Projector lead',
        'I set Mars to a smaller azimuth than the Moon.',
        "Rui's saved cue reads Mars 140°, Moon 110°.",
      ],
      [
        'Danica Moss',
        'Door host',
        'I counted the class at the east door.',
        "The teacher signed Danica's east-door count.",
      ],
    ],
    [
      ['Show record', 'Caption desk', 0, 1],
      [
        'Cue save',
        'Projector controller',
        2,
        'Both azimuths use the same zero point and scale.',
      ],
      ['Class ticket', "Teacher's copy", 3, 'The class arrived in two lines.'],
    ],
    'On the shared scale, Mars was set thirty degrees higher than the Moon.'
  ),
  file(
    38,
    'The Crooked Endpaper',
    'Inkcap Zine Fair',
    '10:28',
    "The raffle zine's checkered endpaper went in on a slant.",
    'Sharp',
    1,
    [
      [
        'Miro Cass',
        'Folder',
        'I folded blue covers at the long table.',
        'The stall photo shows Miro folding blue covers.',
      ],
      [
        'Paz Bower',
        'Binder',
        "My endpaper's top corners sat level on the jig.",
        "Paz's jig slip gives the top corners as 8 mm and 13 mm high.",
      ],
      [
        'Noor Hart',
        'Letterer',
        'I drew the raffle numbers beside Miro.',
        'Noor inks the numbers beside Miro in the stall photo.',
      ],
      [
        'Eliott Grove',
        'Raffle caller',
        'I read ticket seventeen into the mic.',
        'The fair tape catches Eliott calling seventeen.',
      ],
    ],
    [
      ['Stall photo', 'Fair organiser', 0, 2],
      ['Fair tape', 'PA recorder', 3, 'The raffle followed the folding demo.'],
      [
        'Jig slip',
        'Binding gauge',
        'Both heights are measured from the same bottom rail.',
        1,
      ],
    ]
  ),
  file(
    39,
    'A Short Splice',
    'Bridge End Model Railway',
    '15:17',
    'The express vanished into a tunnel and emerged without its van.',
    'Sharp',
    0,
    [
      [
        'Dara Birch',
        'Train maker',
        'The van was coupled to the express as it entered the tunnel.',
        "The entry frame shows a clear gap between Dara's van and the express.",
      ],
      [
        'Yan Hollis',
        'Signal hand',
        'I showed green at the tunnel mouth.',
        "The entry frame catches Yan's green signal.",
      ],
      [
        'Abel Kay',
        'Station voice',
        'I called the express from the station mic.',
        'The station tape carries Abel calling the express.',
      ],
      [
        'Juno Wick',
        'Gate hand',
        "I rang the crossing bell under Abel's call.",
        "Juno's bell rings under Abel on the tape.",
      ],
    ],
    [
      ['Entry frame', 'Tunnel mouth camera', 0, 1],
      ['Station tape', 'Layout recorder', 2, 3],
      [
        'Track plan',
        'Model club secretary',
        'The tunnel is single track.',
        'The entry camera fires as the last wagon crosses the sill.',
      ],
    ]
  ),
  file(
    40,
    'A Swallow on a String',
    'Stone Pier Kite Meet',
    '14:50',
    'The height-contest winner flew beyond the line limit.',
    'Tricky',
    3,
    [
      [
        'Lex Winn',
        'Starter',
        'I dropped the green flag for the heat.',
        'The start print shows Lex dropping green.',
      ],
      [
        'Bina Hayes',
        'Tail maker',
        'I held the swallow tail at the start.',
        'Bina holds the swallow tail in the start print.',
      ],
      [
        'Oren Luck',
        'Scorer',
        'I read the limit aloud to the marshal.',
        "The marshal's tape carries Oren reading the limit.",
      ],
      [
        'June Penn',
        'Reel tender',
        'I paid out no more than ten fathoms on the winning reel.',
        "June's winning reel shows 72 feet of line out at the peak.",
      ],
    ],
    [
      ['Marshal tape', 'Pier loudhailer', 2, 'The heat limit was ten fathoms.'],
      ['Start print', 'Kite club camera', 0, 1],
      [
        'Reel strip',
        'Calibrated line meter',
        3,
        'The reel reads in feet. One fathom equals six feet.',
      ],
    ],
    'Seventy-two feet is twelve fathoms. June had two fathoms more line out than she claimed.'
  ),
  file(
    41,
    'The Upside-Down Eel',
    'Harbour Tile Museum',
    '08:56',
    'A Roman eel swam belly-up when the gallery opened.',
    'Standard',
    1,
    [
      [
        'Asha Grey',
        'Registrar',
        'I checked the loan number with the lender.',
        "The lender initialled Asha's loan check.",
      ],
      [
        'Nico Finn',
        'Installer',
        "At handover, the eel's belly was facing the floor.",
        "Nico's handover photo shows the eel's belly facing the ceiling.",
      ],
      [
        'Emm Vale',
        'Lender',
        'I signed the register at the loan desk.',
        "Asha's register carries Emm's loan-desk signature.",
      ],
      [
        'Oli Dunn',
        'Guide',
        'I met the school group in the porch.',
        "The teacher signed Oli's porch tally.",
      ],
    ],
    [
      ['Loan register', 'Arrival desk', 0, 2],
      [
        'Handover photo',
        'Gallery registrar',
        1,
        "A row of white scales marks the eel's belly.",
      ],
      [
        'Porch tally',
        'School teacher',
        3,
        'The group waited until the doors opened.',
      ],
    ]
  ),
  file(
    42,
    'The Dry Run',
    'Canal Lock Seven',
    '06:15',
    'The lock ledger charges a passage for an empty chamber.',
    'Sharp',
    2,
    [
      [
        'Sian Kerr',
        'Towpath clerk',
        'I counted two bikes at the lock gate.',
        "The gate tally shows Sian's two bikes.",
      ],
      [
        'Bert Fox',
        'Cyclist',
        'I rode the red bike past the clerk.',
        'Sian notes Bert on the red bike.',
      ],
      [
        'Uma Quay',
        'Lock recorder',
        'A barge was in the chamber when I rang the charge bell.',
        'The bell-triggered panorama shows the entire chamber empty.',
      ],
      [
        'Lou Gale',
        'Lamp keeper',
        'I trimmed the wick with the relief hand.',
        'The relief hand logged Lou trimming the wick.',
      ],
    ],
    [
      ['Gate tally', 'Towpath book', 0, 1],
      ['Lamp note', 'Relief hand', 3, 'The lamp hangs over the towpath.'],
      [
        'Bell panorama',
        'Lock camera',
        2,
        'Uma rang the only charge bell of the shift.',
      ],
    ]
  ),
  file(
    43,
    'Half a Turn of Honey',
    'Heather Mead Apiary',
    '13:24',
    'The exhibition jar was entered under the wrong hive.',
    'Sharp',
    0,
    [
      [
        'Timo Kaye',
        'Jar steward',
        'I entered the striped jar under hive six.',
        "Timo's signed entry lists the striped jar under hive nine.",
      ],
      [
        'Gia Vale',
        'Keeper',
        'I lifted the green super with the inspector.',
        'The inspector saw Gia lift the green super.',
      ],
      [
        'Huw Eld',
        'Weigher',
        'I weighed the empty jars beside the packer.',
        "The packer countersigned Huw's empty-jar weights.",
      ],
      [
        'Ami Song',
        'Packer',
        'I wrapped the empty jars after the weighing.',
        'Huw lists Ami wrapping the weighed jars.',
      ],
    ],
    [
      ['Hive note', 'Bee inspector', 1, 'The green super belongs to hive six.'],
      [
        'Entry carbon',
        'Show secretary',
        0,
        'The striped jar has a single yellow band.',
      ],
      ['Weight sheet', 'Packing table', 2, 3],
    ]
  ),
  file(
    44,
    'The Long Exposure',
    'East Bank Photo Club',
    '22:08',
    "The winning star trail broke the club's exposure limit.",
    'Tricky',
    3,
    [
      [
        'Zoe Vale',
        'Sky watcher',
        'I called clear sky to the time desk.',
        'The night tape carries Zoe calling clear sky.',
      ],
      [
        'Ray Tam',
        'Time clerk',
        "I repeated Zoe's call on the minute.",
        "Ray's answer lands on the minute pip.",
      ],
      [
        'Esra Dean',
        'Plate carrier',
        'I handed the spare plate to the chair.',
        "The chair signed Esra's spare-plate slip.",
      ],
      [
        'Lyle Brook',
        'Photographer',
        'My winning shutter stayed open for exactly one minute.',
        "Lyle's shutter strip reads OPEN 22:06:30, CLOSE 22:08:00.",
      ],
    ],
    [
      ['Night tape', 'Time desk', 0, 1],
      [
        'Shutter strip',
        'Club interval clock',
        3,
        'The limit is sixty seconds on a single plate.',
      ],
      [
        'Plate slip',
        'Club chair',
        2,
        'The spare remained wrapped in black paper.',
      ],
    ],
    'From 22:06:30 to 22:08:00 is ninety seconds, half a minute over the club limit.'
  ),
  file(
    45,
    'The Last Line of Type',
    'Evening Ledger Newsroom',
    '23:59',
    "The final edition went to press with yesterday's dateline.",
    'Sharp',
    1,
    [
      [
        'Kit Ames',
        'Copy runner',
        'I took the sports sheet to the rim desk.',
        "The rim editor signed Kit's sports sheet.",
      ],
      [
        'Vera Flint',
        'Night editor',
        'I approved Friday on the final dateline proof.',
        "Vera's signed final proof reads THURSDAY above the masthead.",
      ],
      [
        'Ayo Banks',
        'Press minder',
        'I rang the press bell on the hour.',
        "The machine tape catches Ayo's bell on the hour.",
      ],
      [
        'Rin Glass',
        'Wire clerk',
        'I read the closing quote over the bell.',
        "Rin's closing quote overlaps Ayo's bell on the tape.",
      ],
    ],
    [
      [
        'Final proof',
        'Rim desk spike',
        1,
        'The signature crosses the proof and its approval tab.',
      ],
      ['Wire tape', 'Machine room recorder', 2, 3],
      [
        "Runner's slip",
        'Rim editor',
        0,
        'The sports page closed before the front page.',
      ],
    ]
  ),
];

const dayMs = 86_400_000;
const firstEdition = Date.UTC(2026, 11, 5);
export function getDailyCaseInfo(now = new Date()): DailyInfo {
  const day = Math.floor((now.getTime() - firstEdition) / dayMs);
  const caseId = (((day % cases.length) + cases.length) % cases.length) + 1;
  return {
    caseId,
    date: now.toISOString().slice(0, 10),
    nextReset: new Date(firstEdition + (day + 1) * dayMs).toISOString(),
  };
}
export function getDailyCaseId(now = new Date()) {
  return getDailyCaseInfo(now).caseId;
}

export function publicCase(c: CaseFile): PublicCase {
  const {
    id,
    code,
    title,
    location,
    incidentTime,
    incidentSummary,
    difficulty,
    suspects,
    slips,
  } = c;
  return {
    id,
    code,
    title,
    location,
    incidentTime,
    incidentSummary,
    difficulty,
    suspects,
    slips,
  };
}
export function solutionFor(c: CaseFile): Solution {
  const {
    culpritIndex,
    proofSlipId,
    proofFact,
    deduction,
    contradictionSummary,
    clearanceNotes,
  } = c;
  return {
    culpritIndex,
    proofSlipId,
    proofFact,
    deduction,
    contradictionSummary,
    clearanceNotes,
  };
}
