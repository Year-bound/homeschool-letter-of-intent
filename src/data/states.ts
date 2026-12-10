// What each state's letter says. Every fact here is already in that state's Yearbound guide
// (see https://github.com/Year-bound/homeschool-laws), which names the state's own source and the date it was read.
// Change the guide first, then this file. A state with `notice` accepts a letter in your own words; a state with
// `form` has its own form or portal, so the maker offers the withdrawal letter for the school instead.
import { STATE_ROWS } from "./state-rows";
import type { NoticeSpec, SchoolSpec, StateRule } from "../lib/types";

const SCHOOL: SchoolSpec = { body: "Starting {start}, I am withdrawing {kids} from {school} to be educated at home." };

const DISTRICT = { orgLabel: "School district", orgHint: "The district you live in." };

type Spec = Partial<Pick<StateRule, "notice" | "form" | "filing" | "caution" | "school">>;

const notice = (n: NoticeSpec): NoticeSpec => n;

const SPECS: Record<string, Spec> = {
  alabama: {
    form: "Alabama uses the church school enrollment form your local superintendent provides, a private school’s yearly registration and enrollment report, or a private tutor’s statement. A letter doesn’t replace any of them.",
    caution: "Enroll in your church school and file its form with the superintendent first, then tell the school.",
    school: {
      body: "Starting {start}, {kids} {is} enrolled in a church school under Code of Alabama § 16-28-1. Please withdraw {them} from enrollment at {school} as of that date.",
    },
  },
  alaska: {},
  arizona: {
    form: "Arizona’s affidavit of intent goes to your county school superintendent, with proof of your child’s age. Ask the county office for its form.",
    filing: "my affidavit of intent with the county school superintendent",
    school: { body: "Starting {start}, {kids} will be taught in a homeschool under A.R.S. § 15-802. Please withdraw {them} from {school}." },
  },
  arkansas: {
    form: "Arkansas uses its Notice of Intent to Home School form: online in DESE’s portal, or on paper to your district.",
    filing: "my Notice of Intent to Home School with the district superintendent",
    caution: "During the school year, the notice is filed 5 school days before you withdraw your child, unless the superintendent or board waives the wait.",
  },
  california: {
    form: "California’s Private School Affidavit is filed with the Superintendent of Public Instruction between October 1 and 15. A letter doesn’t replace it.",
  },
  colorado: {
    filing: "my written notification with the school district",
    notice: notice({
      title: "Notice of Intent to Homeschool",
      role: "Superintendent",
      orgLabel: "Colorado school district",
      orgHint: "Any Colorado district office. CDE advises telling your own district too.",
      body: "I am establishing a nonpublic home-based educational program under C.R.S. § 22-33-104.5, starting {start}.",
      child: ["age"],
      extras: ["start", "hours"],
      lines: ["Place of residence: {address}", "Hours of attendance: {hours}"],
      holds: "Each child’s name, age, place of residence and number of hours of attendance.",
    }),
  },
  connecticut: {
    caution: "For 2026–27 the law asks for no notice. The State Department of Education calls contacting your district’s central office best practice.",
  },
  delaware: {
    form: "Delaware registers your homeschool as a nonpublic school, online in the EdAccess portal. A letter doesn’t replace it.",
    filing: "my nonpublic school registration with the Delaware Department of Education. Its Acknowledgement Letter is enclosed",
    caution: "Open your homeschool in EdAccess before you withdraw: DDOE says public schools won’t withdraw a child without the Acknowledgement Letter.",
  },
  florida: {
    filing: "my notice of intent with the county school superintendent",
    notice: notice({
      title: "Notice of Intent to Establish a Home Education Program",
      role: "Superintendent of Schools",
      orgLabel: "County school district",
      orgHint: "The county you live in, e.g. Example County Public Schools.",
      body: "This is my notice of intent to establish a home education program under section 1002.41, Florida Statutes, for {kids}:",
      child: ["dob"],
      extras: [],
      lines: ["Address: {address}"],
      holds: "Each child’s full legal name, address and birthdate, signed by you.",
    }),
  },
  georgia: {
    form: "Georgia’s Declaration of Intent is filed with the Georgia Department of Education, online or on its printable form.",
    filing: "my Declaration of Intent with the Georgia Department of Education",
  },
  hawaii: {
    filing: "my notice of intent with the school principal",
    notice: notice({
      title: "Notice of Intent to Homeschool",
      role: "Principal",
      orgLabel: "Local public school",
      orgHint: "The school your child would attend for their grade.",
      body: "This letter is my notice of intent to homeschool {kids} under Hawaii Administrative Rules § 8-12-13.",
      child: ["dob", "grade"],
      extras: ["phone"],
      lines: ["Address: {address}", "Phone: {phone}"],
      holds: "Your child’s name, address, phone number, birth date and grade level, with your signature and the date. Form 4140 does the same job.",
    }),
  },
  idaho: {},
  illinois: {},
  indiana: {
    caution: "For a high school student, the principal gives you a state form to sign before your child leaves a public school.",
    school: { body: "Starting {start}, I am withdrawing {kids} from {school} to homeschool.", after: "Please send me a copy of the school records." },
  },
  iowa: {
    form: "Iowa’s Form A (CPI Report) is only for families who report. Which option you use decides whether you file anything: see the Iowa guide.",
  },
  kansas: {
    form: "Kansas registers your homeschool as a nonaccredited private school, once, on KSDE’s online form.",
    filing: "my school’s registration with the Kansas State Board of Education",
    school: { body: "Starting {start}, {kids} will attend a nonaccredited private school. Please withdraw {them} from {school}." },
  },
  kentucky: {
    filing: "my letter of intent with the district superintendent",
    notice: notice({
      title: "Letter of Intent to Homeschool",
      role: "Superintendent",
      ...DISTRICT,
      body: "This letter is my notice under KRS 159.160 that {kids} will attend our homeschool for the {year} school year.",
      child: ["age"],
      extras: ["year"],
      lines: ["Home address: {address}"],
      holds: "The name, age and home address of each child. There’s no state form.",
    }),
  },
  louisiana: {
    form: "Louisiana uses the Department of Education’s online forms: a home study application, or a nonpublic school’s yearly enrollment.",
  },
  maine: {
    filing: "my notice of intent to provide home instruction with the superintendent’s office",
    notice: notice({
      title: "Notice of Intent to Provide Home Instruction",
      role: "Superintendent",
      orgLabel: "School unit",
      orgHint: "Paper notices go to your superintendent’s office only. The DOE’s portal is the other way to file.",
      body: "This is my notice of intent to provide home instruction under Maine Revised Statutes, Title 20-A, § 5001-A(3)(A)(4), beginning {start}.",
      child: ["age"],
      extras: ["start"],
      lines: ["Address: {address}"],
      statements: [
        "I will provide at least 175 days of instruction a year in the required subjects.",
        "I will submit a yearly assessment of {kids}’s progress.",
      ],
      holds:
        "Your name, signature and address, your child’s name and age, the date home instruction begins, and the two assurances (175 days in the required subjects, a yearly assessment).",
    }),
  },
  maryland: {
    form: "Maryland’s notice goes on the State Department of Education’s form, to your local superintendent, at least 15 days before you start.",
    filing: "my home instruction notice with the local superintendent",
  },
  massachusetts: {
    caution: "Notice is not approval. Keep your child enrolled until the district approves your plan.",
    notice: notice({
      title: "Notice of Intent to Home School",
      role: "Superintendent",
      ...DISTRICT,
      body: "I plan to home school {kids}, beginning {start}.",
      child: [],
      extras: ["start"],
      ask: "Please send me the district’s home education policy and tell me what my proposed plan should include.",
      holds: "Written notice to your district that you plan to home school. The district then asks for your proposed plan.",
    }),
  },
  michigan: {},
  minnesota: {
    form: "Minnesota uses MDE’s forms: an initial registration report, then a yearly letter of intent to continue, both to your resident district’s superintendent.",
    filing: "my report with the superintendent of my resident district",
  },
  mississippi: {
    form: "Mississippi uses the certificate of enrollment form, returned to the school attendance officer where your child lives.",
    filing: "my certificate of enrollment with the school attendance officer",
  },
  missouri: {
    school: {
      body: "I intend to pursue other educational options for {kids} under section 167.031, RSMo, starting {start}. Please drop {them} from the district’s rolls.",
    },
  },
  montana: {
    form: "Montana has no state form. Counties use their own notification forms, so check your county superintendent’s page.",
    filing: "my notice with the county superintendent of schools",
  },
  nebraska: {
    form: "Nebraska uses NDE’s exempt school forms: the Statement of Election and Assurances and the Parent Representative form.",
    filing: "my exempt school forms with the Nebraska Department of Education",
  },
  nevada: {
    form: "Nevada districts must use the NDE’s standard Notice of Intent to Homeschool form, with an educational plan.",
    filing: "my Notice of Intent to Homeschool with the district superintendent",
  },
  "new-hampshire": {
    notice: notice({
      title: "Declaration of Home Education",
      role: "",
      orgLabel: "School or district",
      orgHint: "The law names no recipient. Ask your school or district how they want it.",
      body: "I declare that {kids} {is} home educated and {meets} New Hampshire’s compulsory attendance law (RSA 193-A:1).",
      child: ["dob"],
      extras: [],
      lines: ["Address: {address}"],
      holds:
        "A short signed statement that your child is home educated and meets the attendance law, with their name, date of birth and address. Needed only when leaving a public school or using its programs.",
    }),
  },
  "new-jersey": {
    caution: "Withdrawing a high school student? The district has a transfer form for that.",
  },
  "new-mexico": {
    form: "New Mexico’s notification is filed with the Public Education Department, online or on its paper form.",
    filing: "my home school notification with the Public Education Department",
  },
  "new-york": {
    filing: "my notice of intent with the district superintendent",
    caution:
      "If you live in New York City, use the city’s own Letter of Intent form and email it to NYC Public Schools’ homeschooling office. The city asks for a copy of your ID with it.",
    notice: notice({
      title: "Notice of Intent to Provide Home Instruction",
      role: "Superintendent of Schools",
      ...DISTRICT,
      body: "I intend to educate {kids} at home for the {year} school year under 8 NYCRR § 100.10.",
      child: [],
      extras: ["year"],
      ask: "Please send the IHIP form for each child.",
      holds: "A short written notice that you intend to educate your child at home for the school year.",
    }),
  },
  "north-carolina": {
    form: "North Carolina’s Notice of Intent to Operate a Home School is filed online with DNPE, once per home school.",
    filing: "my Notice of Intent to Operate a Home School with DNPE",
    caution: "Don’t withdraw your child or start until DNPE acknowledges your notice.",
  },
  "north-dakota": {
    form: "North Dakota uses form SFN 16909, the Statement of Intent to Supervise Home Education, with an immunization record and proof of identity.",
    filing: "my Statement of Intent to Supervise Home Education with the district superintendent",
  },
  ohio: {
    filing: "my home education notice with the district superintendent",
    notice: notice({
      title: "Home Education Notification",
      role: "Superintendent",
      orgLabel: "School district of residence",
      orgHint: "The district you live in.",
      body: "This is my notice of home education under Ohio Revised Code § 3321.042 for the {year} school year.",
      child: [],
      extras: ["year"],
      statements: ["I assure you that {kids} will be taught the required subjects."],
      holds: "Your name and address, your child’s name, and an assurance that your child will be taught the required subjects. The state form is optional.",
    }),
  },
  oklahoma: {},
  oregon: {
    filing: "my written notice with the education service district",
    notice: notice({
      title: "Notice of Intent to Home School",
      role: "",
      orgLabel: "Education service district (ESD)",
      orgHint: "The ESD that contains the school district you live in, not the district itself.",
      body: "This is my written notice under ORS 339.035 that I am teaching {kids} at home.",
      child: ["dob"],
      extras: ["lastSchool"],
      lines: ["Address: {address}", "School attended or last attended, or resident school district: {lastSchool}"],
      holds:
        "Your child’s name and yours, your address, your child’s birth date, and the school they attend or last attended (or your resident district if they never enrolled).",
    }),
  },
  pennsylvania: {
    form: "Pennsylvania asks for a notarized affidavit or an unsworn declaration, with an outline of objectives by subject. PDE posts samples of both.",
    filing: "my affidavit with the district superintendent",
  },
  "rhode-island": {
    caution: "Your at-home instruction plan has to be approved by the school committee before you begin.",
    notice: notice({
      title: "Letter of Intent to Homeschool",
      role: "Superintendent",
      ...DISTRICT,
      body: "This letter is my notice of intent to homeschool {kids}. I am asking the school committee to approve my at-home instruction plan under R.I. Gen. Laws § 16-19-1.",
      child: [],
      extras: [],
      ask: "Please tell me what the district needs from me.",
      holds: "RIDE says a letter of intent to your superintendent’s office can start the process. Ask your district what else it needs.",
    }),
  },
  "south-carolina": {
    form: "South Carolina has three options: an application to your district board, or membership in SCAIHS or another association. A letter doesn’t replace either.",
    caution: "Have your option in place first: district approval, or confirmed association membership.",
  },
  "south-dakota": {
    form: "South Dakota uses the Alternative Instruction Notification, online or on paper, one per child.",
    filing: "my Alternative Instruction Notification with the Department of Education",
  },
  tennessee: {
    form: "Tennessee’s independent home schools use the Notice of Intent to Home School form, sent to your district. An umbrella school files nothing.",
    filing: "my Notice of Intent to Home School with the school district",
  },
  texas: {},
  utah: {
    filing: "my notice with the local school board",
    notice: notice({
      title: "Letter of Intent to Homeschool",
      role: "Local School Board",
      ...DISTRICT,
      body: "This is my one-time notice under Utah Code 53G-6-204 that {kids} will attend a home school.",
      child: [],
      extras: [],
      holds: "A one-time notification to your local school board. The law says it may include a letter of intent, and sets no form.",
    }),
  },
  vermont: {
    form: "Vermont’s Notice of Intent goes on the Agency of Education’s form, online or on paper, at least 10 business days before you start.",
    filing: "my Notice of Intent with the Agency of Education",
  },
  virginia: {
    filing: "my notice of intent with the division superintendent",
    notice: notice({
      title: "Notice of Intent to Provide Home Instruction",
      role: "Division Superintendent",
      orgLabel: "School division",
      orgHint: "The school division you live in.",
      body: "This is my notice under Code of Virginia § 22.1-254.1 that I intend to provide home instruction for {kids} for the {year} school year.",
      child: [],
      extras: ["year", "subjects"],
      lines: ["Subjects for the coming year: {subjects}"],
      enclosures: ["Evidence of my qualification to provide home instruction"],
      holds: "That you intend to teach your child at home, a list of subjects for the coming year, and evidence that you meet one of the four qualifications.",
    }),
  },
  washington: {
    form: "Washington’s declaration of intent uses a format set by OSPI. Ask your district superintendent’s office for the form.",
    filing: "my declaration of intent with the district superintendent",
    school: { body: "Starting {start}, {kids} will receive home-based instruction under RCW 28A.225.010(4)." },
  },
  "west-virginia": {
    filing: "my notice of intent with the county superintendent",
    notice: notice({
      title: "Notice of Intent to Provide Home Instruction",
      role: "County Superintendent",
      orgLabel: "County school system",
      orgHint: "The county you live in.",
      body: "This is my notice of intent to provide home instruction under West Virginia Code § 18-8-1(c)(2).",
      child: ["age"],
      extras: [],
      lines: ["Address: {address}"],
      statements: ["{Kids} will receive instruction in reading, language, mathematics, science and social studies.", "{Kids} will be assessed every year."],
      enclosures: ["Evidence of my high school diploma or its equivalent"],
      holds:
        "The name, address and age of each child, an assurance of the five subjects, an assurance of a yearly assessment, and evidence of your high school diploma.",
    }),
  },
  wisconsin: {
    form: "Wisconsin uses the PI-1206 Homeschool Enrollment Report, filed online with DPI.",
    filing: "my PI-1206 with the Department of Public Instruction",
  },
  wyoming: {
    school: { body: "Starting {start}, {kids} {is} enrolled in a home-based educational program. Please withdraw {them} from {school}." },
  },
};

export const STATES: StateRule[] = STATE_ROWS.map((row) => {
  const spec = SPECS[row.slug];
  if (!spec) throw new Error(`letter: no spec for ${row.slug}`);
  return { ...row, ...spec, school: spec.school ?? SCHOOL };
});

export const getState = (slug: string): StateRule | undefined => STATES.find((s) => s.slug === slug);
